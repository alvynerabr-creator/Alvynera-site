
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
.check{display:flex;align-items:center;gap:10px;font-weight:400;color:#c3d6db}
.check input{margin:0;width:18px;height:18px;min-height:0;accent-color:#86d9c6}
.or{display:flex;align-items:center;gap:12px;margin:18px 0 8px;color:#b3c4cd;font-size:13px}
.or:before,.or:after{content:'';flex:1;height:1px;background:#bed4dd2b}
.back,.link{display:block;text-align:center;font-size:14px;margin:18px auto 0}
#notice:not(:empty),.note{background:#203541;color:#d5f6ed;border-radius:12px;padding:12px 14px;font-size:14px;overflow-wrap:anywhere}
#notice:not(:empty){color:#ffe3ae;border:1px solid #ffe3ae42}
#notice:empty{display:none}details{border-top:1px solid #b7deea26;padding:14px 0}details:last-of-type{padding-bottom:2px}
summary{cursor:pointer;font-weight:700}summary span{color:#a3e5d3;font-size:13px;float:right}
.badge{background:#143634;color:#aaead5;display:inline-block;font-weight:700;letter-spacing:1px;font-size:11px;border-radius:20px;padding:5px 11px;margin-bottom:14px}
code{display:block;font-size:16px;overflow-wrap:anywhere;background:#07141e;color:#f2da9c;padding:12px;border-radius:10px;user-select:all}
#send{font-size:14px}
#qr{display:block;width:min(100%,230px);height:auto;background:white;image-rendering:pixelated;margin:12px auto;border-radius:8px}
.log{padding:10px 0;border-bottom:1px solid #b7deea26;font-size:14px}.log small{margin:1px 0}
input[autocomplete=one-time-code]{letter-spacing:.27em;text-align:center;font-size:22px;font-variant-numeric:tabular-nums}
form p{margin:6px 0 10px}svg{width:19px;height:19px;flex-shrink:0}
@media(max-width:480px){body{padding:16px 12px;align-items:start}.brand{margin-bottom:13px}.brand img{height:34px}h1{font-size:26px}}
`;
export function accessScript(){
 'use strict';
 const card=document.getElementById('card'),note=document.getElementById('notice'),url=new URL(location.href);
 const escaped=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const field=(label,key,attrs)=>`<label>${label}<input required name="${key}" ${attrs}></label>`;
 const current=field('Senha da Alvynera','password','type="password" autocomplete="current-password" maxlength="128"');
 const newPw=field('Nova senha da Alvynera','newPassword','type="password" autocomplete="new-password" minlength="15" maxlength="128"')+
 '<small>Use de 15 a 128 caracteres. Uma frase longa e exclusiva é mais fácil de lembrar.</small>'+
 field('Confirme a nova senha','repeat','type="password" autocomplete="new-password" minlength="15" maxlength="128"');
 const digits='type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6"';
 const totp=field('Código do autenticador','totp',digits);
 const mail=field('Código recebido por e-mail','otp',digits);
 const fileEntry=label=>field(label,'file','type="text" autocomplete="off" maxlength="24" autocapitalize="characters" spellcheck="false"');
 const button=(s,id='')=>`<button class="primary" type="submit" id="${id}">${s}</button>`;
 const escHref='<a class="link" href="/auth/entrar">Voltar ao login</a>';
 const request=async(action,data={})=>{
   const r=await fetch('/auth/action',{method:'POST',cache:'no-store',redirect:'error',credentials:'same-origin',headers:{'content-type':'application/json','x-alvynera':'1'},body:JSON.stringify({action,...data})});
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
 const login=async()=>{
   const info=await request('options');
   show(`<h1>Entrar na Alvynera</h1><p>Na primeira vez, use um provedor para confirmar seu e-mail e criar sua senha.</p>
     <button data-provider="google"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22 12.3c0-.8-.1-1.5-.2-2.2H12v4h5.6c-.2 1.3-1 2.4-2.1 3.1l3.4 2.6C21 18 22 15.4 22 12.3z"/><path fill="#34A853" d="M12 22.5c2.8 0 5.3-1 6.9-2.7l-3.4-2.6c-.9.7-2.1 1-3.5 1-2.8 0-5.2-1.9-6-4.4L2.5 16.5a10.5 10.5 0 0 0 9.5 6z"/><path fill="#FBBC05" d="M6 13.8a6 6 0 0 1 0-3.7L2.5 7.5a10.5 10.5 0 0 0 0 9z"/><path fill="#EA4335" d="M12 5.8c1.7 0 3.1.6 4.3 1.7l3-3A10.5 10.5 0 0 0 2.5 7.5L6 10.1c.8-2.5 3.2-4.3 6-4.3z"/></svg>Entrar com Google</button>
     <button data-provider="microsoft" ${info.microsoft?'':'disabled'}><svg viewBox="0 0 21 21" aria-hidden="true"><path fill="#f25022" d="M0 0h10v10H0z"/><path fill="#7fba00" d="M11 0h10v10H11z"/><path fill="#00a4ef" d="M0 11h10v10H0z"/><path fill="#ffb900" d="M11 11h10v10H11z"/></svg>Entrar com Microsoft ${info.microsoft?'':'· Em breve'}</button>
     <div class="or">ou use sua senha</div><form>
     ${field('E-mail','email','type="email" autocomplete="username" maxlength="254" placeholder="voce@exemplo.com"')}${current}
     <label class="check"><input type="checkbox" name="remember">Lembrar neste aparelho por até 30 dias</label>
     ${button('Entrar com e-mail')}</form>
     <details><summary>Esqueci minha senha</summary><small>Entre com o provedor original no navegador principal. Em Segurança, abra a proteção da conta e escolha Redefinir senha. Os outros códigos continuam obrigatórios.</small></details>`);
   if(url.searchParams.has('erro')||url.searchParams.has('login'))note.textContent='Não foi possível confirmar a conta. Confira o provedor e tente novamente.';
   for(const b of card.querySelectorAll('[data-provider]'))b.onclick=()=>{
     const next=new URL('/auth/'+b.dataset.provider,location.origin);
     if(card.querySelector('[name=remember]').checked)next.searchParams.set('remember','1');
     const ref=url.searchParams.get('ref');if(/^[a-f0-9]{16}$/.test(ref))next.searchParams.set('ref',ref);
     location.assign(next.href);
   };
   card.onsubmit=e=>{
     e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
     run(async()=>{const r=await request('signin',{email:d.email,proof:await proof(d.email,d.password),remember:!!d.remember});visit(r.next)});
   };
 };
 async function finish(){
   const s=await request('state');
   if(!s.setup&&!s.totp&&!s.mail&&!s.file){visit((await request('finish')).next);return}
   show(`<span class="badge">${s.setup?'PRIMEIRO ACESSO':'CONFIRMAÇÃO DE ACESSO'}</span>
    <h1>${s.setup?'Crie seu perfil':'Confirme sua entrada'}</h1><p>${escaped(s.email)}</p><form>
    ${s.setup?field('Nome de perfil','display','type="text" minlength="2" maxlength="36" autocomplete="nickname"')+newPw+'<p class="note">Depois de salvar, você já pode usar o chat. Para ativar a proteção extra depois, abra a engrenagem ao lado do seu nome e escolha Segurança.</p><p class="note">Este navegador será o principal para mudar sua assinatura. Use seu aparelho pessoal, fora de uma aba anônima. Apagar os cookies faz o navegador perder essa autorização.</p>':''}
    ${s.mail?'<button type="button" id="send">Enviar código por e-mail</button>'+mail:''}
    ${s.totp?totp:''}
    ${s.file?'<p class="note">Navegador novo. Use um dos códigos de entrada ainda não utilizados do seu arquivo .txt. Nunca envie o arquivo.</p>'+fileEntry('Código do arquivo'):''}
    ${button(s.setup?'Salvar e abrir o chat':'Confirmar e entrar')}</form>${escHref}`);
   if(s.mail)document.getElementById('send').onclick=()=>run(async()=>{
      await request('send');note.textContent='Confira seu e-mail. O código vale por 5 minutos.';
      const btn=document.getElementById('send'),until=Date.now()+60000;
      btn.dataset.cooldown='1';btn.disabled=true;btn.textContent='Reenviar em 60 s';
      const job=setInterval(()=>{
       const left=Math.ceil((until-Date.now())/1000);
       if(left<=0||!btn.isConnected){clearInterval(job);delete btn.dataset.cooldown;btn.disabled=false;btn.textContent='Reenviar código'}
       else btn.textContent='Reenviar em '+left+' s';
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
 async function security(){
   discard();
   const s=await request('security'),again=s.totp?totp:'';
   const staff=url.searchParams.has('staff'),tab=url.searchParams.get('open');
   const events=(await request('events')).events;
   const names={socialLogin:'Login com provedor',passwordLogin:'Login com senha',rejected:'Tentativa de acesso recusada',fileLogin:'Novo navegador autorizado pelo arquivo',file:'Arquivo de códigos ativado',disableFile:'Arquivo desativado',totp:'Autenticador ativado',disableTotp:'Autenticador desativado',password:'Senha alterada',reset:'Senha redefinida',mailSent:'Código enviado por e-mail',mailFailed:'Falha no envio por e-mail',mail:'Confirmação por e-mail ativada',disableMail:'Confirmação por e-mail desativada',confirm:'Acesso para assinaturas confirmado',receive:'Navegador principal transferido',staffConfirm:'Confirmação para a equipe',disconnect:'Outras sessões encerradas'};
   const recent=events.map(e=>`<div class="log">${escaped(names[e.action]||'Ação de segurança')}<small>${new Date(e.at).toLocaleString('pt-BR')}</small></div>`).join('');
   const desc='<small>Ao alterar a senha, os fatores ou o navegador principal, as outras sessões serão encerradas.</small>';
   const link='<a class="link" href="/#seguranca">Segurança e sessões</a>';
   const reauth='Use um código ainda não usado do seu autenticador.';
   show(`<span class="badge">${s.primary?'NAVEGADOR PRINCIPAL':'OUTRO NAVEGADOR'}</span>
    <h1>Proteção da conta</h1><p>${escaped(s.display)} · ${escaped(s.email)}<br>E-mail confirmado no cadastro</p>
    ${s.primary?`
      ${staff?section('Ações da equipe','5 min',s.method!=='google'?'<p>Entre pelo Google para confirmar o acesso.</p>':s.totp?
       '<p>Autorize alterações por cinco minutos. Só as ferramentas do seu cargo serão liberadas.</p>'+form('staffConfirm','Confirmar e abrir meu painel',totp):'<p>Configure o aplicativo autenticador abaixo. Depois, volte aqui para confirmar o acesso.</p>',true):''}
      ${section('Códigos em arquivo .txt',s.file?s.remaining+' restantes':'Opcional',
       '<p>Ao entrar em outro navegador, você precisará de um código do arquivo, além das outras etapas ativas. Cada código vale uma vez. O navegador fica conhecido por até 30 dias.</p><p>Guarde os códigos fora de pastas compartilhadas. O arquivo pode ser copiado ou sincronizado. Se perder o acesso ao navegador principal e aos códigos, poderá perder a conta.</p>'+
       form('issueFile',s.file?'Gerar novo arquivo':'Preparar meu arquivo')+
       (s.file?form('disableFile','Desativar arquivo',again):''),tab==='file')}
      ${section('Aplicativo autenticador',s.totp?'Ativo':'Opcional',
       '<p>Use um aplicativo de códigos de 6 dígitos, como Google Authenticator. Guarde a chave em local seguro antes de ativar.</p>'+
       (s.totp?form('disableTotp','Desativar autenticador',again):form('issueTotp','Configurar autenticador')),tab==='totp'||(staff&&!s.totp))}
      ${section('Código por e-mail',s.mail?'Ativo':s.canMail?'Opcional':'Indisponível',
       s.mail?form('disableMail','Desativar e-mail',again):s.canMail?'<p>Enviaremos seis dígitos para seu endereço. Após a confirmação, pediremos um código novo em cada entrada.</p>'+form('issueMail','Enviar código para meu e-mail'):'<p>O remetente da Alvynera ainda não está configurado. Seu e-mail de cadastro já está confirmado.</p>',tab==='mail')}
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
         show(`<h1>Configure o autenticador</h1><p>Escaneie este QR Code com o aplicativo autenticador. Ele é gerado neste navegador. Guarde sua chave em um lugar privado.</p>
          <canvas id="qr" aria-label="QR Code privado do autenticador"></canvas>
          <details><summary>Estou no mesmo celular</summary><p>Adicione uma chave manual baseada no tempo e use o nome Alvynera.</p><code>${escaped(r.secret)}</code></details>
          ${form('totp','Ativar autenticador',field('Primeiro código do aplicativo','newCode',digits)+again)}${back}`);
         drawAuthenticator(r.secret,s.email);
       }else if(op==='issueMail'){
         show('<h1>Confira o e-mail</h1><p>Digite o código recebido em até 5 minutos.</p>'+form('mail','Ativar confirmação por e-mail',mail+again)+back);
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
