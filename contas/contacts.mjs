// Contact confirmation never issues a session or grants age or billing rights.
export const smsReady=e=>/^AC[0-9a-f]{32}$/i.test(e.TWILIO_ACCOUNT_SID||'')&&
 /^VA[0-9a-f]{32}$/i.test(e.TWILIO_VERIFY_SERVICE_SID||'')&&!!e.TWILIO_AUTH_TOKEN;
// International calling codes and national mobile lengths, by ISO region.
// Source: Google libphonenumber, resources/PhoneNumberMetadata.xml (87cec32f16279c97b104ba7599afb9d0461b73f7).
export const plans={
AC:["247",[5]],AD:["376",[6,9]],AE:["971",[9]],AF:["93",[9]],AG:["1",[10]],AI:["1",[10]],
 AL:["355",[9]],AM:["374",[8]],AO:["244",[9]],AR:["54",[10,11]],AS:["1",[10]],AT:["43",[7,8,9,10,11,12,13]],
 AU:["61",[9]],AW:["297",[7]],AX:["358",[6,7,8,9,10]],AZ:["994",[9]],BA:["387",[8,9]],BB:["1",[10]],
 BD:["880",[10]],BE:["32",[9]],BF:["226",[8]],BG:["359",[8,9]],BH:["973",[8]],BI:["257",[8]],
 BJ:["229",[10]],BL:["590",[9]],BM:["1",[10]],BN:["673",[7]],BO:["591",[8]],BQ:["599",[7]],
 BR:["55",[10,11]],BS:["1",[10]],BT:["975",[8]],BW:["267",[8]],BY:["375",[9]],BZ:["501",[7]],
 CA:["1",[10]],CC:["61",[9]],CD:["243",[7,9]],CF:["236",[8]],CG:["242",[9]],CH:["41",[9]],
 CI:["225",[10]],CK:["682",[5]],CL:["56",[9]],CM:["237",[9]],CN:["86",[11]],CO:["57",[10]],
 CR:["506",[8]],CU:["53",[8]],CV:["238",[7]],CW:["599",[7,8]],CX:["61",[9]],CY:["357",[8]],
 CZ:["420",[9]],DE:["49",[10,11]],DJ:["253",[8]],DK:["45",[8]],DM:["1",[10]],DO:["1",[10]],
 DZ:["213",[9]],EC:["593",[9]],EE:["372",[7,8]],EG:["20",[10]],EH:["212",[9]],ER:["291",[7]],
 ES:["34",[9]],ET:["251",[9]],FI:["358",[6,7,8,9,10]],FJ:["679",[7]],FK:["500",[5]],FM:["691",[7]],
 FO:["298",[6]],FR:["33",[9]],GA:["241",[7,8]],GB:["44",[10]],GD:["1",[10]],GE:["995",[9]],
 GF:["594",[9]],GG:["44",[10]],GH:["233",[9]],GI:["350",[8]],GL:["299",[6]],GM:["220",[7,9]],
 GN:["224",[9]],GP:["590",[9]],GQ:["240",[9]],GR:["30",[10]],GT:["502",[8]],GU:["1",[10]],
 GW:["245",[9]],GY:["592",[7]],HK:["852",[8]],HN:["504",[8]],HR:["385",[8,9]],HT:["509",[8]],
 HU:["36",[9]],ID:["62",[9,10,11,12]],IE:["353",[9]],IL:["972",[9]],IM:["44",[10]],IN:["91",[10]],
 IO:["246",[7]],IQ:["964",[10]],IR:["98",[10]],IS:["354",[7,9]],IT:["39",[9,10]],JE:["44",[10]],
 JM:["1",[10]],JO:["962",[9]],JP:["81",[10]],KE:["254",[9]],KG:["996",[9]],KH:["855",[8,9]],
 KI:["686",[8]],KM:["269",[7]],KN:["1",[10]],KP:["850",[10]],KR:["82",[9,10]],KW:["965",[8]],
 KY:["1",[10]],KZ:["7",[10]],LA:["856",[9,10]],LB:["961",[7,8]],LC:["1",[10]],LI:["423",[7,9]],
 LK:["94",[9]],LR:["231",[7,9]],LS:["266",[8]],LT:["370",[8]],LU:["352",[9]],LV:["371",[8]],
 LY:["218",[9]],MA:["212",[9]],MC:["377",[8,9]],MD:["373",[8]],ME:["382",[8]],MF:["590",[9]],
 MG:["261",[9]],MH:["692",[7]],MK:["389",[8]],ML:["223",[8]],MM:["95",[7,8,9,10]],MN:["976",[8]],
 MO:["853",[8]],MP:["1",[10]],MQ:["596",[9]],MR:["222",[8]],MS:["1",[10]],MT:["356",[8]],
 MU:["230",[8]],MV:["960",[7]],MW:["265",[9]],MX:["52",[10]],MY:["60",[9,10]],MZ:["258",[9]],
 NA:["264",[9]],NC:["687",[6]],NE:["227",[8]],NF:["672",[6]],NG:["234",[10]],NI:["505",[8]],
 NL:["31",[9,11]],NO:["47",[8]],NP:["977",[10]],NR:["674",[7]],NU:["683",[4,7]],NZ:["64",[8,9,10]],
 OM:["968",[8]],PA:["507",[7,8]],PE:["51",[9]],PF:["689",[8]],PG:["675",[8]],PH:["63",[10]],
 PK:["92",[10]],PL:["48",[9]],PM:["508",[6,9]],PR:["1",[10]],PS:["970",[9]],PT:["351",[9]],
 PW:["680",[7]],PY:["595",[9]],QA:["974",[8]],RE:["262",[9]],RO:["40",[9]],RS:["381",[8,9,10]],
 RU:["7",[10]],RW:["250",[9]],SA:["966",[9]],SB:["677",[5,7]],SC:["248",[7]],SD:["249",[9]],
 SE:["46",[9]],SG:["65",[8]],SH:["290",[5]],SI:["386",[8]],SJ:["47",[8]],SK:["421",[9]],
 SL:["232",[8]],SM:["378",[8]],SN:["221",[9]],SO:["252",[7,8,9]],SR:["597",[7]],SS:["211",[9]],
 ST:["239",[7]],SV:["503",[8]],SX:["1",[10]],SY:["963",[9]],SZ:["268",[8]],TA:["290",[]],
 TC:["1",[10]],TD:["235",[8]],TG:["228",[8]],TH:["66",[9]],TJ:["992",[9]],TK:["690",[4,5,6,7]],
 TL:["670",[8]],TM:["993",[8]],TN:["216",[8]],TO:["676",[7]],TR:["90",[10]],TT:["1",[10]],
 TV:["688",[6,7]],TW:["886",[9]],TZ:["255",[9]],UA:["380",[9]],UG:["256",[9]],US:["1",[10]],
 UY:["598",[8]],UZ:["998",[9]],VA:["39",[9,10]],VC:["1",[10]],VE:["58",[10]],VG:["1",[10]],
 VI:["1",[10]],VN:["84",[9]],VU:["678",[7]],WF:["681",[6]],WS:["685",[7,10]],XK:["383",[8]],
 YE:["967",[9]],YT:["262",[9]],ZA:["27",[5,6,7,8,9]],ZM:["260",[9]],ZW:["263",[9]]
};
export const areas=Object.fromEntries(Object.entries({
 SP:'11 12 13 14 15 16 17 18 19',RJ:'21 22 24',ES:'27 28',MG:'31 32 33 34 35 37 38',
 PR:'41 42 43 44 45 46',SC:'47 48 49',RS:'51 53 54 55','DF/GO':'61',GO:'62 64',TO:'63',
 MT:'65 66',MS:'67',AC:'68',RO:'69',BA:'71 73 74 75 77',SE:'79',PE:'81 87',AL:'82',
 PB:'83',RN:'84',CE:'85 88',PI:'86 89',PA:'91 93 94',AM:'92 97',RR:'95',AP:'96',MA:'98 99'
}).flatMap(([state,codes])=>codes.split(' ').map(n=>[n,state])));

// Shared with the private contact form. Never silently route a code to a different number.
export function phoneDestination(plans,areas,{region,area,phone,addNine}){
 if(typeof phone!=='string'||phone.length>40)return {error:'Confira o número.'};
 let digits=phone.trim().replace(/[\s()\-.]/g,'');
 const invalid={error:'Use somente números e o sinal + no início do DDI.'};
 const international=to=>{
   // NANP numbers consist of two NXX groups and four digits, with N from 2 to 9.
   if(to.startsWith('+1')&&!/^\+1[2-9]\d{2}[2-9]\d{6}$/.test(to))
     return {error:'No +1, o código de área e o grupo seguinte começam com um dígito de 2 a 9.'};
   return {to,mobile:true};
 };
 // A selected country receives the entire national number, including area code.
 // Keep accepting the older split DDD and the international single-field form.
 if(region!==undefined){
   if(typeof region!=='string'||!Object.hasOwn(plans,region)||!/^\d+$/.test(digits))return invalid;
   if(region!=='BR'){
     const [ddi,lengths]=plans[region];
     if(!lengths.length)return {error:'Não há formato de celular disponível para esta região.'};
     if(ddi==='1'&&/^1\d{10}$/.test(digits))digits=digits.slice(1);
     if(ddi.length+digits.length>15||!lengths.includes(digits.length))
       return {error:'Confira o número e o código de área.'};
     return international('+'+ddi+digits);
   }
   if(area!==undefined){
     if(typeof area!=='string'||!Object.hasOwn(areas,area)||!/^\d{8,9}$/.test(digits))return {error:'Confira o DDD e o número.'};
     digits=area+digits;
   }
 }
 if(!/^\+?\d+$/.test(digits))return invalid;
 if(digits.startsWith('+')&&!digits.startsWith('+55')){
   const matches=Object.values(plans).filter(([ddi])=>digits.startsWith('+'+ddi));
   if(!matches.length)return {error:'Confira o código do país após o sinal +.'};
   if(digits.length>16||!matches.some(([ddi,lengths])=>lengths.includes(digits.length-1-ddi.length)))
     return {error:'Confira o número com o código de área.'};
   return international(digits);
 }
 if(digits.startsWith('+55'))digits=digits.slice(3);
 else if(/^55\d{10,11}$/.test(digits))digits=digits.slice(2);
 if(/^0\d{10,11}$/.test(digits))digits=digits.slice(1);
 if(digits.length<10||digits.length>11)return {error:'Digite o DDD e o número completo.'};
 const ddd=digits.slice(0,2);
 if(!Object.hasOwn(areas,ddd))return {error:'Confira os dois primeiros dígitos do DDD.'};
 let local=digits.slice(2);
 const fixed=/^[2-5]\d{7}$/.test(local);
 if(/^[6-9]\d{7}$/.test(local)){
   if(addNine!==true)return {needsNine:true,error:'Confirme o 9 adicional ou termine de digitar.'};
   local='9'+local;
 }else if(!fixed&&!/^9\d{8}$/.test(local))return {error:'Confira o número. O celular começa com 9.'};
 return {to:'+55'+ddd+local,mobile:!fixed};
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
 const {env,sql,sidHash,sub,d,u,rate,ip,fail,json,mac,same,draft,take,sendMail,language,canMail,phone}=c;
 const kind=d.kind,sms=kind==='sms',send=d.action==='contactSend';
 if(!['email','sms'].includes(kind)||Object.keys(d).some(k=>!['action','kind',send?'kind':'otp'].includes(k)))
   return fail('Revise a solicitação.');
 if(sms?!smsReady(env):!canMail)return fail('O envio de códigos ainda não foi configurado.',503);
 if(await sql('SELECT 1 FROM contact_proofs WHERE sub=? AND kind=?',sub,kind).first())
   return fail('Este contato já foi confirmado.',409);
 if(sms&&!phone?.mobile)return fail('Salve um celular antes de solicitar o SMS.');
 const id='contact:'+kind+':'+sidHash;
 const collision=()=>fail('Este endereço já pertence a outra conta. Entre nela com a senha da Alvynera ou pelo provedor original.',409);
 if(send){
  if(!sms&&u.pending){
   if(await sql('SELECT 1 FROM credentials WHERE email=?',u.email).first())return collision();
   if(!await rate('ms-recipient:'+u.email,5,3600000)||!await rate('ms-sender:'+ip,12,3600000))
     return fail('Aguarde antes de pedir outro código.',429);
  }
  if(!sms)return sendMail(id,sub,u.email,true);
  const to=phone.to;
  // Hash-based rate buckets bound spending even when accounts or numbers change.
  if(!await rate('sms:'+sub,1,60000)||!await rate('sms-user:'+sub,3,86400000)||
     !await rate('sms-ip:'+ip,6,3600000)||!await rate('sms-phone:'+to,3,86400000)||
     !await rate('sms-all',30,86400000))return fail('Aguarde um minuto ou tente mais tarde.',429);
  const locale=language==='en'||language==='es'?language:'pt';
  const v=await verifyApi(env,'Verifications',{To:to,Channel:'sms',Locale:locale});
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
  if(v?.status!=='approved'||v.sid!==sid||v.to!==phone.to||!await same(target,await mac(env,'contact-phone:'+v.to)))return invalid();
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
      WHERE l.id=? AND l.sub=? AND l.expires>? AND c.revision=? AND c.email=?)`+
      (promote?' AND changes()=1':sms?' AND EXISTS(SELECT 1 FROM saved_phones WHERE sub=? AND box=?)':''),
    kind,now,id,sub,saved.payload,now,sidHash,sub,now,u.revision,promote?u.email:u.loginEmail,...(sms?[sub,phone.box]:[])),
  sql('DELETE FROM auth_drafts WHERE id=? AND sub=? AND payload=? AND changes()=1',id,sub,saved.payload)
 );
 if(promote)ops.push(sql('DELETE FROM pending_emails WHERE sub=? AND changes()=1',sub));
 const results=await env.AUTH.batch(ops),proof=results[promote?1:0];
 if(promote&&!(proof.meta?.changes??proof.changes)&&await sql('SELECT 1 FROM credentials WHERE email=? AND sub<>?',u.email,sub).first())return collision();
 return (proof.meta?.changes??proof.changes)===1?json({verified:true,kind}):invalid();
}
