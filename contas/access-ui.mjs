
export const accessCss=`
@font-face{font-family:DM;src:url(/assets/DMSans_400Regular.woff)}@font-face{font-family:DM;src:url(/assets/DMSans_700Bold.woff);font-weight:700}
@font-face{font-family:Lora;src:url(/assets/Lora_400Regular.woff)}
*{box-sizing:border-box}
:root{color-scheme:dark;background:#071119;color:#edf5f7;font:16px/1.48 DM,system-ui,sans-serif}
body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:26px 16px;background:linear-gradient(112deg,#07111afb,#0b1921e0 60%,#0b1c27af),url(/assets/aurora.webp) center/cover fixed}
main{width:min(100%,454px);min-width:0}
.brand{display:flex;align-items:center;gap:10px;justify-content:center;color:#f4e1a8;font:25px Lora,serif;text-decoration:none;margin-bottom:20px}
.brand img{width:42px;height:42px;object-fit:contain}
section{border:1px solid #acdfde30;border-radius:24px;padding:clamp(18px,5vw,30px);background:#0e1c27f7;box-shadow:0 24px 72px #02060966}
section:empty{display:none}h1{font:30px/1.2 Lora,serif;margin:0 0 10px;letter-spacing:-.6px}
p,small,.muted{display:block;color:#aac2ca;font-size:14px;margin:6px 0 18px;overflow-wrap:anywhere}
small{font-size:13px;margin:6px 0}a{color:#a8ead8}
button,input,.btn{font:inherit;width:100%;border:1px solid #abcbd43d;border-radius:12px;padding:12px 14px;min-height:46px;color:inherit;background:#172a39;text-decoration:none}
button,.btn{display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;font-weight:700;margin:10px 0;font-size:15px;text-align:center}
button:hover,.btn:hover{background:#233d4e}button:disabled{cursor:default;color:#9eb0b8;background:#14232f}
button:focus-visible,input:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid #91e3cd;outline-offset:3px}
button.primary,.btn.primary{color:#071b1b;background:#a3e5d3;border-color:transparent;margin-top:18px}
button.primary:hover,.btn.primary:hover{background:#c1f4e8}button:disabled.primary{opacity:.65}
label{display:block;font-size:14px;margin-top:13px;font-weight:700}
input{font-size:16px;font-weight:400;margin-top:5px;background:#081620;min-width:0}
.security .note{margin:14px 0}
.phonePage{padding:22px 16px max(24px,env(safe-area-inset-bottom));background:linear-gradient(180deg,#021224d9,#05162586 54%,#061622b5),url(/assets/aurora.webp) center/cover fixed}
.phonePage main{width:min(100%,426px);min-width:0}
.phonePage section{background:linear-gradient(150deg,#132f42fa,#0b1b2efa);border:1px solid #addae534;box-shadow:0 18px 60px #01081750;padding:clamp(20px,6vw,34px)}
.phonePage .brand{font-size:23px;color:#f7e6b5}
.phonePage h1{font-size:clamp(1.55rem,7.2vw,2rem);letter-spacing:-.035em;text-align:center;margin:0 0 24px}
.phonePage p{line-height:1.5;font-size:1rem;color:#c5d7e4}
.telMark{display:grid;place-items:center;border-radius:18px;background:linear-gradient(145deg,#255352,#103241);border:1px solid #a8ffe735;width:54px;height:54px;margin:0 auto 16px;color:#a3f4dc}
.telMark svg{width:29px;height:29px}
.telLine{display:flex;align-items:center;margin-top:8px;background:#071929;border:1px solid #a6ccd74d;border-radius:14px;min-height:56px;padding:0 15px}
.telLine:focus-within{border-color:#85ddcc;box-shadow:0 0 0 3px #85ddcc1c}
.countryLine{position:relative;padding:0;min-height:50px}
.countryLine svg{pointer-events:none;position:absolute;left:14px;width:20px;height:20px;color:#9fe6da}
.countryLine svg:last-child{left:auto;right:14px;width:18px;color:#bed6df}
#phoneCountry{appearance:none;width:100%;min-width:0;font:inherit;font-size:1rem;min-height:50px;cursor:pointer;outline:none;background:transparent;color:inherit;border:0;padding:0 42px;text-overflow:ellipsis}
#phoneCountry option{background:#071929;color:#edf5f7}
#phoneForm label{margin-top:16px}
#phoneNumber{font-size:clamp(1rem,4.6vw,1.15rem);padding:0;border:0;background:none;outline:none;margin:0;letter-spacing:.01em;font-variant-numeric:tabular-nums}
#phoneNumber::placeholder{color:#90a9bc}
#phoneHint,#preview{font-size:.875rem;margin:8px 0 0;line-height:1.45;color:#b4c9da}
#preview:empty{display:none}
#preview[data-state=ready]{color:#a7ecdb}
#preview[data-state=warning]{color:#ffd196}
#nine input{flex:0 0 18px}
#phoneForm button.primary,.phonePage .primary{background:#94e5d4;color:#052123;min-height:48px;font-size:1rem;border-radius:14px;margin-top:22px}
.phonePage .primary:hover{background:#b2f1e6}
.telPrivacy{display:flex;gap:8px;justify-content:center;color:#bdd0dc;font-size:.875rem;margin:16px 0}
.telPrivacy svg{height:17px;width:17px;margin-top:2px}
.telSaved{display:flex;align-items:center;flex-wrap:wrap;gap:8px;justify-content:space-between;padding:16px 0;border-block:1px solid #b4d8eb28;margin-bottom:16px}
.telSaved b{font-size:1.16rem;letter-spacing:.04em}
.telSaved span{font-size:.875rem;color:#b2dfde}
.phonePage .telCancel{display:flex;justify-content:center;align-items:center;min-height:44px;width:100%;margin:6px auto 0;padding:5px 0;color:#a9ecdc;font-size:.94rem;font-weight:400;text-decoration:none;border:0;background:transparent}
.phonePage #removePhone{color:#ffb6ac}
.phonePage .telCancel:hover{text-decoration:underline}
.phonePage main>.back{display:none}
@media(max-width:480px){body.phonePage{align-items:safe center;padding-inline:12px}.telLine:not(.countryLine){padding-inline:12px}}
.check{display:flex;align-items:center;gap:10px;font-weight:400;color:#c3d6db}
.check input{margin:0;width:18px;height:18px;min-height:0;accent-color:#86d9c6}
.back,.link{display:block;text-align:center;font-size:14px;margin:18px auto 0}
#notice:not(:empty),.note{background:#203541;color:#d5f6ed;border-radius:12px;padding:12px 14px;font-size:14px;overflow-wrap:anywhere}
#notice:not(:empty){color:#ffe3ae;border:1px solid #ffe3ae42}
#notice:empty{display:none}details{border-top:1px solid #b7deea26;padding:14px 0}details:last-of-type{padding-bottom:2px}
summary{cursor:pointer;font-weight:700}summary span{color:#a3e5d3;font-size:13px;float:right}
.badge{background:#143634;color:#aaead5;display:inline-block;font-weight:700;letter-spacing:1px;font-size:11px;border-radius:20px;padding:5px 11px;margin-bottom:14px}
code{display:block;font-size:16px;overflow-wrap:anywhere;background:#07141e;color:#f2da9c;padding:12px;border-radius:10px;user-select:all}
#send{font-size:14px}
button.pasteCode{margin:6px auto 0;min-height:42px;width:auto;background:transparent;color:#a4ecde;border:0;padding:6px 14px;font-size:15px}
button.pasteCode:hover{text-decoration:underline}
#qr{display:block;width:min(100%,230px);height:auto;background:white;image-rendering:pixelated;margin:12px auto;border-radius:8px}
.log{padding:10px 0;border-bottom:1px solid #b7deea26;font-size:14px}.log small{margin:1px 0}
input[autocomplete=one-time-code]{letter-spacing:.27em;text-align:center;font-size:22px;font-variant-numeric:tabular-nums}
form p{margin:6px 0 10px}svg{width:19px;height:19px;flex-shrink:0}
@media(max-width:480px){body{padding:16px 12px;align-items:start}.brand{margin-bottom:13px}.brand img{height:34px}h1{font-size:26px}}
[hidden]{display:none!important}
.entry{display:flex;flex-direction:column;min-height:100vh;min-height:100dvh;align-items:center;padding:0 4% max(24px,7dvh);background:linear-gradient(180deg,#061221b0,#07121d38),url(/assets/aurora.webp) center/cover fixed}
.entry header{width:100%;display:flex;align-items:center;justify-content:space-between;min-height:76px}
.entry header a,.entry select{color:#dbe7f1;font:15px DM,system-ui,sans-serif;background:transparent;border:0;min-height:44px;display:inline-flex;align-items:center;text-decoration:none;gap:9px}
[dir=rtl] header a svg{transform:scaleX(-1)}
[dir=rtl] :is(.check,.entry .check,form label){text-align:right}
[dir=rtl] :is(input[type=email],input[type=tel],input[autocomplete=one-time-code],.telLine){direction:ltr;unicode-bidi:isolate}
.entry select{max-width:47%;text-overflow:ellipsis;cursor:pointer;min-width:50px;padding:0 5px}
.entry option{background:#142337;color:white}
.entry main{margin:auto 0;width:min(100%,435px);background:linear-gradient(145deg,#182d42ee,#0c1a2bee);border:1px solid #e2f4ff25;border-radius:26px;box-shadow:0 28px 76px #01070c4f;padding:34px clamp(18px,5vw,38px);text-align:center}
.entry section{border:0;box-shadow:none;padding:0;background:none;border-radius:0}
.entry .mark{display:block;position:relative;margin:0 auto 16px;overflow:hidden;width:74px;aspect-ratio:2/1.11}
.entry .mark img{width:136%;position:absolute;top:-65%;left:-18%}
.entry h1{font-size:clamp(1.72rem,4vw,2.1rem);letter-spacing:-.04em;text-wrap:balance}
.entry p{font-size:.94rem;line-height:1.55;color:#c4d3e4}
.entry form,.entry details{text-align:left}
.entry .check{margin-top:18px;font-size:.87rem;cursor:pointer;color:#e3edf4}
.entry .check small{margin:2px 0 0;color:#b9d0df;font-size:.84rem}
.entry .check input{flex:0 0 18px;padding:0}
.entry input:not([type=checkbox]){min-height:48px;background:#081728;border-color:#b6d9fa38}
.entry .providerHint{display:block;margin:22px 0 0;padding-top:18px;border-top:1px solid #ffffff20;text-align:center;color:#b6c6d7}
.entry .other{margin:12px 0 0;color:#aceede;background:none;border:0}
.entry .other:hover{background:#ffffff08}
.entry #notice:not(:empty){color:#ffe1a8;margin:0 0 16px;font-size:.9rem;line-height:1.5;text-align:left}
.entry .signInOptions{display:grid;gap:12px;margin-top:20px}
.signInOptions button{margin:0;display:grid;grid-template-columns:22px minmax(0,1fr) 22px;padding:10px 16px;min-height:48px;line-height:1.3;gap:8px;border-radius:12px;overflow-wrap:anywhere}
.signInOptions button[data-provider]{color:#202124;background:white;border-color:#ffffff4d}
.signInOptions button[data-provider]:enabled:hover{background:#e7f0fa}
.signInOptions svg{width:20px;height:20px;justify-self:center}
.signInOptions [data-provider=google] svg{width:24px;height:24px}
.signInOptions #byEmail{background:#ffffff07;color:#f2f6fc;border-color:#ffffff38}
.signInOptions #byEmail:hover{background:#ffffff12}
.entry .link,.entry button,.entry summary,.entry select,.entry input{touch-action:manipulation}
.entry .link{min-height:38px}
.entry form .note{font-size:13px}
.entry form .hint{display:block;text-align:center;margin:8px 0;color:#b8d7de;line-height:1.4}
@media(max-width:480px),(max-height:720px){
 .entry{padding-bottom:max(16px,env(safe-area-inset-bottom))}
 .entry header{min-height:58px;margin-bottom:8px}
 .entry main{padding:22px 16px;border-radius:20px}
 .entry .mark{width:56px;margin-bottom:10px}
 .entry .providerHint{margin-top:16px;padding-top:12px}
 .entry .signInOptions{gap:10px;margin-top:16px}
 .signInOptions button{padding-inline:10px}
}
`;
export function accessScript(plans,areas,phoneDestination){
 'use strict';
 const card=document.getElementById('card'),note=document.getElementById('notice'),url=new URL(location.href);
 const namesUI={'pt-BR':'Português (Brasil)',en:'English',es:'Español','zh-CN':'简体中文',ru:'Русский',ar:'العربية'};
 const autoUI={'pt-BR':'Automático',en:'Automatic',es:'Automático','zh-CN':'自动',ru:'Автоматически',ar:'تلقائي'};
 const detect=()=>{
   const nav=globalThis.navigator;
   for(const tag of [...(nav?.languages||[]),nav?.language]){
     const base=String(tag||'').trim().toLowerCase().split(/[-_]/)[0];
     const key=Object.keys(namesUI).find(k=>k.split('-')[0]===base);
     if(key)return key;
   }
   return 'pt-BR';
 };
 const validUI=v=>v==='auto'||Object.hasOwn(namesUI,v);
 let preferred=url.searchParams.get('lang');
 try{
   if(!validUI(preferred))preferred=localStorage.getItem('alv-ui-lang');
   else if(url.pathname==='/auth/entrar')localStorage.setItem('alv-ui-lang',preferred);
 }catch{}
 if(!validUI(preferred))preferred='auto';
 let language=preferred==='auto'?detect():preferred;
 function orient(){
   if(!document.documentElement)return;
   document.documentElement.lang=language;
   document.documentElement.dir=language==='ar'?'rtl':'ltr';
 }
 orient();
 const extraWords={
 'O código vale por 5 minutos.':['验证码 5 分钟内有效。','Код действует 5 минут.','الرمز صالح لمدة 5 دقائق.'],
 'Reenviar código':['重新发送验证码','Отправить код ещё раз','إعادة إرسال الرمز'],
 'Selecione o campo e cole os seis dígitos.':['请点击输入框并粘贴六位数字。','Вставьте шесть цифр в поле.','حدد الحقل والصق الأرقام الستة.'],
 'Colar código':['粘贴验证码','Вставить код','لصق الرمز'],
 'Voltar ao login':['返回登录','Назад ко входу','العودة لتسجيل الدخول'],
 'Ativar confirmação por e-mail':['启用邮箱验证','Включить проверку по почте','تفعيل التأكيد بالبريد'],
 'CONFIRMAÇÃO DE ACESSO':['验证登录','Подтверждение входа','تأكيد الدخول'],
 'Celular confirmado':['手机已验证','Телефон подтверждён','تم تأكيد الهاتف'],
 'Confira a caixa de entrada e o spam.':['请检查收件箱和垃圾邮件。','Проверьте входящие и спам.','تحقق من الوارد والبريد غير المرغوب فيه.'],
 'Confira o e-mail':['请查看邮箱','Проверьте почту','تحقق من البريد'],
 'Confirmar alteração':['确认更改','Подтвердить изменение','تأكيد التغيير'],
 'Confirmar celular':['验证手机','Подтвердить телефон','تأكيد الهاتف'],
 'Confirmar e entrar':['确认并登录','Подтвердить и войти','تأكيد ودخول'],
 'Confirme o celular':['请验证手机','Подтвердите телефон','أكّد الهاتف'],
 'Confirme o novo e-mail':['请确认新邮箱','Подтвердите новую почту','أكّد بريدك الجديد'],
 'Confirme seu número para reduzir o prazo da cota grátis.':['验证手机号可缩短免费额度的等待时间。','Подтвердите номер, чтобы быстрее получить бесплатный лимит.','أكّد رقمك لتقليل مدة انتظار الحد المجاني.'],
 'Confirme sua entrada':['请确认登录','Подтвердите вход','أكّد تسجيل الدخول'],
 'Código do autenticador':['身份验证器代码','Код из приложения','رمز تطبيق المصادقة'],
 'Código por SMS':['短信验证码','Код из СМС','رمز رسالة SMS'],
 'Código recebido por e-mail':['邮箱验证码','Код из письма','الرمز المرسل بالبريد'],
 'Enviamos o código para':['验证码已发送至','Код отправлен на','أرسلنا الرمز إلى'],
 'Enviamos um código para o número com final':['验证码已发送至尾号为以下数字的手机','Код отправлен на номер, оканчивающийся на','أرسلنا رمزًا إلى الرقم المنتهي بـ'],
 'Enviando…':['正在发送…','Отправка…','جارٍ الإرسال…'],
 'Enviar código por SMS':['发送短信验证码','Отправить код по СМС','إرسال الرمز برسالة SMS'],
 'Enviar código por e-mail':['发送邮件验证码','Отправить код на почту','إرسال الرمز بالبريد'],
 'Formato válido':['格式正确','Верный формат','صيغة صحيحة'],
 'Número salvo. A verificação por SMS ainda não está disponível.':['号码已保存。暂时无法进行短信验证。','Номер сохранён. Проверка по СМС пока недоступна.','حُفظ الرقم. التحقق برسالة SMS غير متاح بعد.'],
 'Trocar endereço ou pedir novo código':['更改邮箱或申请新验证码','Сменить адрес или запросить новый код','تغيير العنوان أو طلب رمز جديد'],
 'Voltar ao telefone':['返回手机设置','Вернуться к телефону','العودة إلى الهاتف']
 };
 const tr=(pt,en,es)=>language==='pt-BR'?pt:language==='es'?es:extraWords[pt]?.[{'zh-CN':0,ru:1,ar:2}[language]]??en;
 const expiry=tr('O código vale por 5 minutos.','The code is valid for 5 minutes.','El código es válido durante 5 minutos.');
 const resend=tr('Reenviar código','Resend code','Reenviar código');
 const pasteHint=tr('Selecione o campo e cole os seis dígitos.','Select the field and paste the six digits.','Selecciona el campo y pega los seis dígitos.');
 const codeButton='<button type="button" class="pasteCode" data-paste>'+tr('Colar código','Paste code','Pegar código')+'</button>';
 // The clipboard is read only after a user click. Do not submit the form.
 card.onclick=async event=>{
   const button=event.target.closest('[data-paste]');
   if(!button||button.disabled||busy)return;
   const input=button.form.querySelector('[name=otp]');
   if(!input)return;
   try{
     const value=(await navigator.clipboard.readText()).trim();
     if(!input.isConnected||busy)return;
     if(!/^[0-9]{6}$/.test(value))throw Error();
     input.value=value;note.textContent='';input.focus();
   }catch{if(input.isConnected){input.focus();note.textContent=pasteHint}}
 };
 const escaped=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const field=(label,key,attrs)=>`<label>${label}<input required name="${key}" ${attrs}></label>`;
 const current=field('Senha da Alvynera','password','type="password" autocomplete="current-password" maxlength="128"');
 const newPw=field('Nova senha da Alvynera','newPassword','type="password" autocomplete="new-password" minlength="15" maxlength="128"')+
 '<small>Use de 15 a 128 caracteres. Uma frase longa e exclusiva é mais fácil de lembrar.</small>'+
 field('Confirme a nova senha','repeat','type="password" autocomplete="new-password" minlength="15" maxlength="128"');
 const digits='type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6"';
 const totp=field(tr('Código do autenticador','Authenticator code','Código del autenticador'),'totp',digits);
 const mail=field(tr('Código recebido por e-mail','Code from your email','Código del correo'),'otp',digits)+codeButton;
 const fileEntry=label=>field(label,'file','type="text" autocomplete="off" maxlength="24" autocapitalize="characters" spellcheck="false"');
 const button=(s,id='')=>`<button class="primary" type="submit" id="${id}">${s}</button>`;
 const escHref='<a class="link" href="/auth/entrar">'+tr('Voltar ao login','Back to sign-in','Volver al inicio de sesión')+'</a>';
 const request=async(action,data={})=>{
   const r=await fetch('/auth/action',{method:'POST',cache:'no-store',redirect:'error',credentials:'same-origin',headers:{'content-type':'application/json','x-alvynera':'1','x-alv-language':language},body:JSON.stringify({action,...data})});
   const result=await r.json();
   if(!r.ok)throw Error(result.error||'Não foi possível concluir. Tente novamente.');
   return result;
 };
 async function proof(email,password){
   const enc=new TextEncoder(),k=await crypto.subtle.importKey('raw',enc.encode(password.normalize('NFC')),'PBKDF2',false,['deriveBits']);
   const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('Alvynera:login:v1:'+email.trim().toLowerCase()),iterations:600000,hash:'SHA-256'},k,256);
   return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
 }
 async function choosePassword(d,email){
   if(d.newPassword!==d.repeat)throw Error('As duas senhas precisam ser iguais.');
   const p=d.newPassword.normalize('NFC');
   if(Array.from(p.trim()).length<15||p.length>128||new Set(p).size<5||p.toLowerCase()===email.toLowerCase())throw Error('Escolha uma frase mais longa e difícil de adivinhar.');
   return proof(email,p);
 }
 let busy=false;
 function warn(e){note.textContent=e.message||'Confira a conexão e tente novamente.';note.scrollIntoView({block:'nearest'})}
 async function run(fn){
   if(busy)return;busy=true;note.textContent='';
   const buttons=[...card.querySelectorAll('button:not(:disabled)')];
   buttons.forEach(b=>b.disabled=true);
   try{await fn()}catch(e){warn(e)}finally{busy=false;buttons.forEach(b=>{if(!b.dataset.cooldown)b.disabled=false})}
 }
 const visit=next=>location.replace(next);
 const show=html=>{card.innerHTML=html;window.scrollTo(0,0)};
 const signInMarks={
 google:'<svg focusable="false" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22 12.3c0-.8-.1-1.5-.2-2.2H12v4h5.6c-.2 1.3-1 2.4-2.1 3.1l3.4 2.6C21 18 22 15.4 22 12.3z"/><path fill="#34A853" d="M12 22.5c2.8 0 5.3-1 6.9-2.7l-3.4-2.6c-.9.7-2.1 1-3.5 1-2.8 0-5.2-1.9-6-4.4L2.5 16.5a10.5 10.5 0 0 0 9.5 6z"/><path fill="#FBBC05" d="M6 13.8a6 6 0 0 1 0-3.7L2.5 7.5a10.5 10.5 0 0 0 0 9z"/><path fill="#EA4335" d="M12 5.8c1.7 0 3.1.6 4.3 1.7l3-3A10.5 10.5 0 0 0 2.5 7.5L6 10.1c.8-2.5 3.2-4.3 6-4.3z"/></svg>',
 microsoft:'<svg focusable="false" viewBox="0 0 21 21" aria-hidden="true"><path fill="#f25022" d="M0 0h10v10H0z"/><path fill="#7fba00" d="M11 0h10v10H11z"/><path fill="#00a4ef" d="M0 11h10v10H0z"/><path fill="#ffb900" d="M11 11h10v10H11z"/></svg>',
 email:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>'
};
 const login=async()=>{
   const info=await request('options');
   const chooser=document.getElementById('language');
   const back=document.getElementById('backChat');
   const words={
     zh:['返回对话','登录 Alvynera','保存对话、使用文件并自定义个人资料。','在此浏览器中保持登录','使用 Google 登录','使用 Microsoft 登录','使用邮箱登录','使用个人账户登录。密码由原服务商保管。','邮箱','Alvynera 密码','其他登录方式','忘记密码？','在主浏览器中使用原服务商登录。在安全设置中打开账户保护，选择重置密码。','首次登录请使用 Google 或 Microsoft 创建 Alvynera 密码。','语言'],
     ru:['Назад в чат','Войти в Alvynera','Сохраняйте чаты, работайте с файлами и настройте профиль.','Не выходить в этом браузере','Войти через Google','Войти через Microsoft','Войти по почте','Используйте личный аккаунт. Пароль остаётся у сервиса входа.','Электронная почта','Пароль Alvynera','Другие способы входа','Забыли пароль?','Войдите через исходный сервис в основном браузере. В настройках безопасности откройте защиту аккаунта и выберите сброс пароля.','Впервые здесь? Войдите через Google или Microsoft, чтобы создать пароль Alvynera.','Язык'],
     ar:['العودة للدردشة','تسجيل الدخول إلى Alvynera','احفظ محادثاتك واستخدم الملفات وخصّص ملفك الشخصي.','البقاء متصلاً في هذا المتصفح','الدخول عبر Google','الدخول عبر Microsoft','الدخول بالبريد الإلكتروني','استخدم حسابك الشخصي. تبقى كلمة مرور المزود لديه.','البريد الإلكتروني','كلمة مرور Alvynera','طرق دخول أخرى','نسيت كلمة المرور؟','سجّل الدخول عبر المزود الأصلي في المتصفح الرئيسي. افتح حماية الحساب في الأمان واختر إعادة تعيين كلمة المرور.','عند الدخول لأول مرة استخدم Google أو Microsoft لإنشاء كلمة مرور Alvynera.','اللغة'],
     pt:['Voltar ao chat','Entrar na Alvynera','Guarde suas conversas, use arquivos e personalize seu perfil.','Manter o login neste navegador','Entrar com Google','Entrar com Microsoft','Entrar com e-mail','Use sua conta pessoal para entrar. A senha do provedor fica com ele.','E-mail','Senha da Alvynera','Outras formas de entrar','Esqueci minha senha','Entre com o provedor original no navegador principal. Em Segurança, abra a proteção da conta e escolha Redefinir senha.','No primeiro acesso, use Google ou Microsoft para criar sua senha da Alvynera.','Idioma'],
     en:['Back to chat','Sign in to Alvynera','Save your chats, use files and personalize your profile.','Stay signed in on this browser','Sign in with Google','Sign in with Microsoft','Sign in with email','Use your personal account. Your provider keeps your password.','Email','Alvynera password','Other ways to sign in','Forgot your password?','Use the original provider in your main browser. In Security, open account protection and select Reset password.','First time here? Use Google or Microsoft to create your Alvynera password.','Language'],
     es:['Volver al chat','Entrar en Alvynera','Guarda tus chats, usa archivos y personaliza tu perfil.','Mantener la sesión en este navegador','Iniciar sesión con Google','Iniciar sesión con Microsoft','Iniciar sesión con correo','Usa tu cuenta personal. Tu contraseña se queda con el proveedor.','Correo electrónico','Contraseña de Alvynera','Otras formas de entrar','Olvidé mi contraseña','Usa el proveedor original en tu navegador principal. En Seguridad, abre la protección de la cuenta y selecciona Restablecer contraseña.','Si es tu primera vez, usa Google o Microsoft para crear tu contraseña de Alvynera.','Idioma']
   };
   const tips={zh:'使用时会自动续期。在共享设备上请取消勾选。',ru:'Сеанс продлевается при использовании. Снимите отметку на общем устройстве.',ar:'تتجدد الجلسة مع الاستخدام. ألغِ الخيار على الأجهزة المشتركة.',pt:'O login se renova com o uso. Desmarque em aparelhos compartilhados.',en:'Sign-in renews as you use Alvynera. Uncheck on a shared device.',es:'La sesión se renueva con el uso. Desmarca esta opción en dispositivos compartidos.'};
   let keep=true;
   try{keep=localStorage.getItem('alv-remember')!=='0'}catch{}
   chooser.value=preferred;
   const render=()=>{
     const lang=chooser.value==='auto'?detect():chooser.value,w=words[lang.slice(0,2)];
     language=lang;orient();document.title=w[1];
     if(chooser.options)chooser.options[0].textContent=autoUI[lang]+' · '+namesUI[detect()];
     back.textContent=w[0];chooser.setAttribute('aria-label',w[14]);
     const remembered=card.querySelector('#rememberMe')?.checked??keep;
     const email=card.querySelector('[name=email]')?.value||'';
     const byMail=location.hash==='#email';
     show(`<h1>${byMail?w[6]:w[1]}</h1><p>${byMail?w[13]:w[2]}</p>
       <form method="post">
       ${byMail?field(w[8],'email','type="email" inputmode="email" autocomplete="username" maxlength="254" placeholder="voce@exemplo.com"')+
         field(w[9],'password','type="password" autocomplete="current-password" maxlength="128"') : ''}
       <label class="check"><input type="checkbox" id="rememberMe" name="remember" ${remembered?'checked':''}><span>${w[3]}<small>${tips[lang.slice(0,2)]}</small></span></label>
       ${byMail?button(w[6])+`<details><summary>${w[11]}</summary><small>${w[12]}</small></details>
        <button type="button" class="other" id="other">${w[10]}</button>`:`
       <div class="signInOptions">
        <button type="button" data-provider="google">${signInMarks.google}<span>${w[4]}</span></button>
        ${info.microsoft?`<button type="button" data-provider="microsoft">${signInMarks.microsoft}<span>${w[5]}</span></button>`:''}
        <button type="button" id="byEmail">${signInMarks.email}<span>${w[6]}</span></button>
       </div><small class="providerHint">${w[7]}</small>`}
       </form>`);
     card.querySelector('#rememberMe').onchange=e=>{
       keep=e.target.checked;
       try{localStorage.setItem('alv-remember',keep?'1':'0')}catch{}
     };
     if(byMail){
       const input=card.querySelector('[name=email]');input.value=email;
       card.querySelector('#other').onclick=()=>{history.replaceState(null,'',location.pathname+location.search);note.textContent='';render()};
     }else{
       card.querySelector('#byEmail').onclick=()=>{location.hash='email'};
       for(const b of card.querySelectorAll('[data-provider]'))b.onclick=()=>{
         const next=new URL('/auth/'+b.dataset.provider,location.origin);
         if(card.querySelector('#rememberMe').checked)next.searchParams.set('remember','1');
         let ref=url.searchParams.get('ref');
         if(!ref)try{ref=localStorage.getItem('alvynera-invite')}catch{}
         if(/^[a-f0-9]{16}$/.test(ref))next.searchParams.set('ref',ref);
         location.assign(next.href);
       };
     }
     card.onsubmit=e=>{
       e.preventDefault();if(!byMail)return;
       const d=Object.fromEntries(new FormData(e.target));
       run(async()=>{const r=await request('signin',{email:d.email,proof:await proof(d.email,d.password),remember:!!d.remember});visit(r.next)});
     };
   };
   chooser.onchange=()=>{
     try{localStorage.setItem('alv-ui-lang',chooser.value)}catch{}
     if(url.searchParams.has('lang')){
       url.searchParams.delete('lang');
       history.replaceState(history.state,'',url.pathname+url.search+location.hash);
     }
     render();
   };
   window.addEventListener('languagechange',()=>{if(chooser.value==='auto')render()});
   window.addEventListener('hashchange',()=>{note.textContent='';render()});
   render();
   const reason=url.searchParams.get('erro')||url.searchParams.get('reason');
   const provider=url.searchParams.get('provider')==='microsoft'?'Microsoft':'Google';
   const errors={
     expired:'A tentativa expirou ou foi aberta em outro navegador. Comece de novo neste navegador.',
     cancelled:'Entrada cancelada. Você pode escolher outra forma de entrar.',
     configuration:provider==='Microsoft'?'A Microsoft recusou a configuração de login da Alvynera. Informe MS-CONFIG ao suporte.':'O Google recusou a configuração da Alvynera. Avise o suporte.',
     secretInvalid:'A Microsoft recusou a credencial da Alvynera. Avise o suporte e informe MS-215.',
     secretExpired:'A credencial da Alvynera na Microsoft venceu. Avise o suporte e informe MS-222.',
     account:'A entrada pelo provedor foi validada, mas não foi possível iniciar a sessão na Alvynera. Tente novamente.',
     validation:'Não foi possível validar a resposta de '+provider+'. Tente entrar novamente. Nenhum código foi enviado.',
     provider:provider==='Microsoft'?'A Microsoft não concluiu a entrada. Tente de novo com uma conta pessoal. Se continuar, informe MS-LOGIN ao suporte.':'O Google não concluiu a entrada. Tente novamente em alguns minutos.',
     ms:'O login com Microsoft está em configuração.',
     limit:'Muitas tentativas. Aguarde antes de entrar novamente.',
     changed:'O endereço de e-mail mudou. Entre em contato com o suporte.',
     email:provider+' não informou um endereço válido. Use uma conta com e-mail cadastrado.'
   };
   if(reason||url.searchParams.has('login')){
     note.textContent=Object.hasOwn(errors,reason)?errors[reason]:errors.provider;
     const clean=new URL(location.href);
     for(const key of ['login','erro','reason','provider'])clean.searchParams.delete(key);
     history.replaceState(null,'',clean.href);
   }
 };
 async function finish(){
   const s=await request('state');
   if(s.needsEmail){
     show(`<h1>Qual é seu e-mail?</h1>
       <p>A Microsoft confirmou sua entrada sem informar o e-mail. Digite seu endereço para continuar. A verificação é opcional.</p>
       <form method="post">${field('E-mail','email','type="email" inputmode="email" autocomplete="email" maxlength="254"')}
       ${button('Continuar')}</form>${escHref}`);
     card.onsubmit=e=>{
       e.preventDefault();
       const email=new FormData(e.target).get('email');
       run(async()=>{await request('setEmail',{email});await finish()});
     };
     return;
   }
   if(s.existing){
     show(`<span class="badge">CONTA EXISTENTE</span><h1>Entre na sua conta</h1>
       <p>Você já tem um perfil com <strong>${escaped(s.email)}</strong>. Use a senha da Alvynera ou entre pelo provedor original para abrir suas conversas.</p>
       <form method="post">
         <input type="hidden" autocomplete="username" name="email" value="${escaped(s.email)}">
         ${current}${button('Entrar com senha')}
       </form>
       ${s.method==='microsoft'?'<div class="signInOptions"><button type="button" data-provider="google">'+signInMarks.google+'<span>Entrar com Google</span></button></div>':''}
       <a class="link" href="/auth/entrar?reauth=1">Outras formas de entrar</a>`);
     const google=card.querySelector('[data-provider=google]');
     if(google)google.onclick=()=>location.assign('/auth/google'+(s.remember?'?remember=1':''));
     card.onsubmit=e=>{
       e.preventDefault();
       const password=new FormData(e.target).get('password');
       run(async()=>{const r=await request('signin',{email:s.email,proof:await proof(s.email,password),remember:s.remember});visit(r.next)});
     };
     return;
   }
   if(!s.setup&&!s.totp&&!s.mail&&!s.file){visit((await request('finish')).next);return}
   const mailBlock=s.mail?'<button type="button" id="send">'+tr('Enviar código por e-mail','Email me a code','Enviar código por correo')+'</button><small class="hint" id="mailHint" role="status"></small>'+mail:'';
   show(`<span class="badge">${s.setup?'PRIMEIRO ACESSO':tr('CONFIRMAÇÃO DE ACESSO','SIGN-IN VERIFICATION','VERIFICACIÓN DE ACCESO')}</span>
    <h1>${s.setup?'Crie seu perfil':tr('Confirme sua entrada','Confirm your sign-in','Confirma tu acceso')}</h1><p>${escaped(s.email)}</p><form method="post">
    ${mailBlock}
    ${s.setup?field('Nome de perfil','display','type="text" minlength="2" maxlength="36" autocomplete="nickname"')+newPw+
      (s.pending?'<p class="note">Você já pode usar o chat e voltar pela Microsoft. Para entrar também com e-mail e senha, confirme o endereço depois em Segurança → Verificar contatos.</p>':
      '<p class="note">Depois de salvar, você já pode usar o chat. As verificações extras são opcionais e ficam em Segurança.</p>')+
      '<small>Use seu aparelho pessoal, fora de uma aba anônima. Este será o navegador principal da conta.</small>':''}
    ${s.totp?totp:''}
    ${s.file?'<p class="note">Navegador novo. Use um dos códigos de entrada ainda não utilizados do seu arquivo .txt. Nunca envie o arquivo.</p>'+fileEntry('Código do arquivo'):''}
    ${button(s.setup?'Salvar e abrir o chat':tr('Confirmar e entrar','Confirm and sign in','Confirmar e iniciar sesión'))}</form>${escHref}`);
   if(s.mail)document.getElementById('send').onclick=()=>run(async()=>{
      const hint=document.getElementById('mailHint');
      hint.textContent=tr('Enviando…','Sending…','Enviando…');
      try{await request('send')}catch(e){hint.textContent='';throw e}
      hint.textContent=tr('Confira a caixa de entrada e o spam.','Check your inbox and spam folder.','Revisa tu bandeja de entrada y el correo no deseado.')+' '+expiry;
      card.querySelector('[name=otp]').focus();
      const btn=document.getElementById('send'),until=Date.now()+60000;
      btn.dataset.cooldown='1';btn.disabled=true;btn.textContent=resend+' · 60 s';
      const job=setInterval(()=>{
       const left=Math.ceil((until-Date.now())/1000);
       if(left<=0||!btn.isConnected){clearInterval(job);delete btn.dataset.cooldown;btn.disabled=false;btn.textContent=resend}
       else btn.textContent=resend+' · '+left+' s';
      },1000);
   });
   card.onsubmit=e=>{
    e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
    run(async()=>{const r=await request('finish',{proof:s.setup?await choosePassword(d,s.email):undefined,display:d.display,otp:d.otp,file:d.file,totp:d.totp});visit(r.next)});
   };
 }
 const codesText=codes=>['ALVYNERA  •  Códigos privados de acesso','Guarde em local seguro. Não envie a terceiros nem ao suporte.','',
   'Código de ATIVAÇÃO (use apenas na configuração):',codes[0],'','Códigos de ENTRADA (use uma linha por novo navegador):',...codes.slice(1)].join('\r\n');
 let fileURL;
 const discard=()=>{if(fileURL)URL.revokeObjectURL(fileURL);fileURL=null};
 const section=(label,status,html,open=false)=>`<details ${open?'open':''}><summary>${label}<span>${status}</span></summary>${html}</details>`;
 const form=(op,label,extra='',password=true)=>`<form data-op="${op}">${password?current:''}${extra}${button(label)}</form>`;
 function drawAuthenticator(secret,email){
   const data='otpauth://totp/Alvynera:'+encodeURIComponent(email)+'?secret='+secret+'&issuer=Alvynera&algorithm=SHA1&digits=6&period=30';
   const canvas=document.getElementById('qr');
   try{
    const cells=matrixForAuthenticator(data),size=(cells.length+8)*6;
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.fillStyle='#000';
    cells.forEach((row,y)=>row.forEach((dark,x)=>{if(dark)ctx.fillRect((x+4)*6,(y+4)*6,6,6)}));
   }catch{canvas.remove()}
 }
 const securityBack='<a class="back" href="/#seguranca">Voltar para Segurança</a>';
 const contactForm=(title,copy,body,send)=>show(`<h1>${title}</h1>${copy}<form method="post">${body}${button(send)}</form>${securityBack}`);
 function onSubmit(fn){
   card.onsubmit=e=>{
     e.preventDefault();
     const data=Object.fromEntries(new FormData(e.target));
     run(()=>fn(data));
   };
 }
 function emailSettings(s,again){
   const suggested=s.providerEmail?'<p class="note">O provedor informou outro endereço. Confira a sugestão antes de continuar.</p>':'';
   const currentAddress='<p>Seu e-mail na Alvynera<br><strong>'+escaped(s.email)+'</strong></p>';
   if(!s.canMail){show('<h1>Alterar e-mail</h1>'+currentAddress+'<p>O envio de códigos está indisponível.</p>'+securityBack);return}
   contactForm('Alterar e-mail',currentAddress+suggested+
     '<p>O novo endereço será usado para entrar com senha. O provedor original, o nome do perfil e as conversas permanecem os mesmos.</p>',
     field('Novo e-mail','email','type="email" autocomplete="email" maxlength="254" value="'+escaped(s.providerEmail||'')+'"')+
     current+'<small>Ao confirmar, você sairá dos outros navegadores.</small>','Enviar código');
   onSubmit(async d=>{
     const email=d.email.trim().toLowerCase();
     if(email===s.email)throw Error('Digite um e-mail diferente do atual.');
     const oldProof=await proof(s.email,d.password);
     await request('emailStart',{email,proof:oldProof});
     const newProof=await proof(email,d.password);
     contactForm(tr('Confirme o novo e-mail','Confirm your new email','Confirma tu nuevo correo'),
       '<p>'+tr('Enviamos o código para','We sent the code to','Enviamos el código a')+' <strong>'+escaped(email)+'</strong>. '+expiry+'</p>',
       mail+again+'<a class="link" href="/auth/protecao?open=email">'+tr('Trocar endereço ou pedir novo código','Change address or get a new code','Cambiar de correo o pedir otro código')+'</a>',tr('Confirmar alteração','Confirm change','Confirmar cambio'));
     onSubmit(async codes=>{
       const r=await request('emailFinish',{email,proof:oldProof,newProof,otp:codes.otp,totp:codes.totp});
       card.onsubmit=null;
       show('<h1>E-mail atualizado</h1><p>'+escaped(email)+'</p><p>Use a mesma senha da Alvynera. As outras sessões foram encerradas.</p>'+
         (r.notified===false?'<p class="note">Não foi possível avisar o endereço anterior.</p>':'')+securityBack);
     });
   });
 }
 // Mobile grouping from the example numbers and formats in the same
 // libphonenumber metadata as plans. Masks only insert punctuation. The
 // destination parser owns lengths and never receives a truncated number.
 function phoneFormats(){
   const patterns={
     '####':'TA TK',
     '## ###':'AC CK FK SH',
     '# #####':'NF',
     '## ####':'TV',
     '### ###':'AD',
     '## ## ##':'FO GL PM WF',
     '## #####':'SB WS',
     '##.##.##':'NC',
     '### ####':'AW BN BQ FJ FM GM GY IO IS NR NU PW ST TO VU',
     '###-####':'BZ MH MV SR',
     '########':'BO',
     '# ### ###':'ER SC',
     '# #######':'CU SO',
     '## ######':'AM CY SL TM',
     '### ## ##':'CV KM',
     '### #####':'KW LT',
     '#### ####':'BH CR EE GI GT HK KI LS MN MO MT MU NI OM PG QA SG SV SZ TL',
     '####-####':'HN PA',
     '# ### ####':'CW MM',
     '# ########':'NL',
     '## ## ####':'HT',
     '## ### ###':'BA BG BW KH LB LV ME MK SI TN UY XK',
     '## #######':'AX FI RS ZM',
     '##-#######':'LY',
     '### ## ###':'MD',
     '### ######':'AT KE PY UG',
     '# #### ####':'CL JO',
     '## ## ## ##':'BF BI BT CF DJ DK GA ML MR NE NO PF SJ SM TD TG',
     '## ### ####':'AE AF AL CG EC ET GH HR HU IE LK LR MZ NA NZ SA SD TH TJ UA ZA ZW',
     '## ########':'EG',
     '##-### ####':'MY',
     '##-###-####':'IL',
     '### ### ###':'AO AU CC CD CX CZ GQ GW KG LI LU PE PL PS PT RO RW SK SS SY TW TZ VN YE',
     '### #######':'CO PK',
     '###-###-###':'ID',
     '###-#######':'NP VE',
     '#### ######':'GB GG IM JE',
     '####-######':'BD',
     '##### #####':'IN',
     '## ## ### ##':'MG',
     '## ### ## ##':'AZ CH SE SN UZ',
     '## ###-##-##':'BY',
     '##-####-####':'JP KR',
     '### ## ## ##':'BE BL DZ ES GE GF GN GP MF MQ MW RE YT',
     '### ### ####':'GR IQ IR IT KP KZ MX NG PH VA',
     '#### #######':'DE',
     '# ## ## ## ##':'CM EH FR MA MC',
     '## ## ## ####':'CI',
     '## ## ### ###':'LA',
     '### ### ## ##':'TR',
     '### ###-##-##':'RU',
     '### #### ####':'CN',
     '(###) ###-####':'AG AI AS BB BM BS CA DM DO GD GU JM KN KY LC MP MS PR SX TC TT US VC VG VI',
     '# ## ####-####':'AR',
     '## ## ## ## ##':'BJ',
     '(##) #####-####':'BR'
   };
   const byRegion={};
   for(const [pattern,regions] of Object.entries(patterns))
     for(const iso of regions.split(' '))byRegion[iso]=pattern;
   return (iso,number)=>{
     if(iso==='BR'&&/^[0-9]{2}[2-8]/.test(number))return '(##) ####-####';
     if(iso==='DE'&&/^1[67]/.test(number))return '### #######';
     if(iso==='AR'&&number&&number[0]!=='9')return '## ####-####';
     if(iso==='MX'&&/^(33|55|56|81)/.test(number))return '## #### ####';
     if(iso==='GB'&&number.startsWith('20'))return '## #### ####';
     if(iso==='PA'&&number.length===7)return '###-####';
     return byRegion[iso];
   };
 }
 function formatNumber(pattern,number){
   let i=0,display='';
   for(const char of pattern){
     if(i===number.length)break;
     display+=char==='#'?number[i++]:char;
   }
   return display+number.slice(i);
 }
 // Some calling codes have multiple countries. Keep an explicit matching
 // selection and use the area prefix for pasted North American contacts.
 function regionFromInternational(digits,selected){
   const primary={"1":"US","7":"RU","39":"IT","44":"GB","47":"NO","61":"AU","212":"MA","262":"RE","290":"SH","358":"FI","590":"GP","599":"CW"};
   const found=Object.keys(plans).find(iso=>digits.startsWith(plans[iso][0]));
   if(!found)return null;
   const ddi=plans[found][0],national=digits.slice(ddi.length);
   // Wait for the first group before moving a hand-typed prefix into the picker.
   if(!national||(ddi==='1'&&national.length<3))return null;
   if(ddi==='1'){
     const area={
       204:'CA',226:'CA',236:'CA',242:'BS',246:'BB',249:'CA',250:'CA',257:'CA',
       263:'CA',264:'AI',268:'AG',273:'CA',284:'VG',289:'CA',306:'CA',340:'VI',
       343:'CA',345:'KY',354:'CA',365:'CA',367:'CA',368:'CA',382:'CA',403:'CA',
       416:'CA',418:'CA',428:'CA',431:'CA',437:'CA',438:'CA',441:'BM',450:'CA',
       468:'CA',473:'GD',474:'CA',506:'CA',514:'CA',519:'CA',548:'CA',579:'CA',
       581:'CA',584:'CA',587:'CA',604:'CA',613:'CA',639:'CA',647:'CA',649:'TC',
       658:'JM',664:'MS',670:'MP',671:'GU',672:'CA',683:'CA',684:'AS',705:'CA',
       709:'CA',721:'SX',742:'CA',753:'CA',758:'LC',767:'DM',778:'CA',780:'CA',
       782:'CA',784:'VC',787:'PR',807:'CA',809:'DO',819:'CA',825:'CA',829:'DO',
       849:'DO',867:'CA',868:'TT',869:'KN',873:'CA',876:'JM',879:'CA',902:'CA',
       905:'CA',939:'PR',942:'CA',
     };
     if(national.length>=3)return area[national.slice(0,3)]||'US';
   }
   if(ddi==='7'&&national.startsWith('7'))return 'KZ';
   return plans[selected][0]===ddi?selected:primary[ddi]||found;
 }
 function phoneSettings(s,again){
   const saved=s.phone,verified=s.phoneVerified,hasPhone=!!saved||verified;
   const el=id=>document.getElementById(id);
   const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
   const icon=svg('<rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="M10 5h4m-3 14h2"/>');
   const lock=svg('<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>');
   const heading=title=>'<div class="telMark">'+icon+'</div><h1>'+title+'</h1>';
   const secondary='<a class="telCancel" href="/#seguranca">Voltar para Segurança</a>';
   const details='<div class="telSaved"><b>'+(saved?'•••• '+escaped(saved.last):'Telefone')+'</b><span>'+
     (verified?'Confirmado':!saved?.mobile?'Fixo':'Não verificado')+'</span></div>';
   const canSend=saved?.mobile&&!verified&&s.smsReady;
   const edit=()=>{
     const names=typeof Intl.DisplayNames==='function'?new Intl.DisplayNames(language,{type:'region'}):null;
     const options=Object.keys(plans).map(iso=>[iso,names?.of(iso)||iso])
       .sort((a,b)=>a[1].localeCompare(b[1],language))
       .map(([iso,name])=>'<option value="'+iso+'"'+(iso==='BR'?' selected':'')+'>'+escaped(name)+' (+'+plans[iso][0]+')</option>').join('');
     const pattern=phoneFormats();
     show(heading(hasPhone?'Alterar telefone':'Adicionar telefone')+
      '<form method="post" id="phoneForm"><label for="phoneCountry">País ou região</label>'+
      '<div class="telLine countryLine">'+svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 4-5 14 0 18 5-4 5-14 0-18Z"/>')+
      '<select id="phoneCountry" name="region" autocomplete="country">'+options+'</select>'+
      svg('<path d="m6 9 6 6 6-6"/>')+'</div>'+
      '<label id="numberLabel" for="phoneNumber">Número com DDD</label>'+
      '<div class="telLine"><input type="tel" inputmode="tel" id="phoneNumber" name="phone" autocomplete="tel" maxlength="40" aria-describedby="phoneHint preview" required></div>'+
      '<p id="phoneHint"></p>'+
      '<label class="check" id="nine" hidden><input name="addNine" type="checkbox">Incluir o 9 no início deste celular</label>'+
      '<div id="preview" role="status" aria-live="polite"></div>'+
      button('Salvar telefone')+'</form>'+
      '<div class="telPrivacy">'+lock+'<span>Seu número é privado. Salvar não envia SMS.</span></div>'+
      (hasPhone?'<button type="button" class="telCancel" id="cancelEdit">Cancelar</button>':secondary));
     const fields=card.querySelector('form').elements,input=fields.phone,country=fields.region;
     if(hasPhone)el('cancelEdit').onclick=()=>{note.textContent='';phoneSettings(s,again)};
     const data=()=>({region:country.value,phone:input.value,addNine:fields.addNine.checked});
     let touched=false;
     function describe(){
       const iso=country.value,[ddi,lengths]=plans[iso];
       el('numberLabel').textContent=iso==='BR'?'Número com DDD':'Número de telefone';
       input.placeholder=pattern(iso,'').replaceAll('#','X');
       const sizes=lengths.length>2&&lengths.at(-1)-lengths[0]===lengths.length-1?
         lengths[0]+' a '+lengths.at(-1):lengths.join(' ou ');
       el('phoneHint').textContent=iso==='BR'?'Digite o DDD e o número ou cole o telefone completo.':
         !lengths.length?'Cadastro de celular indisponível nesta região.':
         sizes+' dígitos, sem repetir o +'+ddi+'.';
     }
     function refresh(){
       const iso=country.value,result=phoneDestination(plans,areas,data());
       el('nine').hidden=!(result.needsNine&&touched||fields.addNine.checked);
       const warning=touched&&input.value&&!result.to&&!result.needsNine;
       const preview=el('preview');
       preview.dataset.state=warning?'warning':result.to?'ready':'';
       input.setAttribute('aria-invalid',warning?'true':'false');
       el('phoneHint').hidden=!!(warning||result.to);
       const prefix='+'+plans[iso][0];
       if(result.to){
         const national=result.to.slice(prefix.length);
         const info=iso==='BR'?(result.mobile?'Celular':'Fixo')+' · '+areas[national.slice(0,2)]+' · ':'';
         // Avoid repeating a personal or autofilled number outside its input.
         preview.textContent=info+prefix+' · '+tr('Formato válido','Valid format','Formato válido');
       }else preview.textContent=warning?result.error:'';
       return result;
     }
     function format(event){
       fields.addNine.checked=false;touched=false;note.textContent='';
       const raw=input.value,caret=input.selectionStart??raw.length;
       let national=raw.replace(/[\s()\-.]/g,'');
       if(!/^\+?\d*$/.test(national))return refresh();
       let count=raw.slice(0,caret).replace(/\D/g,'').length;
       if(national.startsWith('+')){
         const iso=regionFromInternational(national.slice(1),country.value);
         if(!iso)return refresh();
         country.value=iso;describe();
         national=national.slice(1+plans[iso][0].length);
         count-=plans[iso][0].length;
       }else if(country.value==='BR'&&/^55\d{10,11}$/.test(national)){
         national=national.slice(2);count-=2;
       }else if((country.value==='BR'&&/^0\d{10,11}$/.test(national))||
                (plans[country.value][0]==='1'&&/^1\d{10}$/.test(national))){
         national=national.slice(1);count--;
       }
       const lengths=plans[country.value][1];
       // An optional domestic trunk zero is not part of these mobile numbers.
       if(['FR','GB','AU','JP','NZ','DE','CH','NL','IE','BE','ZA','AT'].includes(country.value)&&
         /^0[1-9]/.test(national)&&lengths.includes(national.length-1)){
         national=national.slice(1);count--;
       }
       const display=formatNumber(pattern(country.value,national),national);
       if(raw!==display){
         input.value=display;
         // Track digits rather than punctuation so edits in the middle stay in place.
         let pos=0;
         while(pos<display.length&&count>0)if(/\d/.test(display[pos++]))count--;
         if(event?.inputType!=='deleteContentBackward')while(pos<display.length&&/\D/.test(display[pos]))pos++;
         input.setSelectionRange(pos,pos);
       }
       refresh();
     }
     country.onchange=()=>{describe();format()};
     input.oninput=format;
     input.onblur=()=>{touched=true;refresh()};
     fields.addNine.onchange=refresh;
     describe();refresh();
     onSubmit(async()=>{
       touched=true;
       if(!refresh().to){input.focus();return}
       await request('phoneSave',data());
       await security();
     });
   };
   if(!hasPhone){edit();return}
   const hint=verified?'Seu celular está confirmado.':!saved.mobile?'Telefone fixo salvo para contato.':canSend?
     tr('Confirme seu número para reduzir o prazo da cota grátis.','Verify your number to unlock your free quota sooner.','Confirma tu número para aumentar antes tu cuota gratuita.'):
     tr('Número salvo. A verificação por SMS ainda não está disponível.','Number saved. SMS verification is not available yet.','Número guardado. La verificación por SMS aún no está disponible.');
   show(heading('Seu telefone')+details+'<p>'+hint+'</p>'+
     (canSend?'<button type="button" class="primary" id="sendSms">'+tr('Enviar código por SMS','Send code by SMS','Enviar código por SMS')+'</button>':'')+
     (!verified?'<button type="button" id="editPhone">Alterar número</button>':'')+
     '<button type="button" id="removePhone" class="telCancel">Remover telefone</button>'+secondary);
   if(!verified)el('editPhone').onclick=edit;
   el('removePhone').onclick=()=>{
     contactForm('Remover telefone',details+'<p>O número e a confirmação por SMS serão removidos da conta.</p>',current+again,'Remover telefone');
     onSubmit(async d=>{
       await request('phoneRemove',{proof:await proof(s.email,d.password),totp:d.totp});
       show(heading('Telefone removido')+'<a class="btn" href="/auth/protecao?open=phone">Adicionar outro número</a>'+secondary);
     });
   };
   if(canSend)el('sendSms').onclick=()=>run(async()=>{
     await request('contactSend',{kind:'sms'});
     contactForm(tr('Confirme o celular','Verify your phone','Confirma tu celular'),
       '<p>'+tr('Enviamos um código para o número com final','We sent a code to the number ending in','Enviamos un código al número terminado en')+' '+escaped(saved.last)+'. '+expiry+'</p>',
       field(tr('Código por SMS','SMS code','Código por SMS'),'otp',digits)+codeButton+
       '<a class="link" href="/auth/protecao?open=phone">'+tr('Voltar ao telefone','Back to phone','Volver al teléfono')+'</a>',
       tr('Confirmar celular','Verify phone','Confirmar celular'));
     onSubmit(async d=>{
       await request('contactCheck',{kind:'sms',otp:d.otp});
       show(heading(tr('Celular confirmado','Phone verified','Celular confirmado'))+secondary);
     });
   });
 }
 async function security(){
   discard();
   const s=await request('security'),again=s.totp?totp:'';
   const staff=url.searchParams.has('staff'),tab=url.searchParams.get('open');
   if(tab==='phone'||tab==='email'){
     if(!s.primary){show('<h1>Use o navegador principal</h1><p>Para editar os contatos, abra a Alvynera no navegador em que você criou a conta ou para o qual transferiu o acesso principal.</p>'+securityBack);return}
     return tab==='phone'?phoneSettings(s,again):emailSettings(s,again);
   }
   const events=(await request('events')).events;
   const names={emailChanged:'E-mail da conta atualizado',phoneRemoved:'Telefone removido',socialLogin:'Login com provedor',passwordLogin:'Login com senha',rejected:'Tentativa de acesso recusada',fileLogin:'Novo navegador autorizado pelo arquivo',file:'Arquivo de códigos ativado',disableFile:'Arquivo desativado',totp:'Autenticador ativado',disableTotp:'Autenticador desativado',password:'Senha alterada',reset:'Senha redefinida',mailSent:'Código enviado por e-mail',mailFailed:'Falha no envio por e-mail',mail:'Confirmação por e-mail ativada',disableMail:'Confirmação por e-mail desativada',confirm:'Acesso para assinaturas confirmado',receive:'Navegador principal transferido',staffConfirm:'Confirmação para a equipe',disconnect:'Outras sessões encerradas'};
   const recent=events.map(e=>`<div class="log">${escaped(names[e.action]||'Ação de segurança')}<small>${new Date(e.at).toLocaleString('pt-BR')}</small></div>`).join('');
   const desc='<small>Ao alterar a senha, os fatores ou o navegador principal, as outras sessões serão encerradas.</small>';
   const link='<a class="link" href="/#seguranca">Segurança e sessões</a>';
   const reauth='Use um código ainda não usado do seu autenticador.';
   show(`<span class="badge">${s.primary?'NAVEGADOR PRINCIPAL':'OUTRO NAVEGADOR'}</span>
    <h1>Proteção da conta</h1><p>${escaped(s.display)} · ${escaped(s.email)}</p>
    <p>${s.remembered?'Login automático ativo. A sessão se renova com o uso.':'Esta sessão tem prazo fixo.'} <a href="/auth/entrar?reauth=1">Entrar novamente</a></p>
    ${s.pending?'<p>Você pode continuar entrando pela Microsoft. Para usar e-mail e senha, <a href="/#seguranca">confirme o endereço em Verificar contatos</a>.</p>':''}
    ${s.primary?`
      <a class="btn" href="/auth/protecao?open=email">Alterar e-mail</a>
      <a class="btn" href="/auth/protecao?open=phone">Telefone</a>
      ${staff?section('Ações da equipe','5 min',s.method!=='google'?'<p>Entre pelo Google para confirmar o acesso.</p>':s.totp?
       '<p>Autorize alterações por cinco minutos. Só as ferramentas do seu cargo serão liberadas.</p>'+form('staffConfirm','Confirmar e abrir meu painel',totp):'<p>Configure o aplicativo autenticador abaixo. Depois, volte aqui para confirmar o acesso.</p>',true):''}
      ${section('Códigos em arquivo .txt',s.file?s.remaining+' restantes':'Opcional',
       '<p>Ao entrar em outro navegador, você precisará de um código do arquivo, além das outras etapas ativas. Cada código vale uma vez. O navegador fica conhecido por até 30 dias.</p><p>Guarde os códigos fora de pastas compartilhadas. O arquivo pode ser copiado ou sincronizado. Se perder o acesso ao navegador principal e aos códigos, poderá perder a conta.</p>'+
       form('issueFile',s.file?'Gerar novo arquivo':'Preparar meu arquivo')+
       (s.file?form('disableFile','Desativar arquivo',again):''),tab==='file')}
      ${section('Aplicativo autenticador',s.totp?'Ativo':'Opcional',
       '<p>Use um aplicativo autenticador com códigos baseados no tempo (TOTP). Depois de ativar, você precisará dos seis dígitos do aplicativo ao entrar.</p>'+
       (s.totp?form('disableTotp','Desativar autenticador',again):form('issueTotp','Configurar autenticador')),tab==='totp'||(staff&&!s.totp))}
      ${section('Código por e-mail',s.mail?'Ativo':s.canMail?'Opcional':'Indisponível',
       s.mail?form('disableMail','Desativar e-mail',again):s.pending?'<p>Para pedir um código em cada entrada, primeiro <a href="/#seguranca">verifique seu e-mail em Segurança</a>.</p>':s.canMail?'<p>Enviaremos seis dígitos para seu endereço. Após a confirmação, pediremos um código novo em cada entrada.</p>'+form('issueMail','Enviar código para meu e-mail'):'<p>O envio de códigos está indisponível.</p>',tab==='mail')}
      ${section('Senha da conta','',form('password','Alterar senha',newPw+again)+(s.reset?'<p>Se esqueceu a senha anterior, seu login recente com o provedor permite criar uma nova.</p>'+form('reset','Redefinir senha',newPw+again,false):''))}
      ${section('Assinaturas e aparelho',s.confirmed?'Confirmado':'Confirmar',
       '<p>Você precisa usar este navegador e ter confirmado o acesso nos últimos 10 minutos para alterar assinaturas. Após confirmar, volte aos planos.</p>'+
       form('confirm','Confirmar acesso por 10 minutos',again)+
       '<p>Para trocar, abra a conta no novo navegador e digite lá a autorização gerada aqui. Transfira antes de trocar de aparelho ou apagar os cookies. O código vale por 5 minutos. A recuperação por perda do navegador ainda não é automática.</p>'+
       form('move','Autorizar troca de navegador',again),url.searchParams.has('plan'))}
      ${section('Desconectar outros aparelhos','', '<p>Encerra as outras sessões e esquece os navegadores autorizados pelo arquivo.</p>'+form('disconnect','Sair dos outros aparelhos',again))}
      ${s.totp?'<small>'+reauth+'</small>':''}${desc}`:
      '<p>Use o navegador principal para alterar sua assinatura ou segurança. Para assumir o controle aqui, peça a autorização em Assinaturas e aparelho no navegador principal.</p>'+
      form('receive','Tornar este o navegador principal',field('Código de transferência','transfer','autocomplete="off" maxlength="24"')+again)+desc}
      ${section('Atividade de segurança','30 dias',recent||'<p>Sem eventos recentes.</p>',tab==='events')}${link}`);
   card.onsubmit=e=>{
     e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),op=f.dataset.op;
     run(async()=>{
       const r=await request(op,{proof:d.password?await proof(s.email,d.password):undefined,
         newProof:d.newPassword?await choosePassword(d,s.email):undefined,totp:d.totp,newCode:d.newCode,file:d.file,transfer:d.transfer,otp:d.otp});
       f.reset();
       const back='<a class="link" href="/auth/protecao">Cancelar e voltar</a>';
       if(op==='issueFile'){
         discard();fileURL=URL.createObjectURL(new Blob([codesText(r.codes)],{type:'text/plain;charset=utf-8'}));
         show(`<h1>Salve seus códigos</h1><p>O arquivo contém uma chave de ativação e dez códigos de entrada. Confirme a chave em até 10 minutos. Só então o arquivo anterior deixará de valer.</p>
           <a class="btn" href="${fileURL}" download="Alvynera-codigos.txt">Baixar Alvynera-codigos.txt</a>${form('file','Ativar arquivo',fileEntry('Código de ativação')+again)}${back}`);
       }else if(op==='issueTotp'){
         show(`<h1>Configure o autenticador</h1><p>No app Autenticador, adicione uma conta e leia o QR Code. Guarde a chave em local seguro. Nunca compartilhe o QR Code nem a chave.</p>
          <canvas id="qr" aria-label="QR Code privado do autenticador"></canvas>
          <details><summary>Estou no mesmo celular</summary><p>Adicione a chave abaixo manualmente no app. Use o nome Alvynera e selecione a opção baseada no tempo (TOTP), com 6 dígitos a cada 30 segundos.</p><code>${escaped(r.secret)}</code></details>
          <p>Volte aqui e digite os seis dígitos que o app mostra para a Alvynera.</p>
          ${form('totp','Ativar autenticador',field('Primeiro código do aplicativo','newCode',digits)+again)}${back}`);
         drawAuthenticator(r.secret,s.email);
       }else if(op==='issueMail'){
         show('<h1>'+tr('Confira o e-mail','Check your email','Revisa tu correo')+'</h1><p>'+expiry+'</p>'+form('mail',tr('Ativar confirmação por e-mail','Enable email verification','Activar verificación por correo'),mail+again)+back);
       }else if(op==='move'){
         show('<h1>Autorizar transferência</h1><p>Digite este código no seu novo aparelho em até 5 minutos. Não compartilhe com outras pessoas.</p><code>'+escaped(r.transfer)+'</code><a href="/auth/protecao" class="link">Voltar</a>');
       }else if(op==='staffConfirm')visit('/#admin');
       else if(op==='confirm')visit('/#planos');
       else{await security();note.textContent='Alteração confirmada. As outras sessões foram encerradas.';note.scrollIntoView({block:'nearest'})}
     });
   };
 }
 window.addEventListener('pagehide',()=>{discard();card.replaceChildren()});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 run(async()=>{
   try{
    if(url.pathname==='/auth/continuar')await finish();
    else if(url.pathname==='/auth/protecao')await security();
    else await login();
   }catch(e){show('<h1>Verifique seu acesso</h1>'+escHref);throw e}
 });
}
