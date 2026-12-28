'use strict';
let shopTab='',category='Tudo',term='',shopBusy=false,modeFilter='all';
const onGithub=location.hostname==='alvynerabr-creator.github.io';
const onSite=!onGithub&&location.protocol==='https:';
const publicAPI='https://alvynera-aurora.duskybard1024.chatgpt.site';
const siteOrigin=onSite?location.origin:publicAPI;
const publicEntry=onGithub||location.origin===publicAPI;
const initialSection=location.hash;
const online=onSite||onGithub;
let sessionTimer,refreshCount=0,sessionCheck,serverOffset=0;
// The public page cannot read the account domain's HttpOnly cookie. On return,
// reopen the app there before asking Google for another sign-in.
function resumeAtAccount(signIn=false){
  if(!publicEntry||!config.host||!config.access)return false;
  const next=new URL('/',config.host);
  if(next.protocol!=='https:'||next.origin===location.origin||next.origin===publicAPI)return false;
  let ref='';
  try{
    // Both public chat shortcuts can be opened before local storage knows
    // about a login made directly on the private account origin.
    if(!signIn&&initialSection&&localStorage.getItem('alv-use-account')!=='1')return false;
    if(signIn)localStorage.setItem('alv-use-account','1');
    ref=signIn?localStorage.getItem('alvynera-invite')||'':new URLSearchParams(location.search).get('ref')||'';
  }catch{if(!signIn&&initialSection)return false}
  if(/^[a-f0-9]{16}$/.test(ref))next.searchParams.set('ref',ref);
  // Keep private deep links when the account service already has a valid session.
  const initialPage=Object.keys(shopLinks).find(key=>shopLinks[key]===initialSection);
  const target=signIn&&initialPage&&!publicPages.has(initialPage)?initialSection:location.hash;
  if(Object.values(shopLinks).includes(target))next.hash=target;
  location.replace(next.href);
  return true;
}
function confirmSession(){
  if(!session.signed||!onSite)return;
  if(sessionCheck)return sessionCheck;
  const owner=vaultUser;
  sessionCheck=api('me').then(v=>{
    if(!session.signed||vaultUser!==owner)return;
    if(!v.signed||v.vaultId!==owner){forgetSession();return}
    accountError=false;
    session.expires=v.expires;session.sessionStart=v.sessionStart;session.renewable=v.renewable;
    armSessionTimer();
  }).catch(()=>{accountError=true}).finally(()=>{sessionCheck=null});
  return sessionCheck;
}

function armSessionTimer(){
  clearTimeout(sessionTimer);
  if(!session.signed)return;
  const ttl=session.expires-(Date.now()+serverOffset);
  if(ttl>0){sessionTimer=setTimeout(armSessionTimer,Math.min(2147483000,ttl));return}
  if(vaultUser){forgetSession();return}session={signed:false};
  if(!unlocking){modal.close();side();enterShop('account');toast('Sessão expirada. Entre novamente.',true)}
}
const salesOrigin=()=>config.host||siteOrigin;

let session={signed:false},community=[],catalogError=false,accountError=false;
const bank=()=>state.store;
const wallet=()=>session.signed?session.wallet:bank();
const planId=()=>wallet().expires>Date.now()?wallet().plan:0;
const planNow=()=>plans[planId()];
const communityAccess=()=>session.signed&&['teen','seventeen','adult'].includes(band())&&!session.restriction;
const canUseModel=i=>!!models[i]&&allowsModel(communityAccess()?planId():0,i);
const tierLabel=i=>t('A partir de')+' '+t(plans[minimumTier[i]].title);
const planModels=tier=>models.filter((m,i)=>allowsModel(tier,i)).map(([name])=>'ALV '+name).join(' · ');
function ensureModel(){
  if(!canUseModel(state.model))state.model=0;
}
const dateString=ms=>new Date(ms).toLocaleDateString(state.lang);
const num=v=>Number(v).toLocaleString('pt-BR');
const reais=v=>'R$ '+(v/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const coinTag=v=>`<span class="coins">${icon('Coins')}${num(v)}</span>`;
const allItems=()=>[...catalog,...community];
const product=k=>allItems().find(p=>p.key===k);
const entitled=p=>p.mine||wallet().items.includes(p.key)||!!(p.minPlan&&planId()>=p.minPlan&&!p.coinsOnly);
const categories=['Tudo',...offerKinds,'Curtidos','Meus itens'];
const shopLinks={explore:'#explorar',profile:'#perfil',forum:'#forum',visibility:'#privacidade',login:'#entrar',security:'#seguranca',hub:'#biblioteca',preferences:'#configuracoes',achievements:'#conquistas',badges:'#insignias',titles:'#titulos',account:'#conta',finance:'#financeiro',limits:'#cota',pulse:'#apoio',market:'#loja',frames:'#molduras',wallet:'#moedas',plans:'#planos',publish:'#publicar',admin:'#admin'};
const loginLink=()=>openAccount();
const external=(section,label)=>`<a class="primary" target="_top" href="${esc(salesOrigin())}/${section}">${label} ${icon('ArrowRight')}</a>`;
function initStore(){
  state.store??={liked:[],comments:{},listings:[],wall:'',goals:{}};
  const w=bank();
  Object.assign(w,{balance:0,items:[],plan:0,expires:0,ledger:[],daily:''});
  w.goals??={};
  initReferral();
  if(online)refreshStore(onSite&&!accountError);
}
async function api(path,data){
  const form=data instanceof FormData;
  const res=await fetch(siteOrigin+'/api/'+path,{method:data?'POST':'GET',credentials:onSite?'same-origin':'omit',cache:'no-store',
    signal:['me','config','quota-activity'].includes(path)?globalThis.AbortSignal?.timeout?.(12000):undefined,
    headers:data?{'X-Alvynera':'1',...(form?{}:{'Content-Type':'application/json'})}:{},
    body:data?(form?data:JSON.stringify(data)):undefined});
  if(res.status===401){
    if(path==='me')return {signed:false};
    await confirmSession();
  }
  const value=await res.json();
  if(!res.ok)throw Error(value.error||'Falha na conexão.');
  if(path==='me'&&value?.signed!==false&&
    (value?.signed!==true||!value.vaultId||!value.wallet||!Number.isFinite(value.expires))){
    throw Error('Falha ao carregar a conta.');
  }
  if(path==='me'&&value?.signed){
    const serverTime=Number(res.headers.get('x-alv-server-time'));
    serverOffset=Number.isSafeInteger(serverTime)&&serverTime>0?serverTime-Date.now():0;
  }
  return value;
}
// A browser may freeze the app while switching networks or apps. Revalidate
// with the server before treating the resumed tab as a new guest session.
let lastSessionCheck=0;
function resumeSession(force=false){
  if(!onSite||publicEntry||document.hidden||(!session.signed&&openingLogin)||unlocking)return;
  if(session.signed){
    if(!force&&!accountError&&Date.now()-lastSessionCheck<60000)return;
    lastSessionCheck=Date.now();return confirmSession();
  }
  if(accountError&&!current&&!msg.value&&!modal.open&&!sessionCheck){
    sessionCheck=refreshStore().finally(()=>{sessionCheck=null});
    return sessionCheck;
  }
}
window.addEventListener('online',()=>resumeSession(true));
window.addEventListener('pageshow',e=>{if(e.persisted)resumeSession(true)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeSession()});
let checkingGoogle=false,privacyRevision=0,profileRevision=0;
async function refreshConfig(run){
  checkingGoogle=!config.host;
  if(checkingGoogle&&shopTab==='login')shopView();
  try{
    const v=await api('config');
    if(run!==refreshCount)return;
    config=v;
    if(!shopTab&&!current&&!msg.value&&!modal.open&&resumeAtAccount())return;
    serverState={online:true,maintenance:v.maintenance};voteTotals=v.votes||{};
  }catch{
    if(run!==refreshCount)return;
    serverState={online:false};config={host:'',age:false,payments:false};
  }
  checkingGoogle=false;
  // The catalog is fetched only after the account's access has been checked.
  if(!unlocking&&shopTab==='login')shopView();
}
async function refreshStore(alreadyChecked=false){
  const run=++refreshCount,runPrivacy=privacyRevision,runProfile=profileRevision;
  await Promise.all([
    refreshConfig(run),
    onSite&&!alreadyChecked?api('me').then(v=>{
      if(run!==refreshCount)return;
      if(v.signed&&!vaultUser){location.reload();return}
      if((v.vaultId||'')!==vaultUser||!!v.signed!==!!vaultUser){forgetSession();return}
      announceOnlineLevels(session.honors,v.honors);if(session.visibility&&runPrivacy!==privacyRevision)v.visibility=session.visibility;
      if(session.details&&runProfile!==profileRevision)v.details=session.details;
      session=v;accountError=false;
      armSessionTimer();frameTimer()}).catch(()=>{if(run===refreshCount){accountError=true;if(!vaultUser)session={signed:false}}}):null,
  ]);
  if(run!==refreshCount)return;
  if(alreadyChecked&&session.signed)frameTimer();
  if(session.signed&&!accountError){
    try{
      const board=await api('pulse');
      if(run!==refreshCount||!session.signed)return;
      pulse=board;pulseError=false;
    }catch{if(run!==refreshCount)return;pulseError=true}
  }else{pulse={total:0,ranking:[]};pulseError=false}
  community=[];catalogError=false;
  if(onSite&&communityAccess()&&!accountError){
    try{
      const {products}=await api('catalog');
      if(run!==refreshCount)return;
      community=products.map(p=>({...p,key:p.id,format:p.kind==='Prompts'?'Prompt':p.kind,remote:true}));
    }catch{if(run===refreshCount)catalogError=true}
  }
  if(run!==refreshCount)return;
  for(const p of community)p.mine=session.mine?.some(m=>m.id===p.id);
  if(unlocking)return;
  applyPlan();side();header();resize();if(!shopTab)render();
  if(shopTab==='login'&&!onSite)return;
  if(shopTab&&!(shopTab==='hub'&&(hubTab==='visibility'||$('#market')?.matches(':focus-within')))&&!$('#sellerForm')?.matches(':focus-within')&&!$('#sellerForm')?.dataset.dirty&&!$('#shopSearch')?.matches(':focus'))shopView();
}
function applyPlan(){
  ensureModel();
  const q=activeQuota();state.usage={limit:q.limit+q.extra,left:q.left,day:dayKey()};
  const wall=bank().wall;
  if(['moon','dunes'].includes(wall)&&entitled(product(wall))){
    $('main').style.backgroundImage='url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(poster(wall))+'")';
  }else $('main').style.removeProperty('background-image');
}
function openSection(){
  if(location.hash==='#idade'){
    if(staffCan('ages')||staffCan('lab')){enterShop('admin','age')}
    else enterShop('account');
    return;
  }
  const key=location.hash==='#central'?'hub':Object.keys(shopLinks).find(k=>shopLinks[k]===location.hash);
  if(key==='login'&&session.signed){setSection('');exitShop();return}
  if(key==='visibility'){openHub('visibility');return}
  if(key==='preferences'||key==='hub'){openHub(key==='preferences'?'prefs':'prompts');return}
  if(key)enterShop(key);else exitShop()
}
window.addEventListener('hashchange',()=>{if(!unlocking&&state.store)openSection()});
function setSection(url){try{history.replaceState(null,'',url||location.pathname+location.search)}catch{}}
function exitShop(){
  if(!shopTab)return;
  if(temporary)labDraft=null;
  document.title='Alvynera — Chat';setSection('');shopTab='';$('#market').hidden=true;$('#market').replaceChildren();$('#top').hidden=false;$('#stage').hidden=false;
  $('main').classList.toggle('reading',!!current);side();header();resize();
}
function enterShop(tab,section=''){
  tab=destination(tab);
  if(tab==='security')return openHub('security');
  if(rec)return toast('Finalize o áudio primeiro.',true);
  if(tab==='admin')lastStaffSection=section;
  leaveDraft();modal.close();app.classList.remove('open');shopTab=tab;setSection(tab==='hub'&&isSettingsHub()?(['visibility','security'].includes(hubTab)?shopLinks[hubTab]:shopLinks.preferences):shopLinks[tab]);
  $('#market').hidden=false;$('#top').hidden=session.signed;$('#stage').hidden=true;$('main').classList.add('reading');
  side();if(isGuest())header();shopView();$('#market').scrollTop=0;
}
function shopView(){
  const names={explore:'Explorar',profile:'Perfil',forum:'Fórum',login:'Entrar',hub:isSettingsHub()?hubPages[hubTab][0]:'Biblioteca',achievements:'Conquistas',badges:'Insígnias',titles:'Títulos',account:'Minha conta',finance:'Financeiro',limits:'Cota de uso',pulse:'ALV Pulse',market:'Loja',frames:'Molduras',plans:'Assinaturas',wallet:'Moedas',publish:'Publicar',admin:staffPanelName()};
  document.title='Alvynera — '+t(names[shopTab]);
  $('#market').classList.toggle('loginPage',shopTab==='login');
  const top=session.signed?`<div class="marketBar">
     ${inSettings()?'':btn('sidebar','Menu','Abrir menu','icon sectionMenu')}
     <button data-do="backChat" class="backChat">${icon('MessageSquare')}${t('Voltar ao chat')}</button>
     ${!inSettings()&&!['explore','profile','hub'].includes(shopTab)?actionBtn('explore','Explorar','LayoutGrid','','backChat'):''}
     </div>`:'';
  if(['forum','market','publish'].includes(shopTab)&&!communityAccess()){
    html($('#market'),`${top}<div class="storePage"><div class="marketTitle"><h1>${t(names[shopTab])}</h1></div>
    <section class="surface staffLocked">${icon('LockKeyhole')}<h2>${session.restriction?'Conta suspensa':'Área para maiores de 12 anos'}</h2>
    <p>${session.restriction?'Consulte sua conta para recorrer.':!profile()?'Esta função exige idade confirmada. Novas verificações estão indisponíveis.':'Esta seção fica indisponível para a sua faixa etária.'}</p>
    ${actionBtn('account','Minha conta','ShieldCheck')}</section></div>`);return;
  }
  html($('#market'),`${top}<div class="storePage">
     ${session.signed?sectionTabs(names):''}
     ${accountError&&(shopTab!=='login'||config.host)?'<div class="notice">Falha ao carregar a conta. <button class="link" data-do="sync">Tentar de novo</button></div>':''}
     ${serverState?.maintenance&&['market','plans','wallet','finance','publish','limits','frames','pulse'].includes(shopTab)?'<div class="notice">Manutenção em andamento. Compras e publicações estão pausadas.</div>':''}
     ${({explore:explorePage,profile:profilePage,forum:forumPage,login:accountPanel,hub:hubPage,achievements:achievementsPage,badges:badgesPage,titles:titlesPage,account:()=>settingsLayout('account',identityPage()),finance:financePage,limits:limitPage,pulse:pulsePage,market:shopHome,frames:framesPage,plans:planPage,wallet:walletPage,publish:publishPage,admin:adminPage})[shopTab]()}
     </div>`);
  if(shopTab==='hub'){hubEvents();if(hubTab==='visibility')bindVisibility()}
  if(shopTab==='forum')bindForum();
  if(shopTab==='admin'&&session.staff?.job)bindStaffPortal();
  if(shopTab==='frames')bindFrames();
  if((shopTab==='achievements'||shopTab==='titles')&&matchMedia('(prefers-reduced-motion: reduce)').matches){
    const el=$('[data-do="titleMotion"]');el.disabled=true;el.setAttribute('aria-pressed','false');el.title=t('Movimento reduzido no aparelho');
  }
  if(shopTab==='market'){
    $('#shopSearch').oninput=e=>{term=e.target.value;paintCatalog()};paintCatalog();
  }
  if(shopTab==='publish'&&$('#sellerForm'))bindSeller();
}
function shopHome(){
  return `<div class="marketTitle"><div><h1>Loja</h1><p>Itens avulsos para usar com qualquer plano.</p></div>
     ${session.signed&&profile()?.publish?'<button class="primary" data-do="publish">'+icon('Plus')+'Publicar produto</button>':''}</div>
     <div class="shopTools"><div class="searchGoods">${icon('Search')}<input data-raw type="search" id="shopSearch" placeholder="${t('Buscar na loja')}" aria-label="${t('Buscar na loja')}" value="${esc(term)}"></div>
     <select id="currencyFilter" aria-label="${t('Forma de pagamento')}">${[['all','Todos os preços'],['pure','Só moedas'],['both','Reais ou moedas'],['free','Grátis']].map(([v,l])=>`<option value="${v}" ${modeFilter===v?'selected':''}>${t(l)}</option>`).join('')}</select></div>
     <div id="filters">${(isGuest()?categories.slice(0,-2):categories).map((c,i)=>`<button data-do="category" data-v="${i}" aria-pressed="${category===c}">${t(c)}</button>`).join('')}</div>
     <p class="storeNote">${isGuest()?'Consulta pública. Compras e resgates exigem uma conta.':'Escolha reais ou moedas. A cobrança em reais aguarda a ativação do provedor.'}</p>
     ${catalogError?'<small>Catálogo de criadores indisponível. <button class="link" data-do="sync">Tentar de novo</button></small>':''}
     <div id="goods"></div>`;
}
function priceBlock(p){
  if(!p.price)return '<b class="mint">Grátis</b>';
  return `<div class="priceBlock"><b>${p.coinsOnly?t('Só moedas'):reais(p.price)}</b><span>${p.coinsOnly?'':t('ou')+' '}${coinTag(p.price)}</span></div>`;
}

function artwork(p,detail=false){
  const k=p.key;
  if(p.remote)return icon(p.kind==='Prompts'?'BookMarked':p.kind==='Modelos 3D'?'Box':'FileText','fileArt');
  if(p.own)return p.image?`<img alt="" src="${p.file}">`:icon(p.kind==='Modelos 3D'?'Box':'FileText','fileArt');
  if(p.format==='OBJ')return modelSVG(k);
  if(p.prompts)return `<div class="deck ${k}"><span></span><span></span><span>${icon(k==='studio'?'CodeXml':'Feather')}</span></div>`;
  return poster(k,k+(detail?'Large':'Small'));
}
function heart(p){
  if(isGuest())return '';
  const liked=bank().liked.includes(p.key);
  return `<button class="heart icon" data-do="likeProduct" data-v="${p.key}" aria-label="${t(liked?'Descurtir':'Curtir')}" aria-pressed="${liked}">${icon('Heart')}</button>`;
}
function paintCatalog(){
  const q=term.toLowerCase().trim().normalize('NFD').replace(/\p{M}/gu,'');
  $('#currencyFilter').onchange=e=>{modeFilter=e.target.value;paintCatalog()};
  const shown=allItems().filter(p=>!state.blocked.includes(p.key)||category==='Meus itens').filter(p=>modeFilter==='all'||modeFilter==='pure'&&p.coinsOnly||modeFilter==='both'&&p.price&&!p.coinsOnly||modeFilter==='free'&&!p.price).filter(p=>(category==='Tudo'||category===p.kind||category==='Curtidos'&&bank().liked.includes(p.key)||category==='Meus itens'&&entitled(p))&&[t(p.name),t(p.kind),p.format].join(' ').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').includes(q));
  html($('#goods'),shown.map(p=>`<article class="goodsCard">
     <button data-do="detail" data-v="${p.key}" class="openGoods">
      <div class="picture ${p.remote?'own':p.key}">${artwork(p)}<span class="format">${esc(p.format)}</span></div>
      <div class="goodsInfo"><span class="fit"><small>${p.remote?t('Criador')+' · ':''}${t(p.kind)}</small><b class="block fit" data-raw>${esc(p.remote?p.name:t(p.name))}</b></span>
      ${entitled(p)?'<small class="mint">'+t(wallet().items.includes(p.key)||p.mine?'Adquirido':'Incluído')+'</small>':priceBlock(p)}</div>
     </button>${heart(p)}
    </article>`).join('')||'<p class="emptyGoods">Nenhum produto encontrado.</p>');
}

function detailsOf(p){
  const k=p.key,owned=entitled(p),comments=bank().comments[k]||[];
  const action=(key,label,ic,cls='primary')=>`<button class="${cls}" data-do="${key}" data-v="${k}">${icon(ic)}${label}</button>`;
  const seller=p.remote?t('Criador'):'Alvynera';
  show(p.remote?p.name:t(p.name),`<div class="content">
    <div class="detailGrid"><div>
     <div class="picture large ${p.remote?'own':k}" id="productArt">${artwork(p,true)}</div>
     ${p.format==='OBJ'&&!p.own?`<label class="rotate">${icon('RotateCcw')}Girar modelo<input aria-label="${t('Girar modelo')}" type="range" min="0" max="360" value="34" id="rotation"></label>`:''}
    </div>
    <div class="details">
      <div class="flex"><small data-raw>${esc(seller)} · ${esc(p.format)}</small><div class="spacer"></div>${heart(p)}</div>
      <p data-raw>${esc(p.remote?p.info:t(p.info))}</p>
      ${p.prompts?'<div class="includedList">'+p.prompts.map(([name])=>'<small class="block">'+esc(t(name))+'</small>').join('')+'</div>':''}
      <div class="buyRow">${priceBlock(p)}
      ${isGuest()?actionBtn('login','Entrar para obter','UserRound','','primary'):!owned?action('buyProduct',p.price?'Escolher pagamento':'Obter','ShoppingBag'):p.remote?action('downloadOffer',p.kind==='Prompts'?'Adicionar aos prompts':'Baixar','Download'):p.prompts?action('install','Adicionar aos prompts','BookMarked'):action('getProduct','Baixar','Download')}
      ${owned&&!p.own&&p.format==='SVG'?action('wall',bank().wall===k?'Restaurar fundo':'Usar no chat','Image','btn'):''}
      ${session.signed&&!owned&&!p.coinsOnly&&p.price&&(!session.payments||p.remote)?'<small>Pagamento em reais indisponível.</small>':''}</div>
    </div></div>
    ${session.signed?`<div class="line"></div>
    ${storeProtection(p)}
    <div class="flex"><b>Comentários</b><small>${comments.length}</small></div>
    <small>Visíveis apenas neste navegador.</small>
    ${comments.map((c,i)=>`<div class="row"><div data-raw><small>${t('Você')} · ${dateString(c.at)}</small><p>${esc(c.text)}</p></div>${btn('eraseComment','Trash2','Excluir comentário','icon',k+':'+i)}</div>`).join('')}
    <form class="flex" id="addComment"><input type="text" name="comment" required maxlength="400" placeholder="${t('Escreva um comentário')}" aria-label="${t('Escreva um comentário')}"><button type="submit" class="primary" aria-label="${t('Comentar')}">${icon('Send')}</button></form>`:''}
   </div>`,true);
  if($('#rotation'))$('#rotation').oninput=e=>$('#productArt').innerHTML=modelSVG(k,+e.target.value*Math.PI/180);
  if(isGuest()){submit=null;return}
  submit=async data=>{
    const text=data.get('comment').trim();
    if(!text)return toast('Preencha os campos.',true);
    if(await transact(w=>{(w.comments[k]??=[]).push({at:Date.now(),text})})){
      detailsOf(p);modal.scrollTop=modal.scrollHeight
    }
  };
}
function planPage(){
  if(isGuest())return accountPanel();
  const active=planId();
  return `<div class="marketTitle"><div><h1>Assinaturas</h1><p>30 dias de acesso. Escolha uma forma de pagamento, sem misturar saldos.</p></div></div>
    <div class="notice">${icon('Info')}<span>Os modelos estão offline. As cotas são simuladas. Recomendamos continuar no plano gratuito por enquanto.</span></div>
    ${session.signed?`<div class="notice"><span>${!session.access?.primary?'A assinatura só pode ser alterada no navegador principal.':session.access.until>Date.now()?'Este navegador está autorizado até '+new Date(session.access.until).toLocaleTimeString(state.lang)+'.':'Confirme sua senha para autorizar alterações por 10 minutos.'}</span> <a class="link" href="/auth/protecao?plan=1">${session.access?.primary?'Confirmar acesso':'Ver segurança'}</a></div>`:''}
    <div class="plansGrid">${plans.map((p,i)=>`<div class="planBox level${i} ${active===i?'currentPlan':''}">
     <div class="flex">${icon(p.icon)}<h3>${t(p.title)}</h3></div>
     <div class="planAmount">${priceBlock(p)}</div>
     <b>${i?'':guestQuota+' → '}${num(p.limit)} ${t('pontos por dia')}</b>
     <p>${t(p.bonus)}</p>
     <small class="planModels">${planModels(i)}</small>

     <div class="spacer"></div>
     ${i===active?`<b class="mint">Plano atual</b>${active?`<small>${t('Até')} ${dateString(wallet().expires)}</small>`:''}`:
     i===0?'<button data-do="cancelPlan" class="btn">Voltar ao gratuito</button>':
     i<active?'<small>Disponível após o plano atual</small>':
     `<button class="primary" data-do="tryPlan" data-v="${i}">Escolher pagamento</button>`}
     </div>`).join('')}</div>
     <p class="storeNote">Escolha reais ou moedas. A cobrança em reais aguarda a ativação do provedor.</p>
     <p class="storeNote">A cota renova à meia-noite de Brasília. Itens de criadores e exclusivos em moedas são vendidos à parte. Sem renovação automática.</p>`;
}
function missionDone(id){
  const c=session.calendar;
  return c?.today===dayKey()&&c.claimed?.includes(id);
}
function missionReady(id){
  return id==='daily'||session.calendar?.today===dayKey()&&session.calendar.completed?.includes(id);
}
function missionAmount(m){
  return m.id==='daily'?(session.calendar?.dailyAmount??m.amount):m.amount;
}
function visitProgress(){
  const c=session.calendar;
  if(!c?.week||c.today!==dayKey())return '';
  const {min,max,required}=weeklyVisit;
  const rate=c.dailyAmount??min;
  const count=Math.min(required,c.days.filter(d=>d>=c.week&&d<=c.today).length);
  const daysLeft=7-(Date.parse(c.today)-Date.parse(c.week))/86400000-Number(c.days.includes(c.today));
  const complete=count===required,possible=count+daysLeft>=required;
  const up=Math.min(rate+1,max),down=Math.max(min,rate-1);
  const next=possible?up:count?rate:down;
  const label=complete?'A partir de segunda':possible?'Na segunda, se completar':count?'Valor mantido na segunda':'Sem resgate até domingo';
  const forecast=`${t(label)} · <b>${next} ${t('moedas por dia')}</b>`;
  return `<section class="visitProgress">
    <div><b>${t(complete?'Semana completa':'Presença semanal')}</b><strong>${count} / ${required} ${t('dias')}</strong></div>
    <div class="visitTrack" aria-hidden="true">${Array.from({length:required},(_,i)=>`<i class="${i<count?'filled':''}"></i>`).join('')}</div>
    <div><span>${forecast}</span></div>
    <small>De segunda a domingo, resgate em 5 dias para ganhar mais 1 moeda por dia. De 1 a 4 dias, o valor fica igual. Sem resgates, cai 1. A visita rende de 5 a 15 moedas.</small>
  </section>`;
}
function walletPage(){
  const w=wallet(),max=missions.reduce((sum,m)=>sum+missionAmount(m),0);
  const total=session.calendar?.today===dayKey()?session.calendar.earned||0:0;
  return `<div class="marketTitle"><div><h1>Moedas</h1><p>100 moedas equivalem a R$ 1,00 na loja. Saldo de teste, sem saque.</p></div></div>
    <div class="balance"><div><span>Saldo disponível</span><div>${coinTag(w.balance)}</div></div>
    <div><b>${reais(w.balance)}</b><small class="block">Equivalência na loja</small></div></div>
    ${!usable()?`<div class="notice guestNotice"><span>${gateMessage()}</span>${openAccount()}</div>`:''}
    <div class="missionTitle"><h3>Ganhar moedas</h3><b class="mint">${total} / ${max} ${t('hoje')}</b></div>
    <progress class="missionMeter" value="${total}" max="${max}" aria-label="Moedas de missões hoje"></progress>
    ${visitProgress()}
    <div class="ledger missions">${missions.map(m=>{
      const ready=missionReady(m.id),done=missionDone(m.id),amount=missionAmount(m);
      return `<div class="row"><div class="flex">${icon(m.icon,'mint')}<span>${t(m.name)}<small>+${amount} ${t('moedas por dia')}</small></span></div>
      <button class="${ready&&!done?'primary':'btn'}" data-do="earn" data-v="${m.id}" ${done||!usable()?'disabled':''}>${done?t('Recebido'):ready?t('Resgatar')+' +'+amount:t('Fazer agora')}</button></div>`
    }).join('')}
    </div>
    <p class="storeNote">As missões reiniciam à meia-noite de Brasília.</p>
    ${independence()?referralPanel():''}
    ${bonusPanel()}<h3>Extrato</h3>
    <div class="ledger">${w.ledger.map(tx=>`<div class="row"><div class="fit"><b class="block fit" data-raw>${esc(t(tx.title))}</b><small>${new Date(tx.at).toLocaleString(state.lang)}</small></div><b class="${tx.amount>=0?'mint':'muted'}">${tx.amount>=0?'+':''}${num(tx.amount)}</b></div>`).join('')}
    ${!w.ledger.length?'<div class="row">Nenhuma movimentação.</div>':''}</div>`;
}
async function goal(key,fromWallet=false){
  if(!usable()||missionDone(key)||missionReady(key))return;
  const accountId=session.vaultId;
  try{
    const r=await api('community',{action:'goal',task:key});
    if(!session.signed||accountId!==session.vaultId)return;
    const c=session.calendar;
    if(c&&c.today===r.today)c.completed=[...new Set([...(c.completed||[]),key])];
    else await refreshStore();
    if(fromWallet&&!shopTab&&accountId===session.vaultId)enterShop('wallet');
    if(!missionDone(key))toast('Missão concluída. Resgate suas moedas na carteira.');
  }catch{toast('Não foi possível registrar a missão.',true)}
}
async function transact(change,event){
  if(isGuest()||shopBusy||event&&!usable())return false;
  shopBusy=true;
  const prev=bank();
  let reward;
  try{
    if(event&&session.signed){
      const response=await api('event',event);
      session.wallet=response.wallet;
      reward=response.reward;
      const c=session.calendar;
      if(reward&&c?.today===reward.today&&!c.claimed.includes(reward.id)){
        c.claimed.push(reward.id);
        c.earned=(c.earned||0)+reward.amount;
        if(reward.id==='daily'){
          c.dailyAmount=reward.amount;
          if(!c.days.includes(reward.today))c.days.push(reward.today);
        }
      }
    }else{
      const next=structuredClone(prev);
      if(change(next)===false||next.balance<0)return false;
      state.store=next;
      if(!await save()){state.store=prev;return false}
    }
    applyPlan();header();side();if(shopTab)shopView();return reward??true;
  }catch(e){toast(e.message,true);return false}finally{shopBusy=false}
}
async function redeem(id){
  if(!gate())return;
  const m=missions.find(x=>x.id===id);
  if(!m||missionDone(id))return;
  if(session.calendar?.today!==dayKey()){await refreshStore();return}
  if(!missionReady(id)){
    if(id==='context'&&temporary)return toast('Abra uma conversa com histórico para fazer esta missão.',true);
    exitShop();if(id==='prompt')editPrompt({},'',true);else contextEditor(true);return;
  }
  const reward=await transact(null,{type:'reward',mission:id});
  if(reward){
    logAlert('Recompensa recebida.');toast('+'+(reward.amount??missionAmount(m))+' '+t('moedas'));
    await save();await refreshStore()
  }else if(!shopBusy)await refreshStore();

}
function checkout(p,tier=0){
  if(!p)return;
  const price=tier?upgrade(planId(),wallet().expires,tier,Math.floor(Date.now()/60000)*60000):p.price;
  payChoice({sku:tier?'plan:'+tier:'buy:'+p.key,title:p.remote?p.name:t(tier?p.title:p.name),cost:price,creator:!!p.remote,only:p.coinsOnly,credit:p.price-price});
}
function publishPage(){
  if(isGuest())return accountPanel();
  if(session.signed&&!profile()?.publish)return `<div class="marketTitle"><h1>Publicar produto</h1></div><div class="notice guestNotice">${!profile()?'Esta função exige idade confirmada. Novas verificações estão indisponíveis.':band()==='child'?'Publicação indisponível nesta faixa etária.':'Peça ao responsável para autorizar publicações.'} ${openAccount()}</div>`;
  const gate=onGithub?external('#publicar','Abrir envio online'):onSite&&!session.signed?loginLink('#publicar'):'';
  const draft=bank().pendingForm;
  const history=session.mine||[];
  return `<div class="marketTitle"><div><h1>Publicar produto</h1><p>Envie o produto para análise. O administrador define o preço e libera a venda. Em novos anúncios, a loja retira de circulação 10% do valor em moedas, arredondado para baixo.</p></div></div>
    ${gate?`<div class="notice guestNotice"><span>${onGithub?'Abra o envio online para publicar. Aqui você pode preparar o arquivo ou prompt.':'Entre para enviar. Salve o rascunho antes de sair.'}</span>${gate}</div>`:''}
    <div class="sellerGrid">
    <form id="sellerForm" class="content surface">
    <label>Categoria<select name="kind" id="sellerKind">${offerKinds.map((k,i)=>`<option value="${i}" ${(draft?.kind||'Modelos 3D')===k?'selected':''}>${t(k)}</option>`).join('')}</select></label>
    <label>Título<input name="name" required maxlength="60" value="${esc(draft?.name||'')}"></label>
    <label>Descrição<textarea required rows="3" name="info" maxlength="600">${esc(draft?.info||'')}</textarea></label>
    <div id="promptField"><label>Texto do prompt<textarea rows="6" name="prompt" maxlength="18000" placeholder="${t('Cole o prompt aqui')}">${esc(draft?.prompt||'')}</textarea></label>
    <small>O texto completo fica reservado para a análise e para quem adquirir o prompt.</small></div>
    <div id="fileField">
      <label for="goodsFile" class="dropArea">${icon('CloudUpload')}<b>Selecionar arquivo</b><small>ou arraste e solte aqui</small><input type="file" id="goodsFile" name="file" aria-label="${t('Selecionar arquivo')}"></label>
      <div id="fileState" role="status"></div>
      <small>OBJ, GLB, GLTF, FBX, STL, BLEND, PNG, WEBP, JPG, PDF, TXT, MD, ZIP · 5 MB</small>
    </div>
    <small id="sendStatus" role="status"></small>
    <div class="foot"><button type="button" class="btn" data-do="saveListing">Salvar rascunho</button>
    <button type="submit" class="primary">${icon('Send')}${onGithub?'Continuar no envio online':'Enviar para análise'}</button></div>
    </form>
    <div class="surface submissionList"><h3>Meus envios</h3>
    ${!onGithub?'<button class="link" data-do="sync">Atualizar situação</button>':''}
    ${history.length?history.map(p=>offerEntry(p,false)).join(''):'<p>Nenhum envio nesta conta.</p>'}
    ${draft?`<div class="row"><span>Rascunho local<small data-raw>${esc(draft.name||draft.filename||draft.kind)}</small></span>${btn('dropDraft','Trash2','Excluir rascunho')}</div>`:''}
    ${bank().listings.map((p,i)=>`<div class="row"><span class="fit" data-raw>${esc(p.name)}</span><button class="btn" data-do="oldListing" data-v="${i}">Preparar</button></div>`).join('')}

    </div></div>`
}
function offerEntry(p,admin){
  const status=({pending:'Em análise',approved:'Publicado',rejected:'Recusado',withdrawn:'Retirado',hidden:'Oculto pela moderação'})[p.status]||'Em análise';
  return `<div class="offerEntry"><b data-raw>${esc(p.name)}</b><small>${t(p.kind)} · ${t(status)}</small>
    ${p.note?`<p data-raw>${esc(p.note)}</p>`:''}
    ${p.status==='approved'?priceBlock(p)+'<small>'+t('Você recebe')+' · '+num(sellerAmount(p.price,p.fee_pct||0))+' '+t('moedas')+'</small>':''}
    ${admin?`<button class="btn" data-do="review" data-v="${p.id}">Analisar</button>`:p.status==='pending'?`<button class="link" data-do="withdraw" data-v="${p.id}">Retirar envio</button>`:''}</div>`;
}
let selectedFile=null;
function bindSeller(){
  const f=$('#sellerForm'),input=$('#goodsFile'),kind=$('#sellerKind');
  f.oninput=()=>{f.dataset.dirty='yes'};
  selectedFile=null;
  const draft=bank().pendingForm;
  if(draft?.file){
    const bytes=Uint8Array.from(atob(draft.file.split(',')[1]),c=>c.charCodeAt(0));
    selectedFile=new File([bytes],draft.filename,{type:'application/octet-stream'});
  }
  function paint(){
    $('#fileState').textContent=selectedFile?selectedFile.name+' · '+Math.ceil(selectedFile.size/1024)+' KB':'';
    $('#fileField').hidden=kind.value==='0';$('#promptField').hidden=kind.value!=='0';
    $('#sendStatus').textContent='';
  }
  kind.onchange=paint;
  const pick=file=>{
    if(!file)return;
    input.value='';
    const ext=file.name.split('.').pop().toLowerCase();
    if(!file.size||file.size>fileLimit||!file.name.includes('.')||!extensions.includes(ext)){
      selectedFile=null;paint();$('#sendStatus').textContent=t(!file.size||file.size>fileLimit?'O arquivo deve ter conteúdo e até 5 MB.':'Formato de arquivo incompatível.');return;
    }
    f.dataset.dirty="yes";selectedFile=file;paint();
    if(!f.elements.name.value)f.elements.name.value=file.name.replace(/\.[^.]+$/,'').slice(0,60);
  };
  input.onchange=()=>pick(input.files[0]);
  const drop=$('.dropArea');
  drop.ondragover=e=>{e.preventDefault();e.stopPropagation()};
  drop.ondrop=e=>{e.preventDefault();e.stopPropagation();pick(e.dataTransfer.files[0])};
  paint();
  f.onsubmit=async e=>{
    e.preventDefault();
    const button=e.submitter;
    if(button?.disabled)return;
    const report=msg=>$('#sendStatus')&&($('#sendStatus').textContent=t(msg));
    const item=sellerValues();
    if(!item.name||!item.info)return report('Preencha os campos.');
    if(item.kind==='Prompts'?!item.prompt:!selectedFile)return report(item.kind==='Prompts'?'Preencha o texto do prompt.':'Escolha um arquivo.');
    if(onGithub){transferDraft(item);return}
    button.disabled=true;
    try{
      if(!session.signed){
        if(await saveDraftOffer(item)){shopView();report('Rascunho salvo. Entre na Alvynera para enviar.');$('#market').scrollTop=0}
        return;
      }
      const body=new FormData();
      for(const [key,v] of Object.entries(item))body.set(key,v);
      if(item.kind!=='Prompts')body.set('file',selectedFile);
      report('Enviando…');
      await api('submit',body);
      delete bank().pendingForm;selectedFile=null;await save();f.reset();
      await refreshStore();shopView();toast('Produto enviado para análise.');
    }catch(err){report(err.message)}finally{if(button)button.disabled=false}
  }
}
function sellerValues(){
  const form=new FormData($('#sellerForm')),kind=offerKinds[+form.get('kind')];
  return {name:form.get('name').trim(),info:form.get('info').trim(),kind,prompt:kind==='Prompts'?form.get('prompt').trim():''};
}
async function saveDraftOffer(item){
  if(selectedFile&&item.kind!=='Prompts'){item.filename=selectedFile.name;item.file=await readURL(selectedFile)}
  bank().pendingForm=item;
  const ok=await save();if(ok)toast('Rascunho salvo.');return ok;
}
let transferWindow=null,transferData=null;
function transferDraft(item){
  transferData={...item,attachment:item.kind==='Prompts'?null:selectedFile};
  transferWindow=window.open(salesOrigin()+'/#publicar','_blank');
  $('#sendStatus').textContent=t(transferWindow?'Aguardando o envio online…':'Permita abrir a loja online ou use o link no topo.');
}
function requestTransfer(){
  if(session.signed&&onSite&&window.opener&&location.hash==='#publicar')window.opener.postMessage({action:'ready'},'https://alvynerabr-creator.github.io');
}
window.addEventListener('message',async e=>{
  if(onGithub&&transferData&&e.source===transferWindow&&e.origin===salesOrigin()&&e.data?.action==='ready'){
    transferWindow.postMessage({action:'listing',item:transferData},salesOrigin());transferData=null;
    if($('#sendStatus'))$('#sendStatus').textContent=t('Continue na aba da loja online.');return;
  }
  if(!session.signed||!$('#sellerForm')||!onSite||e.origin!=='https://alvynerabr-creator.github.io'||!window.opener||e.source!==window.opener||e.data?.action!=='listing'||shopTab!=='publish')return;
  window.opener=null;
  const item=e.data.item;
  if(!item||!offerKinds.includes(item.kind)||typeof item.prompt!=='string'||typeof item.name!=='string'||typeof item.info!=='string'||item.name.length>60||item.info.length>600||item.prompt.length>18000)return;
  if(item.kind!=='Prompts'&&(!(item.attachment instanceof File)||item.attachment.size>fileLimit))return;
  selectedFile=item.attachment;
  const {name,info,kind,prompt}=item;
  if(await saveDraftOffer({name,info,kind,prompt}))shopView();
});

function adminPage(){
  if(!onSite)return `<div class="notice">${external('#admin','Abrir painel')}</div>`;
  if(!session.signed)return `<div class="notice guestNotice"><span>Entre com uma conta da equipe.</span>${loginLink('#admin')}</div>`;
  return staffPortal();
}
async function getFile(p,inspect=false){
  const res=await fetch('/api/file?id='+encodeURIComponent(p.id||p.key),{cache:'no-store'});
  if(res.status===401)await confirmSession();
  if(!res.ok)throw Error('Não foi possível baixar o produto.');
  if(p.kind==='Prompts'){
    const text=await res.text();
    if(inspect)return text;
    if(!state.prompts.some(q=>q.text===text))state.prompts.unshift({id:id(),name:p.name,text});
    if(await save()){modal.close();exitShop();promptLibrary()}return;
  }
  const url=URL.createObjectURL(await res.blob());
  const name=res.headers.get('content-disposition')?.match(/filename="(alvynera\.[a-z0-9]+)"/)?.[1]||'alvynera.bin';
  download(name,url);setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function reviewOffer(p){
  if(!staffCan('market')||!p)return;
  const content=p.kind==='Prompts'?`<pre data-raw>${esc(await getFile(p,true))}</pre>`:`<button type="button" class="btn" data-do="inspect" data-v="${p.id}">Baixar arquivo para análise</button>`;
  form('Analisar produto',`<h3 data-raw>${esc(p.name)}</h3><p data-raw>${esc(p.info)}</p>
    <small>${esc(p.filename)} · ${Math.ceil(p.size/1024)} KB</small>${content}
    <label>Decisão<select name="decision"><option value="hold">Escolha uma ação</option><option value="approve">Aprovar e publicar</option><option value="reject">Recusar</option></select></label>
    <label>Preço em moedas<input name="price" type="number" min="1" max="1000000" step="1"></label>
    <small id="converted"></small>
    <label class="clip"><input type="checkbox" name="pure">Só moedas</label>
    <label>Motivo ou orientação<textarea name="note" rows="2" maxlength="240"></textarea></label>`,'Confirmar',async d=>{
      const decision=d.get('decision'),price=Number(d.get('price')),approve=decision==='approve';
      if(decision==='hold'||(approve&&!price)||(!approve&&!d.get('note').trim()))return toast('Preencha os campos.',true);
      try{await api('review',{id:p.id,approve,price,coinsOnly:d.has('pure'),note:d.get('note')});modal.close();await refreshStore();toast(approve?'Produto publicado.':'Produto recusado.')}
      catch(e){toast(e.message,true)}
    });
  $('[name=price]').oninput=e=>$('#converted').textContent=reais(Number(e.target.value));
}
function storeAction(a,v,b){
  if(!state.store)return false;
  if(forumAction(a,v,b)||honorsAction(a,v)||frameAction(a,v)||hubAction(a,v)||extrasAction(a,v))return true;
  const p=product(v),error=e=>toast(e.message,true);
  switch(a){
    case 'syncBadges':syncCollection(b);break;
    case 'testPlans':testPlans();break;
    case 'explore':case 'profile':case 'badges':case 'frames':case 'finance':case 'market':case 'plans':case 'wallet':case 'publish':case 'admin':enterShop(a);break;
    case 'sync':refreshStore();break;
    case 'saveListing':saveDraftOffer(sellerValues()).then(ok=>{if(ok)shopView()}).catch(error);break;
    case 'dropDraft':confirmBox('Excluir rascunho','O arquivo do rascunho será removido.',async()=>{delete bank().pendingForm;await save();shopView()});break;
    case 'oldListing':{
      const old=bank().listings[+v];if(!old)break;
      bank().pendingForm={name:old.name,kind:old.kind,info:old.info,file:old.file,filename:old.filename};save();shopView();break;
    }
    case 'withdraw':confirmBox('Retirar envio','O produto sairá da fila de análise.',async()=>{try{await api('withdraw',{id:v});await refreshStore()}catch(e){error(e)}});break;
    case 'review':reviewOffer(session.pending?.find(x=>x.id===v)).catch(error);break;
    case 'inspect':getFile(session.pending.find(x=>x.id===v),true).catch(error);break;
    case 'downloadOffer':getFile(p).catch(error);break;
    case 'earn':redeem(v);break;
    case 'backChat':if(shopTab)exitShop();else msg.focus();break;
    case 'category':
      if(!categories[Number(v)]||isGuest()&&Number(v)>=categories.length-2)break;
      category=categories[Number(v)];
      document.querySelectorAll('#filters button').forEach(el=>el.setAttribute('aria-pressed',el===b));paintCatalog();break;

    case 'detail':detailsOf(p);break;
    case 'likeProduct':
      transact(w=>{w.liked=w.liked.includes(v)?w.liked.filter(x=>x!==v):[...w.liked,v]}).then(ok=>{
        if(ok&&modal.open&&b.isConnected)b.outerHTML=heart(p)
      });break;
    case 'eraseComment':{
      const [k,i]=v.split(':');
      transact(w=>{w.comments[k].splice(+i,1)}).then(ok=>{if(ok)detailsOf(product(k))});break
    }
    case 'buyProduct':checkout(p);break;
    case 'getProduct':{
      if(!entitled(p))break;
      if(p.own){download(p.filename,p.file);break}
      const svg=p.format==='SVG';
      const url=URL.createObjectURL(new Blob([svg?poster(v):objFile(v)],{type:svg?'image/svg+xml':'text/plain'}));
      download('alvynera-'+v+'.'+p.format.toLowerCase(),url);setTimeout(()=>URL.revokeObjectURL(url),30000);break
    }
    case 'install':{
      if(!entitled(p))break;
      const added=p.prompts.filter(([,text])=>!state.prompts.some(q=>q.text===t(text))).map(([name,text])=>({id:id(),name:t(name),text:t(text)}));
      state.prompts.unshift(...added);save().then(ok=>{if(ok){modal.close();exitShop();promptLibrary()}});break
    }
    case 'wall':
      if(entitled(p))transact(w=>{w.wall=w.wall===v?'':v}).then(ok=>{if(ok){modal.close();exitShop()}});break;
    case 'tryPlan':checkout(plans[Number(v)],Number(v));break;
    case 'cancelPlan':confirmBox('Voltar ao gratuito','Os benefícios terminam agora. Não há reembolso de moedas.',async()=>{
      if(await transact(null,{sku:'plan:0',cost:0})){render()}
    });break;
    default:return false;
  }
  return true;
}
