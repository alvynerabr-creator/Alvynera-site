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
 return `<section class="alvCampaigns"><div class="alvTabs" role="group" aria-label="${t('Campanhas')}">
  ${tabs.map(k=>{const n=ready.concat(s.invitations||[]).filter(x=>x.kind===k).length;return `<button data-do="walletTab" data-v="${k}" aria-pressed="${walletTab===k}">${t(rewardLabels[k])}${n?' <b>'+n+'</b>':''}</button>`}).join('')}
  </div>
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
function walletLedger(){
 const rows=wallet().ledger||[];
 const list=rows.filter(r=>ledgerFilter==='all'||(ledgerFilter==='in'?r.amount>0:r.amount<0));
 const fmtDate=new Intl.DateTimeFormat(state.lang,{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});
 return `<div class="alvHistory"><div class="alvHead"><h2>Extrato</h2>
  <div role="group" aria-label="${t('Filtrar extrato')}">${[['all','Tudo'],['in','Entradas'],['out','Saídas']].map(([k,l])=>`<button data-do="filterLedger" data-v="${k}" aria-pressed="${ledgerFilter===k}">${t(l)}</button>`).join('')}</div></div>
  <p>Até 100 movimentações recentes, no horário de Brasília.</p>
  <div class="ledger" aria-live="polite">${list.map(tx=>`<div class="row"><div class="fit"><b class="block fit" data-raw>${esc(tx.ref?.startsWith('sponsor:')?tx.title:t(tx.title))}</b><small>${fmtDate.format(tx.at)}</small></div><b class="${tx.amount>0?'mint':'muted'}">${tx.amount>0?'+':''}${num(tx.amount)}</b></div>`).join('')}
   ${list.length?'':'<div class="row">Nenhuma movimentação.</div>'}</div></div>`;
}
function walletPage(){
 const w=wallet();
 if(walletOwner!==session.vaultId){walletOwner=session.vaultId;walletTab='ad';ledgerFilter='all'}
 return `<div class="alvWallet"><div class="marketTitle"><h1>Moedas</h1>${actionBtn('sync','Atualizar','RotateCcw')}</div>
   <div class="alvBalance"><div><span>Saldo disponível</span><div>${coinTag(w.balance)}</div>
   <p>100 moedas equivalem a R$ 1,00 na loja. Sem saque.</p></div>
   <div><b>${reais(w.balance)}</b><small>Equivalência na loja</small></div></div>
   ${!usable()?`<div class="alvNotice"><span>${gateMessage()}</span>${openAccount()}</div>`:''}
   ${walletCampaigns()}
   ${session.sponsorship?.enrolled&&(!session.sponsorship.ads||session.sponsorship.paused)&&!session.restriction?actionBtn('campaignOptOut','Parar todos os novos convites','','','btn'):''}
   ${session.sponsorship?.sixteen?`<details class="alvRules"><summary>Como as moedas são calculadas?</summary>
    <p>Em campanhas diretas, 40% do valor por participação vira moedas e 60% fica com a Alvynera.</p>
    <p>Por exemplo, se o patrocinador pagar R$ 1,00 pela sua participação, você recebe 40 moedas. O valor varia por campanha.</p>
    <p>Visitas, sequências e ações no chat não geram moedas.</p></details>`:''}
   ${walletLedger()}
   <div class="cpActions">${actionBtn('campaigns','Planejar campanha','Layers')}</div>
   ${usable()?`<div class="alvFoot">${actionBtn('promo','Usar cupom','Ticket')}${independence()?actionBtn('invites','Indicar amigos','Gift'):''}</div>`:''}
  </div>`;
}
function walletChoice(action,key){
 if(action==='walletTab'&&Object.hasOwn(rewardLabels,key))walletTab=key;
 else if(action==='filterLedger'&&['all','in','out'].includes(key))ledgerFilter=key;
 else return;
 const root=$('#market'),top=root.scrollTop;
 shopView();root.scrollTop=top;
 $(`[data-do="${action}"][data-v="${key}"]`)?.focus({preventScroll:true});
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
