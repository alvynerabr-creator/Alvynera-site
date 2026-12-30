import {artwork} from './mail-art.mjs';

// Only server-owned strings are rendered. Never include recipient details,
// links carrying a code, remote images, user-supplied names or scripts.
const content={
 'zh-CN':{
   label:'账户安全',expiry:'验证码 5 分钟内有效',copy:'选中六位数字即可复制。',
   safety:'请勿泄露验证码。Alvynera 团队绝不会索要你的验证码。',
   ignore:'如果这不是你的请求，请忽略此邮件并检查账户的登录会话。',
   contact:['确认邮箱','返回 Alvynera 验证页面，输入下方验证码，确认该邮箱属于你。'],
   login:['确认登录','在 Alvynera 登录页面输入下方验证码即可登录。'],
   enable:['启用邮箱验证','在 Alvynera 的安全设置中输入此验证码。启用后，每次登录都会收到新的验证码。'],
   change:['确认新邮箱','在 Alvynera 更改邮箱页面输入此验证码。确认后，你将使用新邮箱和密码登录，其他浏览器上的会话将退出。'],
   notice:['邮箱已更改','你的 Alvynera 登录邮箱已更改。其他会话均已结束。如果是你本人操作，则无需进一步操作。'],
   recovery:'不是你操作的？请通过原服务商登录 Alvynera，在安全设置中检查会话并联系支持团队。切勿分享密码或验证码。'
 },
 ru:{
   label:'Безопасность аккаунта',expiry:'Код действует 5 минут',copy:'Выделите шесть цифр, чтобы скопировать их.',
   safety:'Держите код в секрете. Команда Alvynera никогда не попросит его сообщить.',
   ignore:'Если вы не запрашивали код, проигнорируйте письмо и проверьте активные сеансы.',
   contact:['Подтвердите почту','Вернитесь на экран проверки в Alvynera и введите код ниже, чтобы подтвердить адрес.'],
   login:['Подтвердите вход','Введите код на странице входа в Alvynera, чтобы войти в аккаунт.'],
   enable:['Включите подтверждение по почте','Введите код в разделе безопасности Alvynera. После включения вы будете получать новый код при каждом входе.'],
   change:['Подтвердите новый адрес','Введите код на странице смены почты Alvynera. После подтверждения используйте новый адрес для входа с паролем. Сеансы в других браузерах завершатся.'],
   notice:['Адрес почты изменён','Адрес для входа в Alvynera изменён. Другие сеансы завершены. Если это сделали вы, больше ничего делать не нужно.'],
   recovery:'Не меняли адрес? Войдите через исходный сервис, проверьте сеансы в разделе безопасности и свяжитесь с поддержкой. Никому не передавайте пароли и коды.'
 },
 ar:{
   label:'أمان الحساب',expiry:'الرمز صالح لمدة 5 دقائق',copy:'حدّد الأرقام الستة لنسخها.',
   safety:'حافظ على سرية الرمز. لن يطلبه منك فريق Alvynera أبدًا.',
   ignore:'إذا لم تطلب الرمز فتجاهل الرسالة وراجع الجلسات النشطة في حسابك.',
   contact:['أكّد بريدك الإلكتروني','ارجع إلى شاشة التحقق في Alvynera وأدخل الرمز أدناه لتأكيد أن عنوان البريد يخصك.'],
   login:['أكّد تسجيل الدخول','أدخل الرمز أدناه في صفحة تسجيل الدخول إلى Alvynera لإكمال الدخول إلى حسابك.'],
   enable:['فعّل تأكيد البريد الإلكتروني','أدخل هذا الرمز في إعدادات الأمان في Alvynera. بعد التفعيل ستتلقى رمزًا جديدًا عند كل تسجيل دخول.'],
   change:['أكّد بريدك الجديد','أدخل الرمز في شاشة تغيير البريد في Alvynera. بعد التأكيد ستستخدم هذا العنوان للدخول بكلمة المرور وستنتهي الجلسات في المتصفحات الأخرى.'],
   notice:['تغيّر بريدك الإلكتروني','تغيّر عنوان الدخول إلى حساب Alvynera وانتهت الجلسات الأخرى. إذا أجريت التغيير بنفسك فلا يلزم أي إجراء آخر.'],
   recovery:'لم تُجرِ هذا التغيير؟ ادخل عبر المزود الأصلي وراجع جلساتك في الأمان وتواصل مع الدعم. لا تشارك كلمات المرور أو الرموز أبدًا.'
 },
 'pt-BR':{
   label:'Segurança da conta',expiry:'Válido por 5 minutos',copy:'Para copiar, selecione os seis dígitos.',
   safety:'Mantenha o código em segredo. A equipe da Alvynera nunca vai pedi-lo.',
   ignore:'Se você não fez este pedido, ignore a mensagem e confira as sessões da sua conta.',
   contact:['Confirme seu e-mail','Volte à tela de verificação da Alvynera e digite o código abaixo para confirmar que este endereço é seu.'],
   login:['Confirme sua entrada','Digite o código abaixo na tela de login da Alvynera para concluir o acesso à sua conta.'],
   enable:['Ative a confirmação por e-mail','Digite este código em Segurança, na Alvynera. Depois de ativar a opção, você receberá um novo código a cada entrada.'],
   change:['Confirme o novo e-mail','Digite este código na tela de alteração de e-mail da Alvynera. Ao confirmar, você passará a usar este endereço para entrar com senha e sairá dos outros navegadores.'],
   notice:['Seu e-mail foi alterado','O e-mail de acesso à sua conta Alvynera mudou. As outras sessões foram encerradas. Se você fez essa alteração, nenhuma outra ação é necessária.'],
   recovery:'Não reconhece a mudança? Entre na Alvynera pelo provedor original, revise suas sessões em Segurança e procure o suporte. Nunca envie senhas ou códigos.'
 },
 en:{
   label:'Account security',expiry:'Valid for 5 minutes',copy:'Select the six digits to copy them.',
   safety:'Keep this code private. The Alvynera team will never ask you for it.',
   ignore:'If you did not request this code, ignore this message and review your active sessions.',
   contact:['Confirm your email','Return to the verification screen in Alvynera and enter the code below to confirm that this email address belongs to you.'],
   login:['Confirm your sign-in','Enter the code below on the Alvynera sign-in screen to finish signing in to your account.'],
   enable:['Enable email verification','Enter this code in Security in Alvynera. Once you turn this on, you will receive a new code every time you sign in.'],
   change:['Confirm your new email','Enter this code on the email change screen in Alvynera. Once confirmed, you will use this address to sign in with your password and other browsers will be signed out.'],
   notice:['Your email has changed','The sign-in email for your Alvynera account has changed. Other sessions have ended. If you made this change, you are all set.'],
   recovery:'Didn’t make this change? Sign in to Alvynera with your original provider, review your sessions in Security and contact support. Never share passwords or codes.'
 },
 es:{
   label:'Seguridad de la cuenta',expiry:'Válido durante 5 minutos',copy:'Selecciona los seis dígitos para copiarlos.',
   safety:'Mantén el código en secreto. El equipo de Alvynera nunca te lo pedirá.',
   ignore:'Si no solicitaste el código, ignora este mensaje y revisa tus sesiones activas.',
   contact:['Confirma tu correo','Vuelve a la pantalla de verificación de Alvynera e introduce el código para confirmar que esta dirección es tuya.'],
   login:['Confirma tu acceso','Introduce el código en la pantalla de inicio de sesión de Alvynera para acceder a tu cuenta.'],
   enable:['Activa la verificación por correo','Introduce el código en Seguridad, en Alvynera. Una vez activada esta opción, recibirás un nuevo código cada vez que inicies sesión.'],
   change:['Confirma tu nuevo correo','Introduce el código en la pantalla de cambio de correo de Alvynera. Al confirmar, usarás esta dirección para entrar con contraseña y se cerrarán las sesiones de los demás navegadores.'],
   notice:['Tu correo ha cambiado','Cambió la dirección de acceso a tu cuenta de Alvynera. Se cerraron las demás sesiones. Si hiciste este cambio, no tienes que hacer nada más.'],
   recovery:'¿No reconoces el cambio? Entra en Alvynera con tu proveedor original, revisa tus sesiones en Seguridad y contacta con el equipo de soporte. Nunca compartas contraseñas ni códigos.'
 }
};

export function mailLanguage(headers){
 const explicit=headers.get('x-alv-language');
 if(Object.hasOwn(content,explicit))return explicit;
 const languages=(headers.get('accept-language')||'').slice(0,256).split(',').map(item=>{
   const [tag,q='1']=item.trim().split(/;\s*q=/i);
   return [tag.toLowerCase().split('-')[0],Number(q)];
 }).filter(([tag,q])=>['pt','en','es','zh','ru','ar'].includes(tag)&&q>0&&q<=1).sort((a,b)=>b[1]-a[1]);
 const first=languages[0]?.[0];
 return first==='zh'?'zh-CN':first&&first!=='pt'?first:'pt-BR';
}

export function renderMail(purpose,language,code){
 if(!Object.hasOwn(content,language))language='pt-BR';
 if(!['contact','enable','login','change','notice'].includes(purpose))throw Error('Invalid mail purpose');
 const c=content[language],notice=purpose==='notice';
 if(!notice&&(typeof code!=='string'||!/^\d{6}$/.test(code)))throw Error('Invalid code');
 const [heading,body]=c[purpose],subject='Alvynera · '+heading;
 const text=[subject,body,...(notice?[c.recovery]:[code,c.expiry,c.safety,c.ignore])].join('\r\n\r\n');
 const attachments=(notice?['emblem','horizon']:['emblem','copy','horizon']).map(id=>({
   filename:id+'.png',content:artwork[id],content_id:id+'@alvynera',content_type:'image/png'
 }));
 const table='role="presentation" border="0" cellspacing="0" cellpadding="0"';
 const html=`<!doctype html>
<html lang="${language}"${language==='ar'?' dir="rtl"':''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${subject}</title>
<style>@media only screen and (max-width:480px){.outer{padding:12px 8px!important}.inner{padding:0 18px!important}.digits{font-size:36px!important;letter-spacing:4px!important;padding-left:4px!important}.heading{font-size:27px!important;line-height:34px!important}}</style></head>
<body style="margin:0;background-color:#051320;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${notice?c.label:c.expiry+' · '+c.safety}</div>
<table ${table} width="100%" bgcolor="#051320"><tr><td align="center" class="outer" style="padding:30px 12px">
<table ${table} width="100%" bgcolor="#0c2135" style="max-width:540px;border:1px solid #27485a;border-radius:24px;overflow:hidden">
<tr><td align="center" style="padding:14px 0 10px">
<table ${table} align="center"><tr><td><img src="cid:emblem@alvynera" width="60" height="60" alt="" style="display:block"></td>
<td style="padding-left:7px;font:30px Georgia,serif;color:#ffe5aa">Alvynera</td></tr></table></td></tr>
<tr><td class="inner" align="center" style="padding:0 36px">
<p style="margin:4px 0 10px;font:bold 11px/18px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#8fe3d3">${c.label}</p>
<h1 class="heading" style="margin:0 0 12px;font:normal 33px/40px Georgia,serif;color:#faf8f1">${heading}</h1>
<p style="margin:0 0 20px;color:#d5e4ee;font:16px/24px Arial,sans-serif">${body}</p>
${notice?'':`<table ${table} width="100%" bgcolor="#12374a" style="border-radius:18px;border:1px solid #387678">
<tr><td align="center" style="padding:18px 4px">
<div style="color:#ffdfa0;font:bold 14px/20px Arial,sans-serif">${c.expiry}</div>
<div class="digits" dir="ltr" style="margin:6px 0 8px;padding-left:7px;letter-spacing:7px;color:#f4fffd;font:bold 46px/58px 'Courier New',monospace;white-space:nowrap;user-select:all;-webkit-user-select:all">${code}</div>
<table ${table} align="center"><tr><td style="padding:0 7px 0 4px"><img src="cid:copy@alvynera" width="17" height="17" alt="" style="display:block"></td>
<td style="padding-right:4px;font:14px/20px Arial,sans-serif;color:#b6f1e6">${c.copy}</td></tr></table>
</td></tr></table>`}
<p style="text-align:${language==='ar'?'right':'left'};margin:21px 0 9px;color:#d7e6ed;font:15px/23px Arial,sans-serif">${notice?c.recovery:c.safety}</p>
${notice?'':`<p style="text-align:${language==='ar'?'right':'left'};margin:0 0 8px;color:#b0c8d6;font:14px/21px Arial,sans-serif">${c.ignore}</p>`}
</td></tr>
<tr><td><img src="cid:horizon@alvynera" width="540" alt="" style="display:block;border-radius:0 0 23px 23px;width:100%;max-width:540px;height:auto"></td></tr>
</table></td></tr></table></body></html>`;
 return {subject,html,text,attachments};
}
