'use strict';
let config={host:'',age:false,payments:false};
// Inline marks match the account gateway and work without third-party image requests.
const signInMarks={
 google:'<svg focusable="false" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22 12.3c0-.8-.1-1.5-.2-2.2H12v4h5.6c-.2 1.3-1 2.4-2.1 3.1l3.4 2.6C21 18 22 15.4 22 12.3z"/><path fill="#34A853" d="M12 22.5c2.8 0 5.3-1 6.9-2.7l-3.4-2.6c-.9.7-2.1 1-3.5 1-2.8 0-5.2-1.9-6-4.4L2.5 16.5a10.5 10.5 0 0 0 9.5 6z"/><path fill="#FBBC05" d="M6 13.8a6 6 0 0 1 0-3.7L2.5 7.5a10.5 10.5 0 0 0 0 9z"/><path fill="#EA4335" d="M12 5.8c1.7 0 3.1.6 4.3 1.7l3-3A10.5 10.5 0 0 0 2.5 7.5L6 10.1c.8-2.5 3.2-4.3 6-4.3z"/></svg>',
 microsoft:'<svg focusable="false" viewBox="0 0 21 21" aria-hidden="true"><path fill="#f25022" d="M0 0h10v10H0z"/><path fill="#7fba00" d="M11 0h10v10H11z"/><path fill="#00a4ef" d="M0 11h10v10H0z"/><path fill="#ffb900" d="M11 11h10v10H11z"/></svg>',
 email:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>'
};
function accountPanel(){
 if(shopTab==='login'&&resumeAtAccount(true)){
   return `<section class="signInCard">${logo}<p role="status">Verificando sua sessão…</p></section>`;
 }
 const enabled=!!config.host&&(!onSite||!accountError);
 let ref='';try{ref=localStorage.getItem('alvynera-invite')||''}catch{}
 const other='/auth/entrar'+(/^[a-f0-9]{16}$/.test(ref)?'?ref='+ref:'');
 return `<section class="signInCard">
   ${logo}
   <h1>Entrar na Alvynera</h1>
   <p>Guarde suas conversas, use arquivos e personalize seu perfil.</p>
   ${enabled?`<label class="rememberMe"><input type="checkbox" id="rememberMe" ${$('#rememberMe')?.checked?'checked':''}> Manter a sessão por até 30 dias neste aparelho</label>`:''}
   <div class="signInOptions">
     <button type="button" data-do="google" ${enabled?'':'disabled'}>${signInMarks.google}<span>Entrar com Google</span></button>
     ${enabled&&config.microsoft?`<button type="button" data-do="microsoft">${signInMarks.microsoft}<span>Entrar com Microsoft</span></button>`:''}
     ${enabled&&config.access?`<a href="${new URL(other,config.host).href}">${signInMarks.email}<span>Entrar com e-mail</span></a>`:''}
   </div>
   ${enabled?'':
   checkingGoogle?'<p role="status">Verificando o acesso com Google…</p>':
   '<p class="loginStatus" role="status">O login com Google está indisponível no momento. Você pode continuar como visitante.</p><button class="btn" data-do="sync">Tentar de novo</button>'}
   <small>Use sua conta pessoal para entrar. A senha do provedor fica com ele.</small>
   </section>`;
}
function securityPanel(){
 const active=Vault.protected();
 return `<section class="surface">
  <div class="flex">${icon('ShieldCheck','mint')}<h3>Proteção local</h3></div>
  <div class="row"><span>Conversas e anexos<small>Proteção neste navegador</small></span><b>${active?'Criptografados':'Sem senha local'}</b></div>
  <div class="row"><span>Bloqueio automático</span><b>${active?state.lock+' min':'Desativado'}</b></div>
  ${actionBtn('privacyPanel',active?'Gerenciar proteção':'Proteger meus dados','LockKeyhole','','btn provider')}
  <p>A senha local protege o histórico deste navegador e é independente da senha da conta.</p></section>`
}
function adBanner(){
 if(band()!=='adult'||session.restriction)return '';
 const done=activeQuota().demoChat===1;
 return `<section class="videoCard">
  <div class="videoBadge">${icon('Zap')}</div>
  <div class="videoInfo"><strong>Crédito de chat · Simulação</strong>
   <p>30 segundos opcionais · 1 ponto de teste por dia</p>
   <small>${done?'Crédito de teste ativo até a renovação da cota.':'Pular mantém a cota grátis. Sem moedas, compras, transferências ou saque.'}</small>
   <small>Somente para contas com 18 anos ou mais e idade verificada.</small></div>
  <button class="primary" data-do="internalAd" ${done?'disabled':''}>${done?'Recebido':'Simular anúncio'}</button></section>`
}
function financePage(){
 const bills=session.receipts||[],paid=session.summary;
 const status=!config.payments?'Aguardando ativação':band()==='adult'?'Disponível':'Exige conta adulta verificada';
 const billRows=bills.map(x=>`<div class="row"><div><b data-raw>${esc(x.title)}</b><small>${dateString(x.started)} · ${x.state==='refunded'?'Reembolsado':x.state==='paid'?'Confirmado':Date.now()-x.started>1860000?'A conferir':'Em aberto'}</small></div><span>${reais(x.cents)}</span>${x.state==='refunded'?'':x.state==='paid'?toolsBtn('ticket','Solicitar reembolso','','refund:'+x.id):actionBtn('verify','Conferir','',x.id)}</div>`).join('');
 return `<div class="marketTitle"><div><h1>Financeiro</h1><p>Pagamentos, assinatura e histórico de pedidos</p></div>${session.signed?actionBtn('sync','Atualizar','RotateCcw'):openAccount()}</div>
  <div class="accountGrid">
  <div><section class="surface financeCard">
    <div class="flex">${icon('WalletCards','mint')}<h3>Formas de pagamento</h3></div>
    <div class="row"><span>Reais<small>Stripe · Pix ou cartão, se habilitados</small></span><b>${status}</b></div>
    <div class="row"><span>Moedas<small>Saldo de teste · sem saque</small></span>${coinTag(wallet().balance)}</div>
    <p>Escolha o que quer comprar. As formas de pagamento disponíveis aparecem antes da confirmação.</p>
   </section>
   <section class="surface"><div class="flex">${icon('Crown','mint')}<h3>Assinatura</h3></div>
   <div class="row"><div><b>${planNow().title}</b><small>${planId()?'Até '+dateString(wallet().expires)+' · sem renovação automática':'Sem cobrança recorrente'}</small></div></div>
</section></div>
   <div><section class="surface"><div class="flex">${icon('ReceiptText','mint')}<h3>Pedidos em reais</h3></div>
    ${session.signed?`<p>Pagamentos confirmados · ${reais(paid?.cents||0)}</p>${billRows||'<p>Nenhum pedido registrado.</p>'}`:'<p>Entre para ver suas compras e os comprovantes de pagamento.</p>'}
</section>
   <section class="surface"><div class="flex">${icon('Shield','mint')}<h3>Antes de pagar</h3></div><p>Confira o produto, o preço e a moeda. A Alvynera não pede número de cartão, código de segurança ou senha bancária no chat.</p>
</section></div></div>
   `
}
function adminTotals({sales,coins,flow}){
 const total=sales.reduce((n,s)=>n+s.cents,0);
 return `<section class="surface"><h3>Administração financeira</h3><p>Recebimentos brutos confirmados · sem dedução de tarifas, tributos ou estornos.</p>
  ${Object.entries({plan:'Assinaturas',buy:'Loja',quota:'Cota',support:'Apoios ao ALV Pulse'}).map(([id,title])=>{
   const row=sales.find(s=>s.category===id);
   return `<div class="row"><span>${title} · ${num(row?.volume||0)}</span><b>${reais(row?.cents||0)}</b></div>`
  }).join('')}
  <div class="row"><b>Total bruto</b><b>${reais(total)}</b></div>
  <div class="row"><span>Moedas creditadas</span>${coinTag(coins.incoming)}</div><div class="row"><span>Moedas debitadas</span>${coinTag(coins.outgoing)}</div></section>
   ${flow?card('Moedas nos últimos 30 dias',line('Emitidas',num(flow.issued))+line('Transferidas a vendedores',num(flow.transferred))+line('Retiradas de circulação',num(flow.spent-flow.transferred))+line('Variação líquida',num(flow.net)),'Coins'):''}`
}
async function leaveAccount(all){
 try{
  await api(all?'logout-all':'logout',{});
  refreshCount++;leaveDraft();session={signed:false};app.hidden=true;modal.close();await Vault.ready();
  forgetSession()
 }catch{toast('Não foi possível confirmar a saída. Tente de novo.',true)}
}
function recoverLocal(){
 if(!Vault.protected()){leaveDraft();exportChats();return}
 form('Confirmar exportação','<p>A cópia JSON ficará sem criptografia. Salve apenas em um lugar seguro.</p><label>Senha local<input type="password" name="pass" required autocomplete="off"></label>','Exportar',async d=>{
   try{await Vault.verify(d.get('pass'))}catch{return toast('Senha incorreta.',true)}
   leaveDraft();modal.close();exportChats();
 });
}
