'use strict';
function contactRows(progress){
 const access=session.access||{},f=access.factors||{};
 const row=(kind,title,checked,ready,button)=>{
   const hint=!access.primary?'Use o navegador principal':!ready?'Envio em configuração':'';
   const control=checked?`<b class="done">${icon('Check')}${t('Confirmado')}</b>`:
     hint?`<small>${t(hint)}</small>`:actionBtn('verifyContact',button,'',kind);
   return `<div class="row contactRow"><span>${t(title)}${progress?' · −5 '+t('dias'):''}</span>${control}</div>`;
 };
 return row('email','E-mail da conta',progress?.email||f.contactEmail,f.mailer,'Verificar e-mail')+
   row('sms','Celular',progress?.phone||f.contactPhone,f.smsReady,'Verificar celular');
}
function contactSettings(){
 return `<section class="surface contactSettings">
   <div class="flex">${icon('ShieldCheck','mint')}<h3>${t('Verificar contatos')}</h3></div>
   <p>${t('Verificar o e-mail e o celular é opcional. Cada confirmação reduz em 5 dias o prazo para a cota máxima. O login em duas etapas é configurado separadamente.')}</p>
   ${contactRows()}
 </section>`;
}
async function contactRequest(payload){
 const r=await fetch('/auth/action',{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',
   headers:{'Content-Type':'application/json','X-Alvynera':'1'},body:JSON.stringify(payload),signal:AbortSignal.timeout(14000)});
 const result=await r.json();
 if(!r.ok)throw Error(result.error||t('Falha na conexão.'));
 return result;
}
function openContact(kind){
 if(!session.signed||!session.access?.primary||session.restriction||!['email','sms'].includes(kind))return;
 const sms=kind==='sms',f=session.access.factors||{},owner=session.vaultId;
 if(sms?(!f.smsReady||f.contactPhone):(!f.mailer||f.contactEmail))return;
 const title=sms?'Verificar celular':'Verificar e-mail';
 let phone='',busy=false;
 const active=fn=>modal.open&&submit===fn&&session.signed&&session.vaultId===owner;
 const send=async fn=>{
   if(busy||!active(fn))return;
   busy=true;
   try{
     const r=await contactRequest({action:'contactSend',kind,...(sms?{phone}:{})});
     if(r.sent!==true)throw Error(t('Falha na conexão.'));
     if(active(fn))showCode();
   }catch(e){if(active(fn))toast(e.message,true)}
   finally{busy=false}
 };
 const showCode=()=>{
   const check=async data=>{
     if(busy||!active(check))return;
     const otp=String(data.get('otp')||'').trim();
     if(!/^[0-9]{6}$/.test(otp))return toast('Digite os seis algarismos do código.',true);
     busy=true;
     try{
       const r=await contactRequest({action:'contactCheck',kind,otp});
       if(!r.verified||r.kind!==kind)throw Error(t('Falha na conexão.'));
       if(active(check))modal.close();
       if(session.signed&&session.vaultId===owner){
         await refreshStore();
         if(session.vaultId===owner){if(shopTab)shopView();toast(sms?'Celular confirmado.':'E-mail confirmado.')}
       }
     }catch(e){if(active(check))toast(e.message,true)}
     finally{busy=false}
   };
   form(title,`<p class="contactHelp">${t(sms?'Enviamos um código por SMS.':'Enviamos um código ao e-mail da sua conta.')} ${t('Ele vale por 5 minutos. Não compartilhe o código.')}</p>
    <label>${t('Código de 6 dígitos')}<input id="contactCode" name="otp" required autofocus autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000"></label>
    <button type="button" class="link" id="contactResend" disabled>${t('Reenviar código')}</button>`,'Confirmar código',check);
   const resend=$('#contactResend'),until=Date.now()+60000;
   const tick=()=>{
     if(!resend.isConnected||!active(check))return;
     const seconds=Math.max(0,Math.ceil((until-Date.now())/1000));
     resend.disabled=seconds>0;
     resend.textContent=t('Reenviar código')+(seconds?' · '+seconds+' s':'');
     if(seconds)setTimeout(tick,1000);
   };
   resend.onclick=()=>send(check);tick();
 };
 const start=data=>{
   if(sms)phone=String(data.get('phone')||'').trim();
   return send(start);
 };
 form(title,sms?`<label>${t('Celular com DDD')}<input type="tel" autofocus name="phone" required autocomplete="tel" maxlength="32" placeholder="+55 (21) 9XXXX-XXXX"></label>
  <small>${t('Informe seu próprio celular. Fora do Brasil, inclua o código do país.')}</small>`:
  `<p>${t('Vamos enviar um código de 6 dígitos ao endereço usado para entrar na Alvynera.')}</p>`,
  sms?'Enviar SMS':'Enviar código',start);
}
Object.assign(translations,{
 'E-mail da conta':['Account email','Correo de la cuenta'],
 'Celular':['Mobile phone','Celular'],
 'Confirmado':['Confirmed','Confirmado'],
 'Verificar contatos':['Verify contact details','Verificar contactos'],
 'Verificar celular':['Verify phone','Verificar celular'],
 'Verificar e-mail':['Verify email','Verificar correo'],
 'Use o navegador principal':['Use your primary browser','Usa tu navegador principal'],
 'Envio em configuração':['Delivery not set up yet','Envío en configuración'],
 'Verificar o e-mail e o celular é opcional. Cada confirmação reduz em 5 dias o prazo para a cota máxima. O login em duas etapas é configurado separadamente.':['Verifying your email and phone is optional. Each confirmation brings you 5 days closer to the maximum quota. Two-step sign-in is set up separately.','Verificar el correo y el celular es opcional. Cada confirmación reduce en 5 días el plazo para alcanzar la cuota máxima. El inicio de sesión en dos pasos se configura por separado.'],
 'Reduza a meta em até 20 dias':['Shorten your goal by up to 20 days','Reduce la meta hasta en 20 días'],
 'Digite os seis algarismos do código.':['Enter all six digits.','Escribe los seis dígitos.'],
 'Celular confirmado.':['Mobile number confirmed.','Celular confirmado.'],
 'E-mail confirmado.':['Email confirmed.','Correo confirmado.'],
 'Enviamos um código por SMS.':['We sent a code by SMS.','Enviamos un código por SMS.'],
 'Enviamos um código ao e-mail da sua conta.':['We sent a code to your account email.','Enviamos un código al correo de tu cuenta.'],
 'Ele vale por 5 minutos. Não compartilhe o código.':['It expires in 5 minutes. Do not share the code.','Caduca en 5 minutos. No compartas el código.'],
 'Código de 6 dígitos':['6-digit code','Código de 6 dígitos'],
 'Reenviar código':['Resend code','Reenviar código'],
 'Confirmar código':['Confirm code','Confirmar código'],
 'Celular com DDD':['Mobile with area code','Celular con código de área'],
 'Informe seu próprio celular. Fora do Brasil, inclua o código do país.':['Use your own number. Outside Brazil, include the country code.','Usa tu propio celular. Fuera de Brasil incluye el código de país.'],
 'Vamos enviar um código de 6 dígitos ao endereço usado para entrar na Alvynera.':['We will send a 6-digit code to your Alvynera sign-in address.','Enviaremos un código de 6 dígitos al correo que usas para acceder a Alvynera.'],
 'Enviar SMS':['Send SMS','Enviar SMS'],
 'Enviar código':['Send code','Enviar código']
});
