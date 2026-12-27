'use strict';
function contactRows(progress){
 const access=session.access||{},f=access.factors||{};
 const row=(kind,title,checked,ready,button)=>{
   const hint=!access.primary?'Use o navegador principal':!ready?'Envio em configuração':'';
   const control=checked?`<b class="done">${icon('Check')}${t('Confirmado')}</b>`:
     hint?`<small>${t(hint)}</small>`:actionBtn('verifyContact',button,'',kind);
   return `<div class="row contactRow"><span>${t(title)}${progress?' · −5 '+t('dias'):''}</span>${control}</div>`;
 };
 const phoneDone=!!(progress?.phone||f.contactPhone);
 const phoneTitle=progress?'Celular':'Telefone';
 const phoneAction=f.contactPhone?'Gerenciar telefone':f.savedPhone?'Ver telefone':'Adicionar telefone';
 const phoneLink=access.primary?`<a class="btn" href="/auth/protecao?open=phone&amp;lang=${encodeURIComponent(state.lang)}">${t(phoneAction)}</a>`:'';
 return row('email','E-mail da conta',progress?.email||f.contactEmail,f.mailer,'Verificar e-mail')+
   `<div class="row contactRow"><span>${t(phoneTitle)}${progress?' · −5 '+t('dias'):''}</span>
   ${phoneDone?'<b class="done">'+icon('Check')+t(progress?'Concluído':'Confirmado')+'</b>':f.savedPhone?'<small>'+t('Salvo sem verificação')+'</small>':''}
   ${!access.primary?'<small>'+t('Use o navegador principal')+'</small>':phoneDone&&progress?'':phoneLink}</div>`;
}
function contactSettings(){
 return `<section class="surface contactSettings">
   <div class="flex">${icon('ShieldCheck','mint')}<h3>${t('Verificar contatos')}</h3></div>
   <p>${t('Verificar o e-mail e o celular é opcional. Cada confirmação reduz em 5 dias o prazo para a cota máxima. O login em duas etapas é configurado separadamente.')}</p>
   ${contactRows()}
   ${session.access?.primary?'<a class="btn provider" href="/auth/protecao?open=email&amp;lang='+encodeURIComponent(state.lang)+'">'+t('Alterar e-mail')+'</a>':'<p>'+t('Para editar seus contatos, abra o navegador principal ou transfira o acesso em Senha e navegador principal.')+'</p>'}
 </section>`;
}
async function contactRequest(payload){
 const r=await fetch('/auth/action',{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',
   headers:{'Content-Type':'application/json','X-Alvynera':'1','X-Alv-Language':state.lang},body:JSON.stringify(payload),signal:AbortSignal.timeout(14000)});
 const result=await r.json();
 if(!r.ok)throw Error(result.error||t('Falha na conexão.'));
 return result;
}
function openContact(kind){
 if(!session.signed||!session.access?.primary||session.restriction||kind!=='email')return;
 const f=session.access.factors||{},owner=session.vaultId;
 if(!f.mailer||f.contactEmail)return;
 const title='Verificar e-mail';
 let busy=false;
 const active=fn=>modal.open&&submit===fn&&session.signed&&session.vaultId===owner;
 const send=async fn=>{
   if(busy||!active(fn))return;
   busy=true;
   try{
     const r=await contactRequest({action:'contactSend',kind});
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
         if(session.vaultId===owner){if(shopTab)shopView();toast('E-mail confirmado.')}
       }
     }catch(e){if(active(check))toast(e.message,true)}
     finally{busy=false}
   };
   form(title,`<p class="contactHelp">${t('Enviamos um código ao e-mail da sua conta.')} ${t('Ele vale por 5 minutos. Não compartilhe o código.')}</p>
    <label>${t('Código de 6 dígitos')}<input id="contactCode" name="otp" required autofocus autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000"></label>
    <button type="button" class="btn provider" id="contactPaste">${t('Colar código')}</button>
    <button type="button" class="link" id="contactResend" disabled>${t('Reenviar código')}</button>`,'Confirmar código',check);
   const input=$('#contactCode');
   $('#contactPaste').onclick=async()=>{
     if(!active(check)||busy)return;
     try{
       const value=(await navigator.clipboard.readText()).trim();
       if(!active(check)||busy||!input.isConnected)return;
       if(!/^[0-9]{6}$/.test(value))throw Error();
       input.value=value;input.focus();
     }catch{
       if(active(check)&&input.isConnected){input.focus();toast(t('Selecione o campo e cole os seis dígitos.'),true)}
     }
   };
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
 const start=()=>send(start);
 form(title,`<p>${t('Vamos enviar um código de 6 dígitos ao endereço usado para entrar na Alvynera.')}</p>`,'Enviar código',start);
}
Object.assign(translations,{
 'Colar código':['Paste code','Pegar código'],
 'Selecione o campo e cole os seis dígitos.':['Select the field and paste the six digits.','Selecciona el campo y pega los seis dígitos.'],
 'Para editar seus contatos, abra o navegador principal ou transfira o acesso em Senha e navegador principal.':['To edit your contact details, use the primary browser or transfer access under Password and primary browser.','Para editar tus contactos, usa el navegador principal o transfiere el acceso en Contraseña y navegador principal.'],
 'Telefone':['Phone','Teléfono'],
 'Salvo sem verificação':['Saved, unverified','Guardado sin verificar'],
 'Adicionar telefone':['Add phone','Añadir teléfono'],
 'Ver telefone':['View phone','Ver teléfono'],
 'Gerenciar telefone':['Manage phone','Gestionar teléfono'],
 'Alterar e-mail':['Change email','Cambiar correo'],
 'Sessões e navegadores':['Sessions and browsers','Sesiones y navegadores'],
 'Neste navegador':['This browser','Este navegador'],
 'Sessões ativas':['Active sessions','Sesiones activas'],
 'Sessões encerradas':['Ended sessions','Sesiones finalizadas'],
 'Sair de todas as sessões':['Sign out everywhere','Cerrar todas las sesiones'],
 'Cada navegador mantém uma sessão separada, mesmo no mesmo celular. Encerre qualquer acesso que não reconhecer.':['Each browser has a separate session, even on the same phone. Sign out any session you do not recognize.','Cada navegador mantiene una sesión independiente, incluso en el mismo celular. Cierra cualquier sesión que no reconozcas.'],
 'Há outra sessão ativa. Confira os navegadores em Segurança.':['Another session is active. Check your browsers under Security.','Hay otra sesión activa. Revisa tus navegadores en Seguridad.'],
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
