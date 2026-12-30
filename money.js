'use strict';
let config={host:'',age:false,payments:false};
// Passwords and codes stay on the isolated account page. All entry links
// resolve to that one page after checking for an existing session.
let openingLogin=false;
function accountPanel(){
 const pending=`<section class="signInCard">${logo}<p role="status">Verificando sua sessão…</p></section>`;
 if(shopTab==='login'&&!session.signed&&!openingLogin){
   if(resumeAtAccount(true))return pending;
   if(config.access&&onSite&&!accountError&&config.host===location.origin){
     const next=new URL('/auth/entrar',location.origin);
     let ref='';
     try{ref=localStorage.getItem('alvynera-invite')||''}catch{}
     if(/^[a-f0-9]{16}$/.test(ref))next.searchParams.set('ref',ref);
     if(['es','en'].includes(state.lang))next.searchParams.set('lang',state.lang);
     openingLogin=true;location.replace(next.href);
   }
 }
 if(openingLogin||checkingGoogle)return pending;
 return `<section class="signInCard">${logo}<h1>Entrar na Alvynera</h1>
  <p class="loginStatus" role="status">Não foi possível verificar sua sessão. Tente de novo.</p>
  <button class="btn" data-do="sync">Tentar de novo</button></section>`;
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
// Read-only until a server-confirmed, funded seat is returned by /api/me.
let walletTab='ad',ledgerFilter='all',walletOwner='';
const rewardLabels={ad:'Anúncios',mission:'Missões',survey:'Pesquisas'};
function adBanner(){
  const s=session.sponsorship;
  if(!s?.sixteen||s.paused||session.restriction||!s.ads)return '';
  const done=activeQuota().demoChat===1;
  return `<section class="alvAd" data-placement="wallet-opt-in">
   <div class="alvFilm" aria-hidden="true"><span></span><b>ALV</b></div>
   <div class="alvCopy"><small>Prévia interna</small><h3>Conheça o ALV Pulse</h3>
   <p>30 segundos opcionais. A simulação dá 1 ponto de chat, sem gerar moedas.</p>
   <p>Pular mantém sua cota.</p>
   ${done?'<strong class="mint">Ponto de teste recebido</strong>':actionBtn('internalAd','Ver prévia','Eye','','primary')}</div>
   </section>`;
}
function walletCampaigns(){
 const s=session.sponsorship;
 if(!session.signed||session.restriction||s?.paused)return '<p class="alvNotice">Recompensas indisponíveis no momento.</p>';
 if(!s?.sixteen)return `<div class="alvNotice">${icon('LockKeyhole')}<div>
  <b>Recompensas protegidas</b><p>${t(profile()?'Esta faixa etária não tem acesso às campanhas.':'A participação exige idade confirmada. Novas verificações estão indisponíveis.')}</p></div>${openAccount()}</div>`;
 if(!s.ads)return `<div class="alvNotice">${icon('ShieldCheck')}<div><b>Confirme seus contatos</b>
  <p>Para participar, confirme e-mail e telefone em Segurança.</p></div>${actionBtn('campaignSecurity','Segurança','ShieldCheck')}</div>`;
 const tabs=s.adult?Object.keys(rewardLabels):['ad'];
 if(!tabs.includes(walletTab))walletTab='ad';
 const ready=s.ready||[],rows=ready.filter(q=>q.kind===walletTab);
 const invitations=pendingInvites(s,walletTab);
 const ads=walletTab==='ad',mission=walletTab==='mission';
 const empty=ads?'Sem anúncios pagos disponíveis.':mission?'Nenhuma missão disponível.':'Nenhuma pesquisa disponível.';
 const intro=ads?'Anúncios são opcionais. Você verá a recompensa antes de escolher assistir.':
   'Disponível por convite, com vagas e prazo definidos pelo patrocinador.';
 return `<section class="alvCampaigns"> <div class="finLine"><span>${t('Recompensas')}</span>
  ${financeSelect('finRewardsFilter','Recompensas',walletTab,tabs.map(k=>{
    const n=ready.concat(s.invitations||[]).filter(x=>x.kind===k).length;
    return [k,t(rewardLabels[k])+(n?' · '+num(n):'')];
  }))}</div>
  <div class="alvPane" aria-live="polite">
  ${invitations}
  ${rows.length?rows.map(q=>`<div class="alvPayout"><div><small>Participação confirmada</small><b data-raw>${esc(q.title)}</b></div>
    ${coinTag(q.amount)}${actionBtn('receiveSponsor','Receber','',q.id,'primary')}</div>`).join(''):
    invitations?'':`<div class="alvEmpty"><b>${t(empty)}</b><p>${t(intro)}</p></div>`}
  ${ads?adBanner():`<div class="alvNotice">${icon('ShieldCheck')}<div><b>Participação a partir de 18 anos</b>
    <p>Exige autenticação em duas etapas, identidade e cartão verificados. Não envie documentos ou dados bancários pelo chat.</p>
    ${s.activities?'':'<p>Ative a autenticação em duas etapas em Segurança.</p>'}</div>${s.activities?'':actionBtn('campaignSecurity','Segurança','')}</div>`}
  ${walletEnrollment(s,walletTab)}
  </div></section>`;
}
// The legacy hashes open a panel here, never a second balance or a separate ledger.
let financePanel='',financeLimit=8;
function openFinance(panel=''){
 if(walletOwner!==session.vaultId){
   walletOwner=session.vaultId;walletTab='ad';ledgerFilter='all';financeLimit=8;
   currentDesk=null;
 }
 if(panel==='campaigns'&&currentDesk){
   currentDesk.data=null;currentDesk.loading=0;currentDesk.error='';
 }
 if(panel==='wallet'){
   const next=session.sponsorship?.ready?.[0]||session.sponsorship?.invitations?.[0];
   if(next&&Object.hasOwn(rewardLabels,next.kind))walletTab=next.kind;
 }
 financePanel=panel;
}
function financeAction(key){
 if(!['wallet','plans','campaigns','more'].includes(key)||shopTab!=='finance')return;
 if(key==='more')financeLimit+=20;
 else openFinance(financePanel===key?'':key);
 const y=$('#market').scrollTop;
 shopView();$('#market').scrollTop=y;
 if(key!=='more')$(`[data-do="finPanel"][data-v="${key}"]`)?.focus({preventScroll:true});
}
const financeSelect=(id,label,current,list)=>`<label class="finSelect"><select id="${id}" aria-label="${esc(t(label))}">${list.map(([value,title])=>`<option value="${value}" ${current===value?'selected':''}>${esc(t(title))}</option>`).join('')}</select>${icon('ChevronDown')}</label>`;
function financeLedger(){
 const bankRows=(session.receipts||[]).map(x=>({...x,at:x.confirmed||x.started,cash:true}));
 const rows=(wallet().ledger||[]).filter(r=>r.amount!==0).concat(bankRows)
   .filter(r=>ledgerFilter==='all'||(r.cash?ledgerFilter==='cash':ledgerFilter==='in'?r.amount>0:ledgerFilter==='out'&&r.amount<0))
   .sort((a,b)=>b.at-a.at);
 const format=new Intl.DateTimeFormat(state.lang,{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});
 const entry=r=>{
   const cash=r.cash,positive=r.amount>0;
   const status=cash?({refunded:'Reembolsado',paid:'Confirmado',expired:'Expirado'}[r.state]||(Date.now()-r.started>1860000?'A conferir':'Em aberto')):'';
   const action=!cash?'':r.state==='paid'?toolsBtn('ticket','Solicitar reembolso','','refund:'+r.id):
    r.state==='open'?actionBtn('verify','Conferir','',r.id,'link'):'';
   const title=esc((cash||r.ref?.startsWith('sponsor:'))?r.title:t(r.title));
   const body=`<span class="finGlyph ${positive?'incoming':''}">${icon(cash?'ReceiptText':positive?'Gift':'Coins')}</span>
    <span><strong data-raw>${title}</strong><small>${format.format(r.at)}${cash?' · '+t(status):''}</small></span>
    <span class="finSum ${positive?'mint':''}"><span>${cash?reais(r.cents)+(action?icon('ChevronDown'):''):(positive?'+':'−')+num(Math.abs(r.amount))+' '+icon('Coins')}</span></span>`;
   return action?`<li><details class="finOrder"><summary class="finEntry">${body}</summary>
    <div class="finOrderTools">${action}</div></details></li>`:`<li class="finEntry">${body}</li>`;
 };
 return `<section class="finHistory"><div class="finLine"><h2>Extrato</h2>
  ${financeSelect('finFilter','Filtrar extrato',ledgerFilter,[['all','Tudo'],['in','Entradas'],['out','Saídas'],['cash','Pagamentos em reais']])}</div>
  <div aria-live="polite">${ledgerFilter==='cash'&&bankRows.length?`<p>${t('Pagamentos confirmados')} · ${reais(session.summary?.cents||0)}</p>`:''}
  ${rows.length?`<ul>${rows.slice(0,financeLimit).map(entry).join('')}</ul>`:'<p class="finEmpty">'+t('Nenhuma movimentação.')+'</p>'}
  ${rows.length>financeLimit?actionBtn('finPanel','Mostrar mais','','more','link'):''}</div>
  ${rows.length?'<small class="finZone">'+t('Horário de Brasília')+'</small>':''}</section>`;
}
function rewardContent(){
 return `<div class="alvWallet finRewards">
   ${!usable()?`<div class="alvNotice"><span>${gateMessage()}</span>${openAccount()}</div>`:''}
   ${walletCampaigns()}
   ${session.sponsorship?.enrolled&&(!session.sponsorship.ads||session.sponsorship.paused)&&!session.restriction?actionBtn('campaignOptOut','Parar todos os novos convites','','','btn'):''}
   ${usable()?`<div class="finExtras">${actionBtn('promo','Usar cupom','Ticket','','link')}${independence()?actionBtn('invites','Indicar amigos','Gift','','link'):''}</div>`:''}
  </div>`;
}
function financePage(){
 if(!session.signed)return accountPanel();
 if(walletOwner!==session.vaultId)openFinance();
 const panel=financePanel,plan=planNow(),s=session.sponsorship;
 const pending=(s?.invitations?.length||0)+(s?.ready?.length||0);
 const launch=(key,ic,label,body='',count=0)=>`<button class="finLaunch" type="button" data-do="finPanel" data-v="${key}" aria-expanded="${panel===key}" aria-controls="finBody">
  ${icon(ic)}<span>${esc(t(label))}${body}</span>${count?`<b>${count}</b>`:''}${icon('ChevronDown')}</button>`;
 return `<div class="finHome">
 <div class="finLine finHeading"><h1>Financeiro</h1>${btn('sync','RotateCcw','Atualizar')}</div>
 <div class="finBalance"><div><span>${t('Saldo em moedas')}</span><div>${coinTag(wallet().balance)}</div>
 <p>Use suas moedas apenas na Alvynera. Não é possível sacar ou trocar por dinheiro.</p></div>
 <div class="finPlan">${launch('plans','Crown','Plano',' · '+esc(t(plan.title)))}
 ${planId()?`<small>${t('Até')} ${dateString(wallet().expires)}</small>`:''}</div></div>
 <div class="finLaunches">${launch('wallet','Gift','Recompensas','',pending)}
 ${band()==='adult'||session.founder||panel==='campaigns'?launch('campaigns','Layers','Campanhas'):''}</div>
 <div id="finBody" ${!panel?'hidden':''}>${panel==='plans'?planPage():panel==='wallet'?rewardContent():panel==='campaigns'?campaignsPage():''}</div>
 ${financeLedger()}</div>`;
}
function bindFinance(){
 const r=$('#finRewardsFilter');
 if(r)r.onchange=()=>walletChoice('walletTab',r.value);
 const f=$('#finFilter');
 if(f)f.onchange=()=>walletChoice('filterLedger',f.value);
 if(financePanel==='campaigns')bindCampaignDesk();
}
function walletChoice(action,key){
 if(action==='walletTab'&&Object.hasOwn(rewardLabels,key))walletTab=key;
 else if(action==='filterLedger'&&['all','in','out','cash'].includes(key)){ledgerFilter=key;financeLimit=8}
 else return;
 const root=$('#market'),top=root.scrollTop;
 shopView();root.scrollTop=top;
 $(action==='filterLedger'?'#finFilter':'#finRewardsFilter')?.focus({preventScroll:true});
}
async function receiveSponsor(id){
 if(shopBusy||!session.signed||!session.sponsorship?.ready?.some(r=>r.id===id))return;
 const account=session.vaultId;
 shopBusy=true;
 try{
   const res=await api('event',{type:'sponsor',id});
   if(res.ok&&session.vaultId===account)toast('Crédito confirmado. Confira o extrato.');
 }catch(err){if(account===session.vaultId)toast(err.message,true)}
 finally{
   shopBusy=false;
   if(session.signed&&session.vaultId===account)await refreshStore();
 }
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

Object.assign(translations,{
 "Plano": [
  "Plan",
  "Plan"
 ],
 "Saldo em moedas": [
  "Coin balance",
  "Saldo en monedas"
 ],
 "Pagamentos em reais": [
  "Payments in BRL",
  "Pagos en reales"
 ],
 "Pagamentos confirmados": [
  "Confirmed payments",
  "Pagos confirmados"
 ],
 "Recompensas": [
  "Rewards",
  "Recompensas"
 ],
 "Mostrar mais": [
  "Show more",
  "Mostrar más"
 ],
 "A verba cobre as vagas solicitadas.": [
  "Your budget covers these places.",
  "El presupuesto cubre estas plazas."
 ],
 "Limite pelo orçamento": [
  "Budget limit",
  "Límite por presupuesto"
 ],
 "Verba insuficiente para": [
  "Insufficient budget for",
  "Presupuesto insuficiente para"
 ],
 "Com essa verba cabem até": [
  "Your budget covers up to",
  "Con este presupuesto caben hasta"
 ],
 "pessoas": [
  "people",
  "personas"
 ],
 "Para manter a quantidade, faltam": [
  "To keep this number, add",
  "Para mantener la cantidad, faltan"
 ],
 "O total necessário supera o limite da campanha.": [
  "The amount needed exceeds the campaign limit.",
  "El importe necesario supera el límite de la campaña."
 ],
 "Reduzir para": [
  "Reduce to",
  "Reducir a"
 ],
 "Ajustar para": [
  "Change budget to",
  "Ajustar a"
 ],
 "Salvar não cobra nem publica.": [
  "Saving does not charge or publish.",
  "Guardar no genera cobros ni publica la campaña."
 ],
 "Cobranças desativadas.": [
  "Billing is disabled.",
  "Cobros desactivados."
 ],
 "Nova campanha": [
  "New campaign",
  "Nueva campaña"
 ]
});
