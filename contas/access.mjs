// This module runs only on the private account origin. Never log bodies or credentials.
import {deliverCode,changeNotice,emailOK,mailReady,mailLanguage} from './mail.mjs';
export {mailReady};
export const rememberedSeconds=365*86400;
import {contactAction,plans,areas,phoneDestination,smsReady} from './contacts.mjs';
import {matrixForAuthenticator} from './qr.mjs';
import {accessScript,accessCss} from './access-ui.mjs';
const enc=new TextEncoder(),str=x=>enc.encode(x),now=()=>Date.now();
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const un64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0));
const rand=(n=32)=>crypto.getRandomValues(new Uint8Array(n));
const token=()=>b64(rand()),valid=t=>typeof t==='string'&&/^[\w-]{43}$/.test(t);
const hash=async t=>b64(await crypto.subtle.digest('SHA-256',str(t)));
const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32(input){
 let v=0,n=0,s='';
 for(const byte of input){v=(v<<8)|byte;n+=8;while(n>=5){n-=5;s+=alpha[v>>>n&31]}}
 return s;
}
const code=()=>base32(rand(10));
const cleanCode=t=>typeof t==='string'?t.toUpperCase().replace(/[\s-]/g,''):'';
const nameOK=t=>typeof t==='string'&&t.trim().length>=2&&t.length<=36&&!/[\p{Cc}\p{Cf}<>]/u.test(t);
// The client ID is public in the redirect. Never forward a misplaced credential.
const appId=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const msReady=e=>typeof e.MICROSOFT_CLIENT_ID==='string'&&appId.test(e.MICROSOFT_CLIENT_ID)&&
 !!e.MICROSOFT_CLIENT_SECRET&&e.MICROSOFT_CLIENT_ID!==e.MICROSOFT_CLIENT_SECRET;
async function mac(env,t){
 const k=await crypto.subtle.importKey('raw',str(env.ALV_AUTH_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return b64(await crypto.subtle.sign('HMAC',k,str(t)));
}
async function same(a,b){
 if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;
 const x=str(a),y=str(b);
 if(x.byteLength!==y.byteLength)return false;
 if(crypto.subtle.timingSafeEqual)return crypto.subtle.timingSafeEqual(x,y);
 // WebCrypto fallback for local tests.
 const k=await crypto.subtle.importKey('raw',rand(),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
 return crypto.subtle.verify('HMAC',k,await crypto.subtle.sign('HMAC',k,x),y);
}
async function secret(env,sub,plain,box,purpose='totp'){
 const k=await crypto.subtle.importKey('raw',un64(await mac(env,purpose+'-encryption-v1')),'AES-GCM',false,['decrypt','encrypt']);
 const iv=plain?rand(12):un64(box.split('.')[0]),p={name:'AES-GCM',iv,additionalData:str(sub)};
 if(plain)return b64(iv)+'.'+b64(await crypto.subtle.encrypt(p,k,plain));
 return new Uint8Array(await crypto.subtle.decrypt(p,k,un64(box.split('.')[1])));
}
export async function totp(raw,step){
 const buf=new Uint8Array(8);new DataView(buf.buffer).setBigUint64(0,BigInt(step));
 const k=await crypto.subtle.importKey('raw',raw,{name:'HMAC',hash:'SHA-1'},false,['sign']);
 const sig=await crypto.subtle.sign('HMAC',k,buf);
 return String((new DataView(sig).getUint32(new Uint8Array(sig)[19]&15)&0x7fffffff)%1000000).padStart(6,'0');
}
async function checkStep(env,sub,box,input,last){
 if(typeof input!=='string'||!/^\d{6}$/.test(input))return -1;
 const raw=await secret(env,sub,null,box),s=Math.floor(now()/30000);
 for(const i of [s,s-1,s+1])if(i>last&&await same(await totp(raw,i),input))return i;
 return -1;
}
async function read(req){
 if(req.headers.get('content-type')?.split(';')[0]!=='application/json'||!req.body)return null;
 const reader=req.body.getReader(),bytes=new Uint8Array(2048);
 let n=0;
 try{
  while(true){const {done,value}=await reader.read();if(done)break;
   if(n+value.length>bytes.length){await reader.cancel();return null}bytes.set(value,n);n+=value.length}
  const body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.slice(0,n)));
  return body&&typeof body==='object'&&!Array.isArray(body)?body:null;
 }catch{return null}finally{reader.releaseLock()}
}
const writes=r=>r.meta?.changes??r.changes;
const msg='Não foi possível confirmar os dados. Confira e tente de novo.';
const pause='Muitas tentativas. Aguarde e tente novamente.';
const expired='Esta etapa expirou. Volte e entre novamente.';
const deviceName=req=>{
 const ua=req.headers.get('user-agent')||'';
 return (/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iOS':/Windows/.test(ua)?'Windows':/Macintosh/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':'Dispositivo')+' · '+(/SamsungBrowser/.test(ua)?'Samsung Internet':/Edg/.test(ua)?'Edge':/Firefox|FxiOS/.test(ua)?'Firefox':/OPR\//.test(ua)?'Opera':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Navegador');
};
function page(path,base,phone){
 const headers={...base,'content-security-policy':"default-src 'none'; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; img-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'",'permissions-policy':'camera=(), microphone=(), geolocation=()'};
 if(path==='/auth/ui.js')return new Response(matrixForAuthenticator.toString()+';('+accessScript.toString()+')('+JSON.stringify(plans)+','+JSON.stringify(areas)+','+phoneDestination.toString()+')',{headers:{...headers,'content-type':'application/javascript; charset=utf-8'}});
 if(path==='/auth/ui.css')return new Response(accessCss,{headers:{...headers,'content-type':'text/css; charset=utf-8'}});
 const entry=path!=='/auth/protecao';
 const card='<section id="card">Preparando acesso…</section>',notice='<div id="notice" role="alert"></div>';
 const screen=entry?`<header><a href="/"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg><span id="backChat">Voltar ao chat</span></a>
   ${path==='/auth/entrar'?'<select id="language" aria-label="Idioma"><option value="auto">Automático</option><option value="pt-BR">Português (Brasil)</option><option value="en">English</option><option value="es">Español</option><option value="zh-CN">简体中文</option><option value="ru">Русский</option><option value="ar">العربية</option></select>':''}</header>
   <main><span class="mark"><img src="/assets/logo.png" alt="Alvynera"></span>${notice}${card}</main>`:
   `<main><a class="brand" href="/"><img src="/assets/logo.png" alt="">Alvynera</a>${card}${notice}<a class="back" href="/">Voltar para a Alvynera</a></main>`;
 return new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Alvynera · Conta</title><link rel="stylesheet" href="/auth/ui.css"><script defer src="/auth/ui.js"></script><body class="${entry?'entry':phone?'security phonePage':'security'}">${screen}</body></html>`,{headers:{...headers,'content-type':'text/html; charset=utf-8'}});
}
export async function access(c,identity){
 const {env,req,path,sql,sidHash,account,base,value,cookie,redirect}=c;
 const t=now(),browser=value(req,'browser')||token(),device=await hash('browser.'+browser);
 const json=(obj,status=200,extras=[])=>{let h=new Headers(base);for(let s of extras)h.append('set-cookie',s);return Response.json(obj,{status,headers:h})};
 const fail=(text=msg,status=400)=>json({error:text},status);
 const batch=list=>env.AUTH.batch(list);
 // Only a provider subject can resolve a provisional mailbox. The public
 // password lookup below only ever matches a unique, confirmed address.
 const bySubject=async sub=>{
   const u=await sql(`SELECT c.*,p.email AS pending FROM credentials c
     LEFT JOIN pending_emails p ON p.sub=c.sub WHERE c.sub=?`,sub).first();
   return u&&{...u,loginEmail:u.email,email:u.pending||u.email};
 };
 const alive=cookie('browser',browser,rememberedSeconds);
 const flow=value(req,'step'),flowId=flow?await hash(flow+'.'+browser):'';
 const info={microsoft:msReady(env),canMail:mailReady(env)};
 if(!identity&&req.method==='GET'&&['/auth/entrar','/auth/continuar','/auth/protecao','/auth/ui.css','/auth/ui.js'].includes(path))return page(path,base,path==='/auth/protecao'&&new URL(req.url).searchParams.get('open')==='phone');
 if(!env.ALV_AUTH_KEY||env.ALV_AUTH_KEY.length<43)return fail('Acesso em configuração.',503);
 const record=(sub,action)=>sql('INSERT INTO security_events VALUES(?,?,?,?)',crypto.randomUUID(),sub,action,now());
 const ip=req.headers.get('cf-connecting-ip')||'local';
 const rate=async(label,max,ms=900000)=>{
   const id=await mac(env,'limit:'+label);
   const r=await sql('INSERT INTO auth_rate VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET count=CASE WHEN until_ms<=? THEN 1 ELSE count+1 END,until_ms=CASE WHEN until_ms<=? THEN excluded.until_ms ELSE until_ms END RETURNING count',id,t+ms,t,t).first();
   return r.count<=max;
 };
 const verifier=(u,p)=>mac(env,'pwd-v1:'+u.sub+':'+u.salt+':'+p);
 const correct=async(u,p)=>valid(p)&&await same(await verifier(u,p),u.verifier);
 const draft=async(id,sub,data,ms=600000)=>{
  await sql('INSERT OR REPLACE INTO auth_drafts VALUES(?,?,?,?,0)',id,sub,data,t+ms).run();
 };
 const take=(id,sub)=>sql('UPDATE auth_drafts SET tries=tries+1 WHERE id=? AND sub=? AND expires>? AND tries<5 RETURNING payload',id,sub,t).first();
 const language=mailLanguage(req.headers);
 const sendMail=async(id,sub,email,contact=false)=>{
   if(!mailReady(env))return fail('O envio de e-mails ainda não foi configurado.',503);
   if(!await rate('mail:'+sub,1,60000)||!await rate('mailday:'+sub,8,86400000)||!await rate('mail-all',100,86400000))return fail('Aguarde um minuto ou tente mais tarde.',429);
   let sample;
   do{sample=crypto.getRandomValues(new Uint32Array(1))[0]}while(sample>=4294000000);
   const otp=String(sample%1000000).padStart(6,'0');
   const payload=await mac(env,'email:'+id+':'+(contact==='change'?email+':':'')+otp);
   await draft(id,sub,payload,300000);
   const result=await deliverCode(env,email,otp,contact,language);
   if(result!=='sent'){
     await batch([sql('DELETE FROM auth_drafts WHERE id=? AND sub=? AND payload=?',id,sub,payload),record(sub,'mailFailed')]);
     if(result==='testing')return fail('O envio está em modo de teste e ainda não aceita este destinatário. Avise o suporte da Alvynera.',503);
     if(result==='sender')return fail('O domínio de envio da Alvynera ainda não foi verificado. O código não foi enviado.',503);
     if(result==='address')return fail('O serviço recusou o endereço de destino. Confira seu e-mail ou fale com o suporte.',503);
     if(result==='auth')return fail('O serviço de e-mail recusou o envio da Alvynera. Avise o suporte.',503);
     if(result==='limit')return fail('O serviço de e-mail atingiu o limite de envios. Tente mais tarde.',429);
     return fail('Não foi possível enviar o código. Aguarde um minuto e tente novamente.',503);
   }
   await record(sub,'mailSent').run();
   return json({sent:true});
 };
 const mailOK=async(id,sub,otp)=>typeof otp==='string'&&/^\d{6}$/.test(otp)&&await same((await take(id,sub))?.payload,await mac(env,'email:'+id+':'+otp));
 async function begin(sub,email,method,remember,revision){
   const ticket=token(),id=await hash(ticket+'.'+browser);
   await batch([
    sql('DELETE FROM challenges WHERE expires<=? OR id=?',t,flowId),
    sql('DELETE FROM auth_drafts WHERE expires<=?',t),
    sql('DELETE FROM auth_rate WHERE until_ms<=?',t),
    sql('DELETE FROM security_events WHERE at<=?',t-30*86400000),
    sql('DELETE FROM logins WHERE expires<=?',t),
    sql('DELETE FROM known_browsers WHERE until_ms<=?',t),
    sql('INSERT INTO challenges(id,sub,email,device,method,revision,remember,expires) VALUES(?,?,?,?,?,?,?,?)',id,sub,email,device,method,revision,Number(remember),t+600000)
   ]);
   // Leave an existing session intact while the next login is pending.
   const cookies=[alive,cookie('step',ticket,600),cookie('state','',0)];
   return method==='password'?json({next:'/auth/continuar'},200,cookies):redirect('/auth/continuar',...cookies);
 }
 if(identity){
   const {sub,method,remember}=identity;
   if(!await rate('social:'+sub,16))return redirect('/auth/entrar?erro=limit');
   const u=await bySubject(sub);
   const reported=typeof identity.email==='string'?identity.email.trim().toLowerCase():'';
   const email=method==='microsoft'&&u?u.email:reported;
   if(!emailOK(email)){
     if(method==='microsoft'&&!u)return begin(sub,'',method,remember,0);
     return redirect('/auth/entrar?erro=email&provider='+method);
   }
   // A provider may rename its mailbox. Match the signed, stable subject,
   // never the new email, and keep the password derivation address unchanged.
   if(u&&emailOK(reported))await sql('INSERT INTO provider_addresses VALUES(?,?) ON CONFLICT(sub) DO UPDATE SET email=excluded.email WHERE email<>excluded.email',sub,reported).run();
   return begin(sub,u?.email||email,method,remember,u?.revision||0);
 }
 if(path!=='/auth/action'||req.method!=='POST')return fail('Requisição inválida.',405);
 const d=await read(req);
 if(!d||typeof d.action!=='string')return fail();
 const a=d.action;
 if(a==='options')return json(info);
 if(a==='signin'){
   const email=typeof d.email==='string'?d.email.trim().toLowerCase():'';
   if(!valid(d.proof)||!emailOK(email))return fail();
   if(!await rate('ip:'+ip,60)||!await rate('mail-login:'+email,10))return fail(pause,429);
   const u=await sql('SELECT * FROM credentials WHERE email=?',email).first();
   const dummy={sub:'none',salt:token(),verifier:token()};
   if(!await correct(u||dummy,d.proof)||!u){
     await record(u?.sub||'','rejected').run();
     return fail(msg,403);
   }
   return begin(u.sub,u.email,'password',d.remember===true,u.revision);
 }
 if(['state','setEmail','send','finish'].includes(a)){
   const f=await sql('SELECT * FROM challenges WHERE id=? AND device=? AND expires>? AND tries<5',flowId,device,t).first();
   if(!f)return fail(expired,409);
   const u=await bySubject(f.sub);
   if((u?.revision||0)!==f.revision||(!u&&f.method==='password'))return fail(expired,409);
   const primary=device===u?.owner;
   const needsCode=!!u?.codes&&!primary&&!await sql('SELECT 1 FROM known_browsers WHERE sub=? AND device=? AND until_ms>?',f.sub,device,t).first();
   const needsMail=!!u?.mail,mid='mail:'+flowId;
   // Only a new Microsoft identity without an address can choose a mailbox.
   // Bind it once to this flow. Never replace a stored address.
   if(!u&&f.method==='microsoft'&&!f.email){
     if(a==='state')return json({needsEmail:true});
     if(a!=='setEmail')return fail('Informe seu e-mail para continuar.');
     const email=typeof d.email==='string'?d.email.trim().toLowerCase():'';
     if(!emailOK(email))return fail('Confira o endereço de e-mail.');
     if(!await rate('ms-address:'+ip,12))return fail(pause,429);
     const updated=await sql("UPDATE challenges SET email=? WHERE id=? AND device=? AND expires>? AND method='microsoft' AND revision=0 AND email=''",email,flowId,device,t).run();
     return writes(updated)?json({ok:true}):fail(expired,409);
   }
   if(a==='setEmail')return fail('O e-mail desta etapa já foi definido.',409);
   // A matching address is a hint to sign in, never proof of the other identity.
   if(!u&&await sql('SELECT 1 FROM credentials WHERE email=?',f.email).first()){
     if(a==='state')return json({existing:true,email:f.email,remember:!!f.remember,method:f.method});
     return fail('Já existe uma conta com este e-mail. Entre com sua senha da Alvynera ou pelo provedor original.',409);
   }
   if(a==='state')return json({setup:!u,email:f.email,totp:!!u?.totp,mail:needsMail,file:needsCode,pending:!u&&f.method==='microsoft'});
   if(a==='send'){
     if(!needsMail)return fail();
     return sendMail(mid,f.sub,f.email);
   }
   if(!await rate('step:'+f.sub,16))return fail(pause,429);
   if(!writes(await sql('UPDATE challenges SET tries=tries+1 WHERE id=? AND expires>? AND tries<5',flowId,t).run()))return fail(expired,409);
   const denied=async message=>{await record(f.sub,'rejected').run();return fail(message)};
   if(needsMail&&!await mailOK(mid,f.sub,d.otp))return denied('Código de e-mail incorreto ou vencido. Use o código mais recente ou peça outro.');
   let step=u?.last_step??-1,left=u?.codes||null;
   if(u?.totp){
     step=await checkStep(env,u.sub,u.totp,d.totp,u.last_step);
     if(step<0)return denied('Confira os códigos. Se já usou o do autenticador, espere o próximo.');
   }
   if(needsCode){
     const proof=await mac(env,'file:'+u.sub+':'+cleanCode(d.file)),codes=JSON.parse(u.codes);
     if(!codes.includes(proof))return denied();
     left=JSON.stringify(codes.filter(x=>x!==proof));
   }
   const key=(f.remember?'r.':'')+token(),keyHash=await hash(key+'.'+browser);
   // Never expose the stable login ID. Temporary sessions keep their original format.
   const sessionId=f.remember?token():keyHash,ttl=f.remember?rememberedSeconds:43200;
   // Pin the validated e-mail challenge through the same transaction that consumes it.
   const mailTest=needsMail?' AND EXISTS(SELECT 1 FROM auth_drafts WHERE id=? AND sub=? AND payload=? AND expires>?)':'';
   const mailArgs=needsMail?[mid,f.sub,await mac(env,'email:'+mid+':'+d.otp),now()]:[];
   const ops=[];
   if(!u){
     if(!nameOK(d.display)||!valid(d.proof))return fail('Confira o nome e a senha.');
     const root={sub:f.sub,salt:token()};
     ops.push(sql(`INSERT OR IGNORE INTO credentials(sub,email,display,salt,verifier,owner,created)
      SELECT sub,CASE WHEN method='microsoft' THEN 'pending:'||sub ELSE email END,?,?,?,?,?
      FROM challenges WHERE id=? AND revision=0 AND expires>?
      AND NOT EXISTS(SELECT 1 FROM credentials c WHERE c.email=challenges.email)`,
      d.display.trim(),root.salt,await verifier(root,d.proof),device,t,flowId,now()));
   }else{
     ops.push(sql(`UPDATE credentials SET last_step=?,codes=? WHERE sub=? AND revision=? AND last_step=? AND codes IS ?
        AND EXISTS(SELECT 1 FROM challenges WHERE id=? AND expires>?)`+mailTest,step,left,u.sub,u.revision,u.last_step,u.codes,flowId,now(),...mailArgs));
   }
   // Each write depends on the previous one. Competing submissions cannot mint a second session.
   ops.push(sql('DELETE FROM challenges WHERE id=? AND changes()=1',flowId),
    sql('INSERT INTO logins SELECT ?,?,?,?,? WHERE changes()=1',sessionId,f.sub,f.email,t,t+ttl*1000),
    sql('INSERT INTO auth_sessions SELECT ?,?,?,? WHERE changes()=1',sessionId,device,f.method,t),
    sql('INSERT INTO login_activity SELECT ?,?,?,?,? WHERE changes()=1',crypto.randomUUID(),f.sub,sessionId,deviceName(req),t),
    sql('INSERT OR REPLACE INTO known_browsers SELECT ?,?,? WHERE changes()=1',f.sub,device,t+30*86400000),
    sql('INSERT INTO security_events SELECT ?,?,?,? WHERE changes()=1',crypto.randomUUID(),f.sub,needsCode?'fileLogin':f.method==='password'?'passwordLogin':'socialLogin',t),
    sql('DELETE FROM auth_drafts WHERE id=? AND changes()=1',mid),
    sql('DELETE FROM login_activity WHERE created<? AND NOT EXISTS(SELECT 1 FROM logins WHERE id=login_activity.link AND expires>?)',t-90*86400000,t));
   if(f.remember)ops.push(sql(
     'INSERT INTO session_tokens(session_id,active_hash) SELECT id,? FROM logins WHERE id=? AND sub=?',
     keyHash,sessionId,f.sub));
   if(!u&&f.method==='microsoft')ops.push(sql(
     'INSERT INTO pending_emails(sub,email) SELECT sub,email FROM logins WHERE id=? AND sub=?',
     sessionId,f.sub));
   if(sidHash)ops.push(sql('DELETE FROM logins WHERE id=? AND EXISTS(SELECT 1 FROM logins WHERE id=? AND sub=?)',
     sidHash,sessionId,f.sub));
   const result=await batch(ops);
   if(!writes(result[2]))return fail(u?expired:'O cadastro mudou em outra aba. Volte ao login para entrar na sua conta.',409);
   const invite=value(req,'invite');
   return json({next:invite?'/?ref='+invite:'/'},200,
    [cookie('step','',0),cookie('invite','',0),alive,cookie('session',key,f.remember?ttl:undefined)]);
 }

 if(!account||!account.method)return fail('Entre para configurar sua conta.',401);
 const u=await bySubject(account.sub);
 if(!u)return fail(expired,409);
 const primary=device===u.owner,sub=u.sub,method=account.method;
 const mid='enable:'+sidHash,fileId='file:'+sidHash,totpId='totp:'+sidHash,moveId='move:'+sub;
 const freshProvider=method!=='password'&&t-account.created<600000;
 const readPhone=async()=>{
    const row=await sql('SELECT box FROM saved_phones WHERE sub=?',sub).first();
    if(!row)return null;
    const data=await secret(env,sub,null,row.box,'contact-phone');
    return {...JSON.parse(new TextDecoder().decode(data)),box:row.box};
 };
 if(a==='phoneSave'){
   if(!primary)return fail('Use o navegador principal para salvar seu telefone.',403);
   if(!await rate('edit-phone:'+sub,12))return fail(pause,429);
   const parsed=phoneDestination(plans,areas,d);
   if(parsed.error)return fail(parsed.error);
   const box=await secret(env,sub,str(JSON.stringify(parsed)),null,'contact-phone');
   const [saved]=await batch([
     sql(`INSERT INTO saved_phones(sub,box) SELECT c.sub,? FROM credentials c JOIN logins l ON l.sub=c.sub
       WHERE c.sub=? AND c.revision=? AND c.owner=? AND l.id=? AND l.expires>?
       AND NOT EXISTS(SELECT 1 FROM contact_proofs WHERE sub=c.sub AND kind='sms')
       ON CONFLICT(sub) DO UPDATE SET box=excluded.box`,box,sub,u.revision,device,sidHash,now()),
     sql("DELETE FROM auth_drafts WHERE sub=? AND id LIKE 'contact:sms:%' AND changes()=1",sub)
   ]);
   return writes(saved)?json({saved:true}):fail('Remova o telefone confirmado antes de cadastrar outro.',409);
 }
 if(a==='contactSend'||a==='contactCheck'){
   if(!primary)return fail('Use o navegador principal para confirmar seus contatos.',403);
   return contactAction({env,sql,sidHash,sub,d,u,rate,ip,fail,json,mac,same,draft,take,sendMail,language,canMail:info.canMail,phone:d.kind==='sms'?await readPhone():null});
 }
 if(a==='events'){
   const data=await sql('SELECT action,at FROM security_events WHERE sub=? AND at>? ORDER BY at DESC LIMIT 30',sub,t-30*86400000).all();
   return json({events:data.results});
 }
 if(a==='security'){
   const saved=primary?await readPhone():null;
   const reported=primary?account.provider_email:'';
   return json({...info,primary,method,display:u.display,email:u.email,pending:!!u.pending,totp:!!u.totp,
     remembered:account.renewable,
     providerEmail:reported&&reported!==u.email?reported:'',smsReady:smsReady(env),phoneVerified:!!account.confirmed_phone,
     phone:saved?{last:saved.to.slice(-4),mobile:saved.mobile}:null,
     mail:!!u.mail,file:!!u.codes,remaining:u.codes?JSON.parse(u.codes).length:0,reset:freshProvider&&primary,confirmed:account.confirmed+600000>t});
 }
 if(a==='name'){
    if(!nameOK(d.display)||!await rate('name:'+sub,30))return fail('Escolha um nome entre 2 e 36 caracteres.');
    await sql('UPDATE credentials SET display=? WHERE sub=?',d.display.trim(),sub).run();
    return json({ok:true});
 }
 if(!primary&&a!=='receive')return fail('Use o navegador principal para mudar a segurança ou a assinatura.',403);
 if(!await rate('manage:'+sub,18))return fail(pause,429);
 if(!(a==='reset'&&freshProvider&&primary)&&!await correct(u,d.proof))return fail('Senha incorreta ou sessão vencida.',403);
 if(a==='staffConfirm'||a==='confirm'||a==='disconnect'){
   const staff=a==='staffConfirm';
   if(staff&&(method!=='google'||!u.totp))return fail('Use o Google no navegador principal e ative o autenticador.',403);
   const step=u.totp?await checkStep(env,sub,u.totp,d.totp,u.last_step):-1;
   if(u.totp&&step<0)return fail('Digite um novo código do autenticador.');
   const auth=sql(`UPDATE credentials SET last_step=? WHERE sub=? AND revision=? AND last_step=? AND owner=?
     AND EXISTS(SELECT 1 FROM logins WHERE id=? AND sub=? AND expires>?)`,step,sub,u.revision,u.last_step,device,sidHash,sub,t);
   const ops=[auth,sql('INSERT INTO security_events SELECT ?,?,?,? WHERE changes()=1',crypto.randomUUID(),sub,a,t)];
   if(staff)ops.push(sql('INSERT OR REPLACE INTO auth_drafts SELECT ?,?,?,?,0 WHERE changes()=1','staff:'+sidHash,sub,'approved',t+300000));
   if(a==='confirm')ops.push(sql('UPDATE auth_sessions SET confirmed=? WHERE id=? AND device=? AND changes()=1',t,sidHash,device));
   if(a==='disconnect'){
     const marker=token();
     ops.push(sql('INSERT INTO auth_drafts SELECT ?,?,?,?,0 WHERE changes()=1',marker,sub,'disconnect',t+1000));
     for(const table of ['logins','known_browsers','challenges','auth_drafts']){
       const condition=table==='logins'?' AND id<>?':'';
       ops.push(sql('DELETE FROM '+table+' WHERE sub=?'+condition+' AND EXISTS(SELECT 1 FROM auth_drafts WHERE id=?)',sub,...(condition?[sidHash]:[]),marker));
     }
   }
   const results=await batch(ops);
   return writes(results[0])?json({ok:true}):fail(expired,409);
 }
 if(a==='emailStart'||a==='emailFinish'){
   const email=typeof d.email==='string'?d.email.trim().toLowerCase():'',id='change:'+sidHash;
   if(!emailOK(email)||email===u.email)return fail('Informe um endereço novo e válido.');
   const unavailable='Este endereço não está disponível. Escolha outro e-mail.';
   if(await sql('SELECT 1 FROM credentials WHERE email=?',email).first())return fail(unavailable,409);
   if(a==='emailStart'){
     if(!await rate('change-target:'+email,4,3600000))return fail(pause,429);
     return sendMail(id,sub,email,'change');
   }
   if(!valid(d.newProof)||typeof d.otp!=='string'||!/^\d{6}$/.test(d.otp))return fail();
   const payload=await mac(env,'email:'+id+':'+email+':'+d.otp);
   if(!await same((await take(id,sub))?.payload,payload))return fail('Código incorreto ou vencido. Peça outro código.');
   const step=u.totp?await checkStep(env,sub,u.totp,d.totp,u.last_step):u.last_step;
   if(u.totp&&step<0)return fail('Digite um novo código do autenticador.');
   // Rebind the password verifier to the new address atomically. All further
   // writes are conditional on the same authenticated change winning.
   const salt=token(),ver=await verifier({sub,salt},d.newProof),marker=crypto.randomUUID(),at=now();
   const guard=" AND EXISTS(SELECT 1 FROM security_events WHERE id=? AND sub=?)";
   const [updated]=await batch([
     sql(`UPDATE OR IGNORE credentials SET email=?,salt=?,verifier=?,revision=revision+1,last_step=?
       WHERE sub=? AND email=? AND owner=? AND revision=? AND last_step=?
       AND EXISTS(SELECT 1 FROM auth_drafts WHERE id=? AND sub=? AND payload=? AND expires>?)
       AND EXISTS(SELECT 1 FROM logins WHERE id=? AND sub=? AND expires>?)`,
       email,salt,ver,step,sub,u.loginEmail,device,u.revision,u.last_step,id,sub,payload,at,sidHash,sub,at),
     sql("INSERT INTO security_events SELECT ?,?,'emailChanged',? WHERE changes()=1",marker,sub,at),
     sql("INSERT OR REPLACE INTO contact_proofs SELECT ?,'email',? WHERE changes()=1",sub,at),
     ...(!sub.startsWith('ms_')?[sql("INSERT OR IGNORE INTO provider_addresses SELECT ?,? WHERE changes()=1",sub,u.email)]:[]),
     sql("UPDATE logins SET email=? WHERE id=? AND sub=?"+guard,email,sidHash,sub,marker,sub),
     sql("UPDATE auth_sessions SET confirmed=0 WHERE id=?"+guard,sidHash,marker,sub),
     sql("DELETE FROM logins WHERE sub=? AND id<>?"+guard,sub,sidHash,marker,sub),
     ...['pending_emails','challenges','auth_drafts','known_browsers'].map(table=>
       sql("DELETE FROM "+table+" WHERE sub=?"+guard,sub,marker,sub))
   ]);
   if(!writes(updated))return fail('O endereço ou a sessão mudou. Recomece a alteração.',409);
   const notified=u.pending?null:await changeNotice(env,u.email,language)==='sent';
   return json({ok:true,notified});
 }
 if(a==='phoneRemove'){
   const step=u.totp?await checkStep(env,sub,u.totp,d.totp,u.last_step):u.last_step;
   if(u.totp&&step<0)return fail('Digite um novo código do autenticador.');
   const marker=crypto.randomUUID(),guard=' AND EXISTS(SELECT 1 FROM security_events WHERE id=? AND sub=?)';
   const [updated]=await batch([
     sql('UPDATE credentials SET last_step=? WHERE sub=? AND revision=? AND owner=? AND last_step=? AND EXISTS(SELECT 1 FROM logins WHERE id=? AND sub=? AND expires>?)',step,sub,u.revision,device,u.last_step,sidHash,sub,now()),
     sql("INSERT INTO security_events SELECT ?,?,'phoneRemoved',? WHERE changes()=1",marker,sub,t),
     sql("DELETE FROM contact_proofs WHERE kind='sms' AND sub=?"+guard,sub,marker,sub),
     sql("DELETE FROM saved_phones WHERE sub=?"+guard,sub,marker,sub),
     sql("DELETE FROM auth_drafts WHERE sub=? AND id LIKE 'contact:sms:%'"+guard,sub,marker,sub)
   ]);
   return writes(updated)?json({ok:true}):fail(expired,409);
 }
 if(a==='issueFile'){
   const codes=Array.from({length:11},code);
   await draft(fileId,sub,JSON.stringify(await Promise.all(codes.map(x=>mac(env,'file:'+sub+':'+x)))));
   return json({codes});
 }
 if(a==='issueTotp'){
   if(u.totp)return fail('Já existe um autenticador ativo.',409);
   const bytes=rand(20);await draft(totpId,sub,await secret(env,sub,bytes));
   return json({secret:base32(bytes)});
 }
 if(u.pending&&(a==='issueMail'||a==='mail'))return fail('Confirme primeiro o e-mail em Segurança → Verificar contatos.',409);
 if(a==='issueMail'&&!u.mail)return sendMail(mid,sub,u.email,'enable');
 if(!['file','totp','mail','disableFile','disableMail','disableTotp','move','receive','password','reset'].includes(a))return fail();
 // Reconfirm a configured authenticator before replacing a factor or moving the billing browser.
 let step=u.last_step;
 if(u.totp){
    step=await checkStep(env,sub,u.totp,d.totp,u.last_step);
    if(step<0)return fail('Digite um código novo do autenticador.');
 }
 const save=async(set,values,extra=[],draftId='',payload='')=>{
    const tests=draftId?' AND EXISTS(SELECT 1 FROM auth_drafts WHERE id=? AND payload=? AND expires>?)':'';
    const r=await batch([
      sql(`UPDATE credentials SET revision=revision+1,last_step=?,`+set+` WHERE sub=? AND revision=? AND last_step=? AND owner=? AND EXISTS(SELECT 1 FROM logins WHERE id=? AND expires>?)`+tests,
       step,...values,sub,u.revision,u.last_step,u.owner,sidHash,now(),...(draftId?[draftId,payload,now()]:[])),
      sql('INSERT INTO security_events SELECT ?,?,?,? WHERE changes()=1',crypto.randomUUID(),sub,a,t),
      ...extra,
      sql('DELETE FROM challenges WHERE sub=? AND EXISTS(SELECT 1 FROM credentials WHERE sub=? AND revision=?)',sub,sub,u.revision+1),
      sql('DELETE FROM auth_drafts WHERE sub=? AND EXISTS(SELECT 1 FROM credentials WHERE sub=? AND revision=?)',sub,sub,u.revision+1),
      sql('DELETE FROM known_browsers WHERE sub=? AND EXISTS(SELECT 1 FROM credentials WHERE sub=? AND revision=?)',sub,sub,u.revision+1),
      sql('DELETE FROM logins WHERE sub=? AND id<>? AND EXISTS(SELECT 1 FROM credentials WHERE sub=? AND revision=?)',sub,sidHash,sub,u.revision+1)
    ]);
    return writes(r[0])?json({ok:true}):fail(expired,409);
 };
 if(a==='password'||a==='reset'){
   if(!valid(d.newProof))return fail();
   const salt=token();
   return save('salt=?,verifier=?',[salt,await verifier({sub,salt},d.newProof)]);
 }
 if(a==='file'){
   const row=await take(fileId,sub);if(!row)return fail(expired,409);
   const codes=JSON.parse(row.payload);
   if(!await same(codes.shift(),await mac(env,'file:'+sub+':'+cleanCode(d.file))))return fail('Use o código de ativação do novo arquivo.');
   return save('codes=?',[JSON.stringify(codes)],[],fileId,row.payload);
 }
 if(a==='totp'){
   const row=await take(totpId,sub);if(!row)return fail(expired,409);
   step=await checkStep(env,sub,row.payload,d.newCode,-1);
   if(step<0)return fail('Confira o código do novo autenticador.');
   if(u.totp)return fail('Desative primeiro o autenticador anterior.',409);
   return save('totp=?',[row.payload],[],totpId,row.payload);
 }
 if(a==='mail'){
   if(!mailReady(env)||!await mailOK(mid,sub,d.otp))return fail();
   return save('mail=1',[],[],mid,await mac(env,'email:'+mid+':'+d.otp));
 }
 if(a==='disableMail')return save('mail=0',[]);
 if(a==='disableTotp'){step=-1;return save('totp=NULL',[])}
 if(a==='disableFile')return save('codes=NULL',[]);
 if(a==='move'){
   const transfer=code(),proof=await mac(env,'move:'+sub+':'+transfer);
   const [r]=await batch([
    sql('UPDATE credentials SET last_step=? WHERE sub=? AND revision=? AND last_step=? AND owner=?',step,sub,u.revision,u.last_step,device),
    sql('INSERT OR REPLACE INTO auth_drafts SELECT ?,?,?,?,0 WHERE changes()=1',moveId,sub,proof,t+300000)
   ]);
   return writes(r)?json({transfer}):fail(expired,409);
 }
 if(a==='receive'){
   const row=await take(moveId,sub);
   if(primary||!row||!await same(row.payload,await mac(env,'move:'+sub+':'+cleanCode(d.transfer))))return fail();
   return save('owner=?',[device],[],moveId,row.payload);
 }
 return fail();
}
