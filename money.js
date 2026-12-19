'use strict';
let config={host:'',age:false,payments:false};
function accountPanel(){
 const enabled=!!config.host;
 return `<section class="surface providerPanel">
  <div class="flex">${icon('CircleUserRound','mint')}<h3>Entrar na Alvynera</h3></div>
  <p>Use sua conta para acessar a carteira, as compras e seus produtos.</p>
  <button class="primary provider" data-do="google" ${enabled?'':'disabled'}>${icon('Globe')}Entrar com Google${enabled?'':'<small>Em breve</small>'}</button>
  ${enabled?'<label class="rememberMe"><input type="checkbox" id="rememberMe"> Manter a sessão por até 30 dias neste aparelho</label>':'<p>O login aguarda configuração. Você pode explorar o site como visitante.</p>'}
  ${['Apple','Microsoft'].map(x=>`<button class="btn provider" disabled>${x}<small>Em breve</small></button>`).join('')}
  <small>A senha da conta é digitada no provedor. Nunca envie senhas pelo chat.</small></section>`
}
function securityPanel(){
 const active=Vault.protected();
 return `<section class="surface">
  <div class="flex">${icon('ShieldCheck','mint')}<h3>Segurança</h3></div>
  <div class="row"><span>Conversas e anexos<small>Proteção neste navegador</small></span><b>${active?'Criptografados':'Sem senha local'}</b></div>
  <div class="row"><span>Bloqueio automático</span><b>${active?state.lock+' min':'Desativado'}</b></div>
  ${actionBtn('privacyPanel',active?'Gerenciar proteção':'Proteger meus dados','LockKeyhole','','btn provider')}
  ${session.signed?`<div class="row"><span>Sessão atual<small>Expira em ${new Date(session.expires).toLocaleString('pt-BR')}</small></span></div>${actionBtn('logoutAll','Sair de todos os aparelhos','Unlink','','btn provider')}`:''}
  <p>A verificação em duas etapas é configurada no provedor de login.</p></section>`
}
function agePanel(){
 return `<section class="surface"><div class="flex">${icon('ScanText','mint')}<h3>Verificação de idade</h3></div>
   <p>Um serviço externo fará a verificação facial. A Alvynera receberá a faixa etária, sem guardar uma foto do seu rosto.</p>
   ${profile()?`<div class="row"><b>Faixa verificada</b><span>${t(ageBands[band()])}</span></div>`:
    `<button class="btn provider" data-do="ageStart" ${session.signed&&session.age?'':'disabled'}>${session.pendingAge?'Reiniciar verificação':'Verificar idade'} ${!config.age?'<small>Em breve</small>':''}</button>
    ${session.pendingAge?actionBtn('ageCheck','Conferir resultado','Check','','primary provider'):''}
    <small>${!config.age?'O serviço ainda não está conectado.':!session.signed?'Entre na sua conta para verificar a idade.':'Confirme a faixa etária para liberar os recursos permitidos.'}</small>`}
  <details><summary>Regras por idade</summary><p>Até 12 anos, supervisão familiar e sem personagens. Dos 13 aos 16, o responsável autoriza ações sensíveis. Aos 17, uso independente com proteção juvenil. Anúncios e pagamentos em reais exigem 18 anos.</p></details></section>`
}
function adBanner(){
 if(profile()&&band()!=='adult')return '';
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
    <div class="financeActions">${actionBtn('plans','Planos','Crown')+actionBtn('limits','Cota','Gauge')+actionBtn('market','Produtos','ShoppingBag')}</div>
   </section>
   <section class="surface"><div class="flex">${icon('Crown','mint')}<h3>Assinatura</h3></div>
   <div class="row"><div><b>${planNow().title}</b><small>${planId()?'Até '+dateString(wallet().expires)+' · sem renovação automática':'Sem cobrança recorrente'}</small></div>${actionBtn('plans','Ver planos','')}</div>
   ${actionBtn('wallet','Ganhar moedas','Coins','','btn provider')}</section></div>
   <div><section class="surface"><div class="flex">${icon('ReceiptText','mint')}<h3>Pedidos em reais</h3></div>
    ${session.signed?`<p>Pagamentos confirmados · ${reais(paid?.cents||0)}</p>${billRows||'<p>Nenhum pedido registrado.</p>'}`:'<p>Entre para ver suas compras e os comprovantes de pagamento.</p>'}
    ${actionBtn('wallet','Extrato de moedas','History','','btn provider')}</section>
   <section class="surface"><div class="flex">${icon('Shield','mint')}<h3>Antes de pagar</h3></div><p>Confira o produto, o preço e a moeda. A Alvynera não pede número de cartão, código de segurança ou senha bancária no chat.</p>
   ${actionBtn('account','Conta e segurança','ShieldCheck','','btn provider')}</section></div></div>
   ${session.admin&&session.overview?adminTotals(session.overview)+adminTools():''}`
}
function adminTotals({sales,coins}){
 const total=sales.reduce((n,s)=>n+s.cents,0);
 return `<section class="surface"><h3>Administração financeira</h3><p>Recebimentos brutos confirmados · sem dedução de tarifas, tributos ou estornos.</p>
  ${Object.entries({plan:'Assinaturas',buy:'Loja',quota:'Cota',support:'Apoios ao ALV Pulse'}).map(([id,title])=>{
   const row=sales.find(s=>s.category===id);
   return `<div class="row"><span>${title} · ${num(row?.volume||0)}</span><b>${reais(row?.cents||0)}</b></div>`
  }).join('')}
  <div class="row"><b>Total bruto</b><b>${reais(total)}</b></div>
  <div class="row"><span>Moedas creditadas</span>${coinTag(coins.incoming)}</div><div class="row"><span>Moedas debitadas</span>${coinTag(coins.outgoing)}</div></section>`
}
async function leaveAccount(all){
 try{
  await api(all?'logout-all':'logout',{});
  refreshCount++;session={signed:false};modal.close();leaveDraft();await Vault.ready();
  forgetSession()
 }catch{toast('Não foi possível confirmar a saída. Tente de novo.',true)}
}
async function startAgeCheck(){
 try{const result=await api('age',{action:'start'});if(new URL(result.url).protocol!=='https:')throw Error('Link indisponível.');location.assign(result.url)}
 catch(e){toast(e.message,true)}
}
function recoverLocal(){
 if(!Vault.protected()){leaveDraft();exportChats();return}
 form('Confirmar exportação','<p>A cópia JSON ficará sem criptografia. Salve apenas em um lugar seguro.</p><label>Senha local<input type="password" name="pass" required autocomplete="off"></label>','Exportar',async d=>{
   try{await Vault.verify(d.get('pass'))}catch{return toast('Senha incorreta.',true)}
   leaveDraft();modal.close();exportChats();
 });
}
