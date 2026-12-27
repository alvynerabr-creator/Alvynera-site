// Contact confirmation never issues a session or grants age or billing rights.
export const smsReady=e=>/^AC[0-9a-f]{32}$/i.test(e.TWILIO_ACCOUNT_SID||'')&&
 /^VA[0-9a-f]{32}$/i.test(e.TWILIO_VERIFY_SERVICE_SID||'')&&!!e.TWILIO_AUTH_TOKEN;
function numberForSms(input){
 if(typeof input!=='string'||input.length>32)return '';
 const phone=input.replace(/[ ()\-.]/g,'');
 if(/^[1-9]{2}9\d{8}$/.test(phone))return '+55'+phone;
 return /^\+[1-9]\d{7,14}$/.test(phone)?phone:'';
}
async function verifyApi(env,resource,params){
 const service=env.TWILIO_VERIFY_SERVICE_SID;
 try{
  const r=await fetch('https://verify.twilio.com/v2/Services/'+service+'/'+resource,{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
    headers:{Authorization:'Basic '+btoa(env.TWILIO_ACCOUNT_SID+':'+env.TWILIO_AUTH_TOKEN),
      'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams(params)
  });
  if(!r.ok)return null;
  const v=await r.json();
  return v.service_sid===service&&v.channel==='sms'&&/^VE[0-9a-f]{32}$/i.test(v.sid)?v:null;
 }catch{return null}
}
export async function contactAction(c){
 const {env,sql,sidHash,sub,d,u,rate,ip,fail,json,mac,same,draft,take,sendMail,canMail}=c;
 const kind=d.kind,sms=kind==='sms',send=d.action==='contactSend';
 if(!['email','sms'].includes(kind)||Object.keys(d).some(k=>!['action','kind',send&&sms?'phone':send?'kind':'otp'].includes(k)))
   return fail('Revise a solicitação.');
 if(sms?!smsReady(env):!canMail)return fail('O envio de códigos ainda não foi configurado.',503);
 if(await sql('SELECT 1 FROM contact_proofs WHERE sub=? AND kind=?',sub,kind).first())
   return fail('Este contato já foi confirmado.',409);
 const id='contact:'+kind+':'+sidHash;
 const collision=()=>fail('Este endereço já pertence a outra conta. Entre nela com a senha da Alvynera ou pelo provedor original.',409);
 if(send){
  if(!sms&&u.pending){
   if(await sql('SELECT 1 FROM credentials WHERE email=?',u.email).first())return collision();
   if(!await rate('ms-recipient:'+u.email,5,3600000)||!await rate('ms-sender:'+ip,12,3600000))
     return fail('Aguarde antes de pedir outro código.',429);
  }
  if(!sms)return sendMail(id,sub,u.email,true);
  const to=numberForSms(d.phone);
  if(!to)return fail('Use o DDD e o celular ou inclua o código do país.');
  // Hash-based rate buckets bound spending even when accounts or numbers change.
  if(!await rate('sms:'+sub,1,60000)||!await rate('sms-user:'+sub,3,86400000)||
     !await rate('sms-ip:'+ip,6,3600000)||!await rate('sms-phone:'+to,3,86400000)||
     !await rate('sms-all',30,86400000))return fail('Aguarde um minuto ou tente mais tarde.',429);
  const v=await verifyApi(env,'Verifications',{To:to,Channel:'sms'});
  if(v?.status!=='pending'||v.to!==to)return fail('Não foi possível enviar o SMS. Confira o número e tente mais tarde.',503);
  await draft(id,sub,JSON.stringify({sid:v.sid,target:await mac(env,'contact-phone:'+to)}),300000);
  return json({sent:true});
 }
 const invalid=()=>fail('Código incorreto ou vencido. Verifique o código ou peça outro.');
 if(typeof d.otp!=='string'||!/^\d{6}$/.test(d.otp))return invalid();
 const saved=await take(id,sub);
 if(!saved)return invalid();
 if(!sms){
  if(!await same(saved.payload,await mac(env,'email:'+id+':'+d.otp)))return invalid();
 }else{
  const {sid,target}=JSON.parse(saved.payload);
  const v=await verifyApi(env,'VerificationCheck',{VerificationSid:sid,Code:d.otp});
  if(v?.status!=='approved'||v.sid!==sid||!await same(target,await mac(env,'contact-phone:'+v.to)))return invalid();
 }
 // Recheck expiry, login and exact challenge when consuming it. Only one request can win.
 const now=Date.now();
 const promote=!sms&&!!u.pending;
 const ops=[];
 // Do not reserve an unconfirmed mailbox. Make it a password login only
 // while consuming this session's OTP, without taking over any other account.
 if(promote)ops.push(sql(`UPDATE OR IGNORE credentials SET email=?
   WHERE sub=? AND email=? AND revision=? AND owner=?
   AND EXISTS(SELECT 1 FROM pending_emails WHERE sub=? AND email=?)
   AND EXISTS(SELECT 1 FROM auth_drafts WHERE id=? AND sub=? AND payload=? AND expires>?)
   AND EXISTS(SELECT 1 FROM logins WHERE id=? AND sub=? AND expires>?)`,
   u.email,sub,u.loginEmail,u.revision,u.owner,sub,u.email,id,sub,saved.payload,now,sidHash,sub,now));
 ops.push(
  sql(`INSERT OR IGNORE INTO contact_proofs(sub,kind,verified_at)
    SELECT sub,?,? FROM auth_drafts WHERE id=? AND sub=? AND payload=? AND expires>?
    AND EXISTS(SELECT 1 FROM logins l JOIN credentials c ON c.sub=l.sub
      WHERE l.id=? AND l.sub=? AND l.expires>? AND c.revision=? AND c.email=?)`+(promote?' AND changes()=1':''),
    kind,now,id,sub,saved.payload,now,sidHash,sub,now,u.revision,promote?u.email:u.loginEmail),
  sql('DELETE FROM auth_drafts WHERE id=? AND sub=? AND payload=? AND changes()=1',id,sub,saved.payload)
 );
 if(promote)ops.push(sql('DELETE FROM pending_emails WHERE sub=? AND changes()=1',sub));
 const results=await env.AUTH.batch(ops),proof=results[promote?1:0];
 if(promote&&!(proof.meta?.changes??proof.changes)&&await sql('SELECT 1 FROM credentials WHERE email=? AND sub<>?',u.email,sub).first())return collision();
 return (proof.meta?.changes??proof.changes)===1?json({verified:true,kind}):invalid();
}
