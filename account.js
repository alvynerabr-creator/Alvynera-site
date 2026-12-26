'use strict';
let pulse={total:0,ranking:[]},pulseError=false,adTimer;
const profile=()=>session.profile;
const band=()=>profile()?.band;
const independence=()=>['adult','seventeen'].includes(band());
const supervised=()=>session.signed&&(!profile()||(!independence()&&!profile().guardian));
const usable=()=>session.signed&&profile()&&!supervised()&&band()!=='child';
const hasChar=()=>session.signed&&!session.restriction&&profile()?.characters&&state.characters!==false;
const groupPrice=(label,coins,body)=>`<div class="row"><div><b>${label}</b><small>${body}</small></div>${priceBlock({price:coins})}</div>`;
const actionBtn=(a,l,i,v='',css='btn')=>`<button type="button" class="${css}" data-do="${a}" data-v="${esc(v)}">${i?icon(i):''}${esc(t(l))}</button>`;
const openAccount=()=>actionBtn('account',session.signed?'Minha conta':'Entrar','UserRound','','btn');
const gateMessage=()=>!session.signed?'Entre em uma conta para comprar ou resgatar moedas.':!profile()?'Esta função exige idade confirmada. Novas verificações estão indisponíveis.':band()==='child'?'Compras e vendas ficam desativadas para esta faixa etária.':'Vincule uma conta responsável para continuar.';
function gate(){
  if(isGuest()){enterShop('login');return false}
  if(session.restriction){toast('Conta suspensa. Consulte Minha conta para recorrer.',true);return false}
  if(usable())return true;
  show('Minha conta',`<div class="content"><p>${gateMessage()}</p><div class="foot">${actionBtn('account',session.signed?'Idade e família':'Ver opções de login','UserRound','','primary')}</div></div>`);
  return false;
}
function profilePage(){
  const stats=profileStats();
  const titles=titleList.filter(item=>earnedHonor(item,stats));
  const frames=frameCatalog.filter(item=>hasFrame(wallet(),item));
  const choices=(action,items,active)=>items.map(item=>`<button type="button" class="btn" data-do="${action}" data-v="${esc(item.key)}" aria-pressed="${item===active}">
    ${item===active?icon('Check'):''}${action==='setHonor'?honorLabel(item):esc(t(item.name))}</button>`).join('');
  return `<div class="profilePage">
    <div class="marketTitle"><h1>Perfil</h1>${actionBtn('settings','Editar perfil','Pencil')}</div>
    <section class="memberIntro">${avatar()}<div class="fit">
      <b class="block fit" data-raw>${esc(user())}</b>
      ${honorLabel(selectedHonor())}${badgeStrip()}</div>
    </section>
    ${session.details?.bio?`<p class="userBio" data-raw>${esc(session.details.bio)}</p>`:''}
    ${card('Títulos',`<div class="toolActions">${choices('setHonor',titles,selectedHonor())}
      ${selectedHonor()?actionBtn('setHonor','Remover título','X'):''}</div>`,'Stars')}
    ${frames.length?card('Minhas molduras',`<div class="toolActions">${choices('equipFrame',frames,activeFrame())}
      ${activeFrame()?actionBtn('equipFrame','Remover moldura','X'):''}</div>`,'CircleUserRound'):''}
    ${actionBtn('hub','Privacidade','EyeOff','visibility','btn provider')}
  </div>`;
}
function identityPage(){
  if(isGuest())return accountPanel();
  const me=profile();
  return `<div class="marketTitle"><h2>Minha conta</h2>${actionBtn('logout','Sair','Unlink')}</div>
    ${session.access?.method==='legacy'?'<div class="notice">Finalize seu cadastro para ativar a senha. <a class="link" href="/auth/entrar">Entrar novamente</a></div>':''}
    <div class="memberIntro">${avatar()}<div class="fit"><b class="block fit" data-raw>${esc(user())}</b>${session.staff?.job?`<small class="mint" data-raw>${esc(session.staff.job)} · ${session.staff.role}</small>`:''}</div><div class="spacer"></div>${actionBtn('profile','Perfil','UserRound')}</div>
    <div class="accountGrid">
      <div>${!me?'':
      `<div class="surface"><div class="flex">${icon('ShieldCheck','mint')}<b>Conta conectada · ${t(ageLabel[me.ageClass]||ageBands[me.band])}</b></div>
       <p>${({child:'Chat supervisionado. Sem personagens, anúncios, compras ou vendas.',teen:'Proteção reforçada. Personagens e publicação dependem de autorização. Cada compra precisa de aprovação.',seventeen:'Uso independente e personagens com proteção juvenil. Compras com moedas precisam de autorização familiar.',adult:'Uso independente. Controle as permissões da família e as preferências dos personagens.'})[band()]}</p>
       ${me.characters?`<div class="row"><span>Mostrar personagens</span>${actionBtn('toggleCharacters',state.characters===false?'Ativar':'Ocultar','')}</div>`:''}
       </div>`}
       ${session.staff?.job?actionBtn('admin',staffPanelName(),session.founder?'Crown':session.staff.role==='DEV'?'CodeXml':'ShieldCheck','','btn provider staffEntry'):`<details class="staffJoin"><summary>Convite para a equipe</summary><p>Gere um código apenas se o fundador solicitou a inclusão da sua conta.</p>${actionBtn('teamCode','Gerar código','')}</details>`}
       ${agePanel()}</div>
      <div>${me?familyPanel(me):''}${casePanel()}</div>
    </div>`;
}
function familyPanel(me){
  const adult=band()==='adult';
  const children=(me.kids||[]).map(k=>`<div class="familyCard"><b>${t(ageLabel[k.ageClass]||ageBands[k.band])} · ${esc(k.code.slice(-6))}</b>
    ${k.waiting?`<p>Confirme o vínculo apenas se reconhecer a conta.</p><div class="foot">${actionBtn('pairNo','Recusar','',k.code)}${actionBtn('pairYes','Aceitar','',k.code,'primary')}</div>`:k.band==='teen'?`<div class="row">Personagens ${actionBtn('childAccess',k.allow_char?'Bloquear':'Permitir','',k.code+':char:'+Number(!k.allow_char))}</div>
    <div class="row">Publicação ${actionBtn('childAccess',k.allow_publish?'Bloquear':'Permitir','',k.code+':publish:'+Number(!k.allow_publish))}</div>`:'<small>Supervisão ativa</small>'}</div>`).join('');
  return `<div class="surface"><h3>Família</h3>
    ${adult?`<p>Compartilhe o código apenas com quem está sob sua responsabilidade. Vale por 15 minutos e pode ser usado uma vez.</p>${me.invite?`<code class="invite">${esc(me.invite)}</code>`:''}
    ${actionBtn('makeCode','Gerar código de família','ShieldCheck','','btn provider')}${children}`:
    `<p>${me.guardian?'Conta responsável vinculada.':me.requested?'Aguardando confirmação do responsável.':'Peça ao responsável que gere o código em Minha conta → Família.'}</p>
    <small>Identificação do perfil · ${esc(me.code.slice(-6))}</small>
    ${me.guardian?'':actionBtn('pair','Vincular responsável','ShieldCheck','','btn provider')}`}
    ${me.requests.map(r=>`<div class="familyCard"><b data-raw>${esc(r.title)}</b> ${coinTag(r.cost)}
    ${r.state==='approved'?'<p>Aprovado. Volte ao item para confirmar.</p>':adult?`<div class="foot">${actionBtn('deny','Recusar','',r.id)}${actionBtn('allow','Autorizar uma vez','',r.id,'primary')}</div>`:'<p>Aguardando aprovação.</p>'}</div>`).join('')}
    ${actionBtn('sync','Atualizar','RotateCcw','','link')}
    </div>`;
}
function referralPanel(){
  const code=profile().code;
  return `<div class="surface"><h3>Indicar amigos</h3><p>Convide uma nova conta independente. Cada um recebe 25 moedas após a nova conta resgatar a visita em cinco dias diferentes. Até três indicações premiadas a cada 30 dias.</p>
  <code class="invite">${esc(code)}</code>${actionBtn('copyInvite','Copiar link de convite','Copy','','btn provider')}
  ${!profile().referred?actionBtn('useInvite','Usar convite nos primeiros 7 dias','Ticket','','btn provider'):'<p>Convite registrado.</p>'}</div>`;
}
function connectorPanel(){
  show('Conectores',`<div class="content"><p>As integrações externas ainda estão em preparação.</p>


    ${['Google Drive','GitHub','OneDrive','Dropbox'].map(k=>`<div class="row"><span>${k}</span><small>Em breve</small></div>`).join('')}</div>`)
}


function costPreview(){return estimate()}
function meter(){
  const el=$('#usageMeter');if(!el||!state.store)return;
  const visible=!!(msg.value.trim()||files.length);
  el.hidden=!visible;if(!visible)return;
  const amount=costPreview();
  el.classList.toggle('over',amount>remaining());
  el.textContent=amount>remaining()?t('O pedido ultrapassa sua cota. Encurte o texto ou inicie uma nova conversa.'):
    t('Estimativa')+' · '+num(amount)+' '+t(amount===1?'ponto':'pontos')+' · '+t('Offline, sem desconto');
}
// Only the chat simulator includes demo credit. Store credit and the actual quota are separate.
const activeQuota=()=>{
 if(isGuest())return {limit:guestQuota,used:0,left:guestQuota,extra:0,reset:false};
 const q=session.wallet?.quota||{limit:guestQuota,used:0,left:guestQuota,extra:0,reset:false};
 if(q.blocked)return {...q,left:0};
 const bonus=q.demoChat===1?1:0;
 return {...q,extra:q.extra+bonus,left:q.left+bonus};
};
function accessPanel(q){
 if(q.access==='unverified')return card('Confirme este navegador','<p>Entre de novo pelo Google para confirmar a sessão neste navegador.</p>','ShieldCheck');
 if(q.access==='shared'){
   const pending=session.cases?.some(r=>r.kind==='device'&&['open','processing'].includes(r.status));
   return card('Cota grátis vinculada',`<p>Outra conta já usa a cota grátis neste navegador. Seu saldo e suas conversas continuam separados. Uma assinatura ativa tem cota própria.</p>
    <p>Se o vínculo estiver errado, peça uma revisão. A resposta aparece em Configurações, na seção Minha conta.</p>
    <div class="toolActions">${pending?toolsBtn('account','Ver solicitação','ClipboardList'):toolsBtn('ticket','Pedir revisão','ShieldCheck','device:browser')}</div>`,'ShieldCheck');
 }
 if(q.access!=='plan'&&q.access!=='free')return '';
 return `<div class="notice">${icon('ShieldCheck')}<div>
   <b>${t(q.access==='plan'?'Cota da assinatura':'Cota grátis deste navegador')}</b>
   <p>${t(q.access==='plan'?'Sua assinatura tem cota própria enquanto estiver ativa.':'Uma conta grátis por navegador. A mesma conta mantém a cota ao trocar de aparelho.')}</p>
   ${q.sharedUsed?'<small>'+num(q.sharedUsed)+' '+t('pontos já usados hoje neste navegador antes da troca de conta.')+'</small>':''}
 </div></div>`;
}
// Only successful foreground interactions. No message, title, attachment or prompt leaves the browser.
let activityRequest=null,activityDelay={};
async function trackQuotaActivity(action){
 const q=session.wallet?.quota,p=q?.progress,vaultId=session.vaultId;
 if(!session.signed||!vaultId||!p||q.blocked||session.restriction||document.hidden||
    p.days>=p.goal||(p.today==='counted'&&p.day===dayKey())||activityRequest===vaultId)return;
 const started=Date.now();
 if(activityDelay.id===vaultId&&activityDelay.day===dayKey(started)&&started<activityDelay.until)return;
 activityRequest=vaultId;
 try{
   const {quota}=await api('quota-activity',{action,vaultId});
   if(!session.signed||session.vaultId!==vaultId||session.wallet?.quota!==q)return;
   activityDelay={id:vaultId,day:quota.progress?.day,until:started+(quota.progress?.waitMs||0)};
   session.wallet.quota=quota;
   applyPlan();side();updateSend();
   if(shopTab==='limits')shopView();
   if(quota.progress?.days>p.days)toast(t('Dia ativo registrado')+' · '+quota.progress.base+' '+t('pontos por dia'));
 }catch{
   if(session.vaultId===vaultId)toast('Não foi possível registrar a atividade. Tente novamente.',true);
 }finally{if(activityRequest===vaultId)activityRequest=null}
}
function progressPanel(p){
 if(!p)return '';
 const full=p.days>=p.goal;
 const status=p.day===dayKey()?p.today:'idle';
 return `<section class="surface quotaPath">
   <div class="flex">${icon(full?'Check':'Gauge','mint')}<h3>${t(full?'Cota grátis completa':'Desbloqueie mais pontos')}</h3></div>
   <div class="row"><span>${p.days} / ${p.goal} ${t('dias ativos')}</span><b>${p.base} / ${p.max} ${t('pontos por dia')}</b></div>
   <progress class="missionMeter" aria-label="${t('dias ativos')}" value="${p.days}" max="${p.goal}"></progress>
   ${full?'':`<p><b class="mint">${t(status==='counted'?'Hoje já contou':status==='started'?'Primeira ação registrada':'Dia ainda não registrado')}</b> · ${t('Próximo limite')} ${p.next}</p>
     <p>Envie mensagens, salve prompts ou aplique contexto. Faça duas ações com pelo menos um minuto de intervalo no mesmo dia. Os dias não precisam ser seguidos.</p>
     <small>O cálculo usa o tipo e a hora da ação, inclusive no chat temporário. O conteúdo fica no aparelho.</small>
     <h4>${t('Reduza a meta em até 20 dias')}</h4>
     ${contactRows(p)}
     <div class="row"><span>Descrição do perfil · −5 dias</span>${p.bio?icon('Check','mint'):actionBtn('settings','Editar perfil','Pencil')}</div>
     <div class="row"><span>Verificação em duas etapas · −5 dias</span>${p.security?icon('Check','mint'):actionBtn('security','Segurança','ShieldCheck')}</div>
     <small>A descrição pode ser privada. Para a segunda etapa, use o aplicativo autenticador ou o código por e-mail.</small>`}
 </section>`;
}
function limitPage(){
  const q=activeQuota();
  if(q.blocked)return `<div class="marketTitle"><h1>Cota de uso</h1></div>${accessPanel(q)}`;
  return `<div class="marketTitle"><div><h1>Cota de uso</h1><p>Pontos por dia · renovação à meia-noite de Brasília</p></div></div>
    <div class="balance"><div><span>Disponíveis hoje</span><h2>${num(q.left)} / ${num(q.limit+q.extra)} ${t('pontos')}</h2></div><span>${num(q.extra)} ${t('pontos extras')}</span></div>
    <div class="notice">${icon('Info')}<span>A IA está offline. A estimativa não desconta pontos. Com a cota cheia, a redefinição fica bloqueada.</span></div>
    ${progressPanel(q.progress)}
    ${accessPanel(q)}
    ${adBanner()}
    ${usable()&&!session.restriction?`<div class="plansGrid extras">${Object.entries(quotaGoods).map(([k,p])=>{
      const unavailable=k==='reset'&&(!q.used||q.reset)||k==='raise'&&q.limit>=(q.progress?.base??planNow().limit)+250;
      return `<article class="planBox"><div class="flex">${icon(p.icon)}<h3>${p.name}</h3></div>
      <p>${p.info}</p><div class="spacer"></div>${k==='reset'&&unavailable?'<small>Preço de referência para 60 pontos</small>':''}
      ${priceBlock({price:k==='reset'&&!unavailable?resetCost(q):p.price})}
      ${unavailable?`<button class="btn" disabled>${k==='reset'?(q.reset?'Já redefinida':'Cota cheia'):'Limite atingido'}</button>`:actionBtn('quotaBuy','Escolher pagamento','ShoppingBag',k,'primary')}</article>`
    }).join('')}</div>`:''}
    <div class="surface explain"><h3>Como calculamos</h3>
    <p>Uma pergunta curta no Pulse pode custar 1 ponto. O cálculo soma o texto, o contexto, as últimas oito mensagens e o tamanho dos anexos. A cada 1.400 bytes de texto, conte mais um bloco. O modelo e o raciocínio multiplicam a estimativa.</p>
    <div class="row"><span>ALV Pulse 0.0 ×1</span></div><div class="row"><span>Automático e Faísca ×1 · Raio ×1,5 · Aurora ×2 · Eclipse ×3</span></div>
    <small>Com 7.000 bytes de texto, sem anexos ou histórico, o Pulse usa 5 pontos com Faísca e 15 com Eclipse.</small></div>`;
}
function pulsePage(){
  const pct=Math.min(100,100*pulse.total/pulseGoal);
  return `<div class="marketTitle"><div><h1>ALV Pulse <em>0.0</em></h1><p>Primeira meta para pesquisar e testar um modelo próprio da Alvynera.</p></div></div>
   <div class="surface progressPulse"><div class="row"><b>${reais(pulse.total)} de ${reais(pulseGoal)}</b><b class="mint">${pct.toLocaleString('pt-BR',{maximumFractionDigits:2})}%</b></div>
    <progress value="${Math.min(pulse.total,pulseGoal)}" max="${pulseGoal}"></progress>
    <small>Somente apoios confirmados em reais entram na meta e no ranking. As moedas ficam de fora.</small>
    ${session.signed?`<div class="foot">${supportChoices.map(v=>actionBtn('contribute',reais(v),'Heart',v)).join('')}</div>`:''}
    ${session.signed&&!session.payments?'<small>Pagamentos em reais ainda indisponíveis.</small>':''}
   </div>
   ${pulseTable()}`;
}
function payChoice({sku,title,cost,only=false,creator=false,credit=0,cashOnly=false}){
 if(session.signed&&sku.startsWith('plan:')&&(!session.access?.primary||!(session.access.until>Date.now()))){
   show('Proteção da assinatura',`<div class="content"><p>${session.access?.primary?'Confirme sua senha e volte aos planos.':'Use o navegador principal ou transfira a autorização em Segurança.'}</p><a href="/auth/protecao?plan=1" class="btn provider">Ver segurança</a></div>`);return
 }
  if(!gate())return;
  const help=profile().requests.find(r=>r.sku===sku&&r.cost===cost),support=sku.startsWith('support:');
  const need=band()!=='adult'&&cost>0;
  if(need&&!profile().guardian){enterShop('account');return toast('Vincule um responsável antes de comprar.',true)}
  const enough=wallet().balance>=cost,ask=need&&help?.state!=='approved';
  const cash=session.payments&&band()==='adult'&&!creator;
  const brlReason=creator?'Repasses para criadores ainda não estão conectados.':band()!=='adult'?'Pagamento real restrito a adultos.':'Aguardando conexão do provedor de pagamentos.';
  show('Forma de pagamento',`<div class="content">
    <h3 data-raw>${esc(title)}</h3>
    ${credit?`<div class="row"><span>Crédito pelo tempo restante</span>${coinTag(credit)}</div>`:''}
    ${sku.startsWith('plan:')?'<small>Válido por 30 dias. Sem renovação automática.</small>':''}
    ${!only&&cost?`<div class="payChoice"><div><b>Dinheiro · ${reais(cost)}</b><small>${cash?'Pagamento único em página segura.':brlReason}</small></div>
      <button class="btn" id="payCash" ${cash?'':'disabled'}>${cash?'Pagar em reais':'Indisponível'}</button></div>`:''}
    ${support?veil().hide_rank?'<small>Seu apoio ficará fora do ranking.</small>':'<label>Apelido público opcional<input id="publicAlias" maxlength="24" placeholder="Deixe vazio para apoiar anonimamente"></label>':cashOnly?'':
    `<div class="payChoice"><div><b>${cost?coinTag(cost):t('Grátis')}</b><small>Saldo · ${num(wallet().balance)} ${t('moedas')}</small>
      ${!enough?`<small>Faltam ${num(cost-wallet().balance)} moedas.</small>`:ask?'<small>Autorização familiar necessária para esta compra.</small>':'<small>Sem cobrança em reais.</small>'}</div>
      ${!enough?actionBtn('wallet','Ganhar moedas','Coins'):`<button class="primary" id="payCoins" ${ask&&help?'disabled':''}>${ask?(help?'Aguardando':'Pedir autorização'):(cost?'Usar moedas':'Obter')}</button>`}</div>`}
      </div>`);
  if($('#payCash'))$('#payCash').onclick=()=>confirmPayment('cash');
  if($('#payCoins'))$('#payCoins').onclick=()=>confirmPayment(ask?'request':'coins');
  function confirmPayment(mode){
    const alias=$('#publicAlias')?.value.trim()||'';
    const cashMode=mode==='cash',req=mode==='request';
    form(req?'Pedir autorização':'Confirmar compra',`<div class="row"><b data-raw>${esc(title)}</b>${cashMode?reais(cost):coinTag(cost)}</div>
       <p>${req?'Seu responsável poderá aprovar uma vez dentro de 24 horas. Nenhuma moeda será descontada agora.':cashMode?'Você vai para o checkout em reais. A compra só será liberada após confirmação.':'Somente o saldo de moedas será usado.'}</p>
       ${alias?`<p>Apelido no ranking · <span data-raw>${esc(alias)}</span></p>`:''}`,req?'Solicitar':'Confirmar',async()=>{
      try{
        const result=await api(req?'request':cashMode?'order':'event',{sku,cost,public:!!alias,alias});
        if(cashMode){if(result.url?.startsWith('https://checkout.stripe.com/'))location.assign(result.url);return}
        modal.close();
        await refreshStore();render();toast(req?'Pedido enviado ao responsável.':'Compra confirmada.');
        if(!req&&sku.startsWith('buy:')){
          const frame=findFrame(sku.slice(4));
          if(frame)showFrame(frame);else detailsOf(product(sku.slice(4)));
        }
      }catch(err){toast(err.message,true)}
    });
  }
}
function adPanel(){
  if(!session.signed||band()!=='adult'){
    show('Anúncio recompensado',`<div class="content"><h3>30 segundos · 1 ponto de teste</h3><p>Nenhum anúncio pago disponível. A campanha de teste exige conta com 18 anos ou mais e idade verificada.</p>
    <p>${!session.signed?'Entre para participar. O saldo do visitante permanece em zero.':!profile()?'Esta função exige idade confirmada. Novas verificações estão indisponíveis.':'Esta campanha não está disponível para sua faixa etária.'}</p>
    <div class="foot">${openAccount()}</div></div>`);return;
  }
  const done=activeQuota().demoChat===1;
  show('Anúncio recompensado',`<div class="content">
   <div class="houseAd">${logo}<h2>Conheça o ALV Pulse</h2><p id="adLine">Campanha interna da Alvynera · 30 segundos</p></div>
   <progress id="adTime" value="0" max="30"></progress><small>Simulação sem receita. Você recebe 1 ponto de teste só para o chat até a renovação diária. A contagem pausa ao sair da aba.</small>
   <div class="foot">${actionBtn("close","Pular")}<button id="adPlay" class="primary" ${done?'disabled':''}>${done?'Recebido':'Assistir por 30 s'}</button></div></div>`);
  const b=$('#adPlay');
  b.onclick=async()=>{
    b.disabled=true;
    try{
      const {ticket}=await api('ad',{start:true});
      if(!modal.open||!b.isConnected)return;
      let n=0;clearInterval(adTimer);
      adTimer=setInterval(async()=>{
        if(!modal.open||!b.isConnected){clearInterval(adTimer);return}
        if(document.hidden)return;
        n++;$('#adTime').value=n;b.textContent=(30-n)+' s';
        $('#adLine').textContent=['O primeiro projeto independente da Alvynera.','A meta inicial financia pesquisa e testes.','Acompanhe o progresso em Apoiar o ALV Pulse.'][Math.min(2,Math.floor(n/10))];
        if(n>=30){
          clearInterval(adTimer);try{const r=await api('ad',{ticket});if(!r.simulation)throw Error('Simulação inválida.');if(b.isConnected)modal.close();await refreshStore();toast('Crédito de teste confirmado para o chat.')}catch(err){toast(err.message,true)}
        }
      },1000);
    }catch(e){b.disabled=false;toast(e.message,true)}
  };
}


async function mutateProfile(path,payload){
  try{await api(path,payload);modal.close();await refreshStore();logAlert('Conta atualizada.');await save();render();toast('Conta atualizada.')}catch(e){toast(e.message,true)}
}
function extrasAction(a,v){
  switch(a){
    case 'verifyContact':openContact(v);break;
    case 'account':case 'limits':case 'pulse':enterShop(a);break;
    case 'privacyPanel':localProtection();break;
    case 'characters':if(hasChar())show('Personagens',`<div class="content"><p>As conversas com personagens estão em preparação.</p><div class="row"><span>Proteção</span><b>${band()==='teen'?'Reforçada':band()==='seventeen'?'Juvenil':'Padrão'}</b></div></div>`);break;
    case 'toggleCharacters':state.characters=state.characters===false;save();render();break;
    case 'connectors':connectorPanel();break;
    case 'internalAd':adPanel();break;
    case 'quotaBuy':{const q=quotaGoods[v];payChoice({sku:'quota:'+v,title:q.name,cost:v==='reset'?resetCost(activeQuota()):q.price});break}
    case 'contribute':payChoice({sku:'support:'+v,title:'Apoio ao ALV Pulse',cost:Number(v)});break;
    case 'verify':mutateProfile('verify',{id:v});break;
    case 'microsoft':case 'google':if((a==='google'||config.microsoft)&&config.host&&new URL(config.host).protocol==='https:'){
      let ref='';try{ref=localStorage.getItem('alvynera-invite')||''}catch{}
      const target=new URL('/auth/'+a,config.host);
      if($('#rememberMe')?.checked)target.searchParams.set('remember','1');
      if(/^[a-f0-9]{16}$/.test(ref))target.searchParams.set('ref',ref);
      location.assign(target.href);
    }break;
    case 'logout':leaveAccount(false);break;
    case 'logoutAll':confirmBox('Sair de todos os aparelhos?','As sessões da Alvynera serão encerradas, inclusive esta.',()=>leaveAccount(true));break;
    case 'makeCode':mutateProfile('family',{action:'invite'});break;
    case 'pair':case 'useInvite':{
      const family=a==='pair',ref=new URLSearchParams(location.search).get('ref')||localStorage.getItem('alvynera-invite')||'';
      form(family?'Vincular responsável':'Usar convite',`<label>${family?'Código do responsável':'Código de indicação'}<input type="text" autofocus required name="code" maxlength="16" minlength="16" value="${family?'':esc(ref.slice(0,16))}"></label>`,'Confirmar',d=>mutateProfile(family?'family':'refer',{action:'pair',code:d.get('code').trim()}));break
    }
    case 'pairNo':case 'pairYes':mutateProfile('family',{action:'pairDecision',decision:a==='pairYes',code:v});break;
    case 'childAccess':{const [code,access,val]=v.split(':');mutateProfile('family',{action:'access',code,access,decision:val==='1'});break}
    case 'allow':case 'deny':mutateProfile('family',{action:'authorize',code:v,decision:a==='allow'});break;
    case 'copyInvite':{
      const link=siteOrigin+'/?ref='+profile().code+'#conta';
      const fallback=()=>show('Indicar amigos',`<div class="content"><textarea readonly>${esc(link)}</textarea></div>`);
      if(!navigator.clipboard)fallback();else navigator.clipboard.writeText(link).then(()=>toast('Convite copiado.'),fallback);break
    }
    default:return false
  }
  return true
}
function initReferral(){
  const params=new URLSearchParams(location.search),ref=params.get('ref'),receipt=params.get('receipt');
  if(params.get('login')==='failed'){history.replaceState(null,'',location.pathname+'#conta');toast('Não foi possível entrar com o Google. Tente novamente.',true)}
  if(ref&&/^[a-f0-9]{16}$/.test(ref))try{localStorage.setItem('alvynera-invite',ref)}catch{}
  if(onSite&&receipt&&/^[a-f0-9]{32}$/.test(receipt)){
    history.replaceState(null,'','/#conta');
    mutateProfile('verify',{id:receipt});
  }
}

