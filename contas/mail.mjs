// This module belongs exclusively to the accounts Worker. No browser input
// selects the sender, SMTP host, credentials, subject or body template.
const encoder=new TextEncoder();
const base64=value=>btoa(String.fromCharCode(...encoder.encode(value)));
const gmailSelected=env=>Boolean(env.ALV_GMAIL_APP_PASSWORD);
const password=env=>String(env.ALV_GMAIL_APP_PASSWORD||'').replace(/\s/g,'');
const gmailReady=env=>mailbox(env.ALV_GMAIL_USER)&&/^[a-z0-9.]+@gmail\.com$/i.test(env.ALV_GMAIL_USER||'')&&
 /^[a-z0-9]{16}$/i.test(password(env));
export const emailOK=t=>typeof t==='string'&&t.length<=254&&/^[^\s@,;<>]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(t);
export const mailReady=env=>gmailSelected(env)?gmailReady(env):
 !!env.RESEND_API_KEY&&emailOK(env.ALV_EMAIL_FROM);

// Use only a single ASCII mailbox in SMTP commands and MIME headers.
function mailbox(t){
 if(!emailOK(t)||!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@/i.test(t))return false;
 const [local,host]=t.split('@');
 return local.length<=64&&!local.startsWith('.')&&!local.endsWith('.')&&!t.includes('..')&&
   host.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

function message(from,to,subject,text){
 return [
  'From: Alvynera Support <'+from+'>','To: <'+to+'>',
  'Date: '+new Date().toUTCString().replace('GMT','+0000'),
  'Message-ID: <'+crypto.randomUUID()+'@gmail.com>',
  'Subject: =?UTF-8?B?'+base64(subject)+'?=','MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',
  ...base64(text).match(/.{1,76}/g),'.'
 ].join('\r\n');
}

// Parse complete replies, including multiline EHLO and fragmented reads.
// Discard server text so failed authentication never leaks private data.
async function submit(socket,from,pass,to,subject,text){
 const reader=socket.readable.getReader(),writer=socket.writable.getWriter();
 const decoder=new TextDecoder();
 let buffer='';
 async function step(command,expected){
  if(command!==null)await writer.write(encoder.encode(command+'\r\n'));
  let bytes=0;
  for(;;){
   const end=buffer.indexOf('\r\n');
   if(end===-1){
    const {value,done}=await reader.read();
    if(done||(bytes+=value.length)>16384)throw Error();
    buffer+=decoder.decode(value,{stream:true});
    continue;
   }
   const line=buffer.slice(0,end);buffer=buffer.slice(end+2);
   if(!/^\d{3}(?:[ -]|$)/.test(line))throw Error();
   const code=Number(line.slice(0,3));
   if(code!==expected)throw Object.assign(new Error('SMTP'),{code});
   if(line[3]!=='-')return;
  }
 }
 try{
  await step(null,220);
  await step('EHLO alvynera-contas.alvynera-br.workers.dev',250);
  await step('AUTH PLAIN '+btoa('\0'+from+'\0'+pass),235);
  await step('MAIL FROM:<'+from+'>',250);
  await step('RCPT TO:<'+to+'>',250);
  await step('DATA',354);
  await step(message(from,to,subject,text),250);
  // A final 250 is acceptance. A lost QUIT must not cause a second send.
  writer.write(encoder.encode('QUIT\r\n')).catch(()=>{});
  return 'sent';
 }finally{
  reader.releaseLock();writer.releaseLock();
 }
}

async function gmail(env,to,subject,text){
 if(!mailbox(to))return 'address';
 const {connect}=await import('cloudflare:sockets');
 const socket=connect({hostname:'smtp.gmail.com',port:465},{secureTransport:'on'});
 socket.closed.catch(()=>{});
 socket.opened.catch(()=>{});
 let timer;
 try{
  return await Promise.race([
   submit(socket,env.ALV_GMAIL_USER,password(env),to,subject,text),
   new Promise(resolve=>{timer=setTimeout(()=>resolve('failed'),10000)})
  ]);
 }catch({code}){
  if([530,534,535].includes(code))return 'auth';
  if([421,450,451,452].includes(code))return 'limit';
  if([550,551,553].includes(code))return 'address';
  return 'failed';
 }finally{
  clearTimeout(timer);
  await socket.close().catch(()=>{});
 }
}

export async function deliverCode(env,email,otp,contact){
 if(!mailReady(env)||!emailOK(email)||!/^\d{6}$/.test(otp))return 'failed';
 const change=contact==='change';
 const subject=change?'Alteração de e-mail da Alvynera':contact?'Confirme seu e-mail na Alvynera':'Confirmação de acesso à Alvynera';
 const text=(change?'Seu código para alterar o e-mail da Alvynera é ':contact?'Seu código para confirmar o e-mail é ':'Seu código é ')+otp+
  '. Ele vale por 5 minutos. Não compartilhe. Se não foi você, ignore este e-mail e revise a segurança da sua conta.';
 return deliver(env,email,subject,text);
}
export async function changeNotice(env,email){
 if(!mailReady(env)||!emailOK(email))return 'failed';
 return deliver(env,email,'O e-mail da sua conta Alvynera foi alterado',
   'O endereço de acesso da sua conta Alvynera foi alterado. Se não reconhece a mudança, entre pelo provedor original, revise suas sessões e procure o suporte. Nunca compartilhe senhas ou códigos.');
}
async function deliver(env,email,subject,text){
 try{
  // One transport per request, including on timeouts and uncertain delivery.
  if(gmailSelected(env))return await gmail(env,email,subject,text);
  const r=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'manual',signal:AbortSignal.timeout(7000),
   headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({from:env.ALV_EMAIL_FROM,to:[email],subject,text})});
  if(r.ok)return 'sent';
  if(r.status===403){
   const reason=String((await r.json().catch(()=>null))?.message||'');
   if(/only send testing emails/i.test(reason))return 'testing';
   if(/domain.*not verified/i.test(reason))return 'sender';
  }
  if(r.status===401||r.status===403)return 'auth';
  if(r.status===429)return 'limit';
 }catch{}
 return 'failed';
}
