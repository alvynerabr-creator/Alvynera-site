'use strict';
let shopTab='',category='Tudo',term='',shopBusy=false,modeFilter='all';
const siteOrigin='https://alvynera-aurora.duskybard1024.chatgpt.site';
const onSite=location.origin===siteOrigin;
const onGithub=location.hostname.endsWith('.github.io');
const online=onSite||onGithub;
let session={signed:false},community=[],catalogError=false,accountError=false;
const bank=()=>state.store;
const wallet=()=>session.signed?session.wallet:bank();
const planId=()=>wallet().expires>Date.now()?wallet().plan:0;
const planNow=()=>plans[planId()];
const dateString=ms=>new Date(ms).toLocaleDateString(state.lang);
const num=v=>Number(v).toLocaleString('pt-BR');
const reais=v=>'R$ '+(v/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const coinTag=v=>`<span class="coins">${icon('Coins')}${num(v)}</span>`;
const allItems=()=>[...catalog,...community];
const product=k=>allItems().find(p=>p.key===k);
const entitled=p=>p.mine||wallet().items.includes(p.key)||!!(p.minPlan&&planId()>=p.minPlan&&!p.coinsOnly);
const categories=['Tudo',...offerKinds,'Curtidos','Meus itens'];
const shopLinks={market:'#loja',wallet:'#moedas',plans:'#planos',publish:'#publicar',admin:'#admin'};
const loginLink=returnTo=>`<a class="primary" target="_top" href="/signin-with-chatgpt?return_to=${encodeURIComponent('/'+returnTo)}">Entrar com ChatGPT</a>`;
const external=(section,label)=>`<a class="primary" target="_top" href="${siteOrigin}/${section}">${label} ${icon('ArrowRight')}</a>`;
function initStore(){
  state.store??={balance:500,items:[],liked:[],comments:{},listings:[],plan:0,expires:0,wall:'',ledger:[{title:'Boas-vindas',at:Date.now(),amount:500}],economy:2};
  const w=bank();
  if(!w.economy){
    w.plan=[0,2,5][w.plan]||0;
    if(w.balance<500){const extra=500-w.balance;w.balance+=extra;w.ledger.unshift({title:'Bônus de atualização',amount:extra,at:Date.now()})}
    w.economy=2;
  }
  w.goals??={};
  if(online)refreshStore();
}
async function api(path,data){
  const form=data instanceof FormData;
  const res=await fetch(siteOrigin+'/api/'+path,{method:data?'POST':'GET',credentials:onSite?'same-origin':'omit',cache:'no-store',
    headers:data?{'X-Alvynera':'1',...(form?{}:{'Content-Type':'application/json'})}:{},
    body:data?(form?data:JSON.stringify(data)):undefined});
  const value=await res.json();
  if(!res.ok)throw Error(value.error||'Falha na conexão.');
  return value;
}
async function refreshStore(){
  await Promise.all([
    onSite?api('me').then(v=>{session=v;accountError=false}).catch(()=>{accountError=true}):null,
    api('catalog').then(({products})=>{catalogError=false;community=products.map(p=>({...p,key:p.id,format:p.kind==='Prompts'?'Prompt':p.kind,remote:true}))}).catch(()=>{catalogError=true})
  ]);
  for(const p of community)p.mine=session.mine?.some(m=>m.id===p.id);
  if(unlocking)return;
  applyPlan();side();header();
  if(shopTab&&!$('#sellerForm')?.matches(':focus-within')&&!$('#sellerForm')?.dataset.dirty)shopView();
}
function applyPlan(){
  const limit=planNow().limit;
  if(state.usage.day!==dayKey())state.usage={limit,left:limit,day:dayKey()};
  state.usage.left=Math.max(0,limit-(state.usage.limit-state.usage.left));state.usage.limit=limit;
  const wall=bank().wall;
  if(['moon','dunes'].includes(wall)&&entitled(product(wall))){
    $('main').style.backgroundImage='url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(poster(wall))+'")';
  }else $('main').style.removeProperty('background-image');
}
function openSection(){
  const key=Object.keys(shopLinks).find(k=>shopLinks[k]===location.hash);
  if(key)enterShop(key);else exitShop()
}
window.addEventListener('hashchange',()=>{if(!unlocking&&state.store)openSection()});
function setSection(url){try{history.replaceState(null,'',url||location.pathname+location.search)}catch{}}
function exitShop(){
  if(!shopTab)return;
  document.title='Alvynera — Chat';setSection('');shopTab='';$('#market').hidden=true;$('#market').replaceChildren();$('#top').hidden=false;$('#stage').hidden=false;
  $('main').classList.toggle('reading',!!current);side();header();resize();
}
function enterShop(tab){
  if(rec)return toast('Finalize o áudio primeiro.',true);
  leaveDraft();modal.close();app.classList.remove('open');shopTab=tab;setSection(shopLinks[tab]);
  $('#market').hidden=false;$('#top').hidden=true;$('#stage').hidden=true;$('main').classList.add('reading');
  side();shopView();$('#market').scrollTop=0;
}
function shopView(){
  const names={market:'Loja',plans:'Assinaturas',wallet:'Moedas',publish:'Publicar',admin:'Análise'};
  const tab=(k,ic)=>`<button class="${shopTab===k?'active':''}" data-do="${k}">${icon(ic)}${names[k]}</button>`;
  document.title='Alvynera — '+t(names[shopTab]);
  html($('#market'),`<div class="marketBar">
     <button data-do="backChat" class="backChat">${icon('ArrowLeft')}Chat</button>
     <div class="spacer"></div><small>${session.signed?'Conta':'Visitante'} · ${t('Teste')}</small>
     <button class="value" data-do="wallet" aria-label="${t('Moedas')} · ${wallet().balance}">${coinTag(wallet().balance)}</button>
     </div><div class="storePage"><div class="marketTabs">${tab('market','Store')}${tab('plans','Crown')}${tab('wallet','Coins')}${tab('publish','Upload')}${session.admin?tab('admin','ShieldCheck'):''}</div>
     ${accountError?'<div class="notice">Falha ao carregar a conta. <button class="link" data-do="sync">Tentar de novo</button></div>':''}
     ${({market:shopHome,plans:planPage,wallet:walletPage,publish:publishPage,admin:adminPage})[shopTab]()}
     </div>`);
  if(shopTab==='market'){
    $('#shopSearch').oninput=e=>{term=e.target.value;paintCatalog()};paintCatalog();
  }
  if(shopTab==='publish')bindSeller();
}
function shopHome(){
  return `<div class="marketTitle"><div><h1>Loja</h1><p>Itens avulsos para usar com qualquer plano.</p></div>
     <button class="primary" data-do="publish">${icon('Plus')}Publicar produto</button></div>
     <div class="shopTools"><div class="searchGoods">${icon('Search')}<input data-raw type="search" id="shopSearch" placeholder="${t('Buscar na loja')}" aria-label="${t('Buscar na loja')}" value="${esc(term)}"></div>
     <select id="currencyFilter" aria-label="${t('Forma de pagamento')}">${[['all','Todos os preços'],['pure','Só moedas'],['both','Reais ou moedas'],['free','Grátis']].map(([v,l])=>`<option value="${v}" ${modeFilter===v?'selected':''}>${t(l)}</option>`).join('')}</select></div>
     <div id="filters">${categories.map((c,i)=>`<button data-do="category" data-v="${i}" aria-pressed="${category===c}">${t(c)}</button>`).join('')}</div>
     <p class="storeNote">Preços em reais são referências. Apenas moedas de teste estão ativas.</p>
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
  const liked=bank().liked.includes(p.key);
  return `<button class="heart icon" data-do="likeProduct" data-v="${p.key}" aria-label="${t(liked?'Descurtir':'Curtir')}" aria-pressed="${liked}">${icon('Heart')}</button>`;
}
function paintCatalog(){
  const q=term.toLowerCase().trim().normalize('NFD').replace(/\p{M}/gu,'');
  $('#currencyFilter').onchange=e=>{modeFilter=e.target.value;paintCatalog()};
  const shown=allItems().filter(p=>modeFilter==='all'||modeFilter==='pure'&&p.coinsOnly||modeFilter==='both'&&p.price&&!p.coinsOnly||modeFilter==='free'&&!p.price).filter(p=>(category==='Tudo'||category===p.kind||category==='Curtidos'&&bank().liked.includes(p.key)||category==='Meus itens'&&entitled(p))&&[t(p.name),t(p.kind),p.format].join(' ').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').includes(q));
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
      ${!owned?action('buyProduct',p.price?'Comprar com moedas':'Obter','ShoppingBag'):p.remote?action('downloadOffer',p.kind==='Prompts'?'Adicionar aos prompts':'Baixar','Download'):p.prompts?action('install','Adicionar aos prompts','BookMarked'):action('getProduct','Baixar','Download')}
      ${owned&&!p.own&&p.format==='SVG'?action('wall',bank().wall===k?'Restaurar fundo':'Usar no chat','Image','btn'):''}
      ${!owned&&!p.coinsOnly&&p.price?'<small>Pagamento em reais indisponível.</small>':''}</div>
    </div></div>
    <div class="line"></div>
    <div class="flex"><b>Comentários</b><small>${comments.length}</small></div>
    <small>Visíveis apenas neste navegador.</small>
    ${comments.map((c,i)=>`<div class="row"><div data-raw><small>${esc(c.name)} · ${dateString(c.at)}</small><p>${esc(c.text)}</p></div>${btn('eraseComment','Trash2','Excluir comentário','icon',k+':'+i)}</div>`).join('')}
    <form class="flex" id="addComment"><input type="text" name="comment" required maxlength="400" placeholder="${t('Escreva um comentário')}" aria-label="${t('Escreva um comentário')}"><button type="submit" class="primary" aria-label="${t('Comentar')}">${icon('Send')}</button></form>
   </div>`,true);
  if($('#rotation'))$('#rotation').oninput=e=>$('#productArt').innerHTML=modelSVG(k,+e.target.value*Math.PI/180);
  submit=async data=>{
    const text=data.get('comment').trim();
    if(!text)return toast('Preencha os campos.',true);
    if(await transact(w=>{(w.comments[k]??=[]).push({name:user(),at:Date.now(),text})})){
      detailsOf(p);modal.scrollTop=modal.scrollHeight
    }
  };
}
function planPage(){
  const active=planId();
  return `<div class="marketTitle"><div><h1>Assinaturas</h1><p>30 dias de acesso. Escolha uma forma de pagamento, sem misturar saldos.</p></div></div>
    <div class="notice">${icon('Info')}<span>Os modelos estão offline. As cotas são simuladas. Recomendamos continuar no plano gratuito por enquanto.</span></div>
    <div class="plansGrid">${plans.map((p,i)=>`<div class="planBox level${i} ${active===i?'currentPlan':''}">
     <div class="flex">${icon(p.icon)}<h3>${t(p.title)}</h3></div>
     <div class="planAmount">${priceBlock(p)}</div>
     <b>${num(p.limit)} ${t('mensagens por dia')}</b>
     <p>${t(p.bonus)}</p>
     <div class="spacer"></div>
     ${i===active?`<b class="mint">Plano atual</b>${active?`<small>${t('Até')} ${dateString(wallet().expires)}</small>`:''}`:
     i===0?'<button data-do="cancelPlan" class="btn">Voltar ao gratuito</button>':
     i<active?'<small>Disponível após o plano atual</small>':
     `<button class="primary" data-do="tryPlan" data-v="${i}">${icon('Coins')}Usar moedas</button>`}
     </div>`).join('')}</div>
     <p class="storeNote">Preços em reais são referências. Apenas moedas de teste estão ativas.</p>
     <p class="storeNote">A cota renova à meia-noite de Brasília. Itens de criadores e exclusivos em moedas são vendidos à parte. Sem renovação automática.</p>`;
}
function missionDone(id){
  return wallet().ledger.some(x=>x.ref==='reward:'+dayKey()+':'+id)||id==='daily'&&wallet().daily===dayKey();
}
function walletPage(){
  const w=wallet();
  return `<div class="marketTitle"><div><h1>Moedas</h1><p>100 moedas equivalem a R$ 1,00 na loja. Saldo de teste, sem saque.</p></div></div>
    <div class="balance"><div><span>Saldo disponível</span><div>${coinTag(w.balance)}</div></div>
    <div><b>${reais(w.balance)}</b><small class="block">Equivalência na loja</small></div></div>
    ${!session.signed?`<div class="notice guestNotice"><span>O saldo de visitante fica neste navegador. A conta online tem carteira separada.</span>${onSite?loginLink('#moedas'):external('#moedas','Carteira online')}</div>`:''}
    <h3>Ganhar moedas</h3>
    <div class="ledger missions">${missions.map(m=>{
      const ready=m.id==='daily'||bank().goals[m.id]===dayKey(),done=missionDone(m.id);
      return `<div class="row"><div class="flex">${icon(m.icon,'mint')}<span>${t(m.name)}<small>+${m.amount} ${t('moedas por dia')}</small></span></div>
      <button class="${ready&&!done?'primary':'btn'}" data-do="earn" data-v="${m.id}" ${done?'disabled':''}>${done?'Recebido':ready?'Resgatar':'Fazer agora'}</button></div>`
    }).join('')}
    <div class="row"><div class="flex">${icon('Store','mint')}<span>Vender produtos<small>Receba moedas de teste nas vendas da sua conta.</small></span></div><button class="btn" data-do="publish">Publicar</button></div></div>
    <p class="storeNote">Até 180 moedas por dia nas três missões. A contagem reinicia à meia-noite de Brasília.</p>
    <h3>Extrato</h3>
    <div class="ledger">${w.ledger.map(tx=>`<div class="row"><div class="fit"><b class="block fit" data-raw>${esc(t(tx.title))}</b><small>${new Date(tx.at).toLocaleString(state.lang)}</small></div><b class="${tx.amount>=0?'mint':'muted'}">${tx.amount>=0?'+':''}${num(tx.amount)}</b></div>`).join('')}
    ${session.signed?'<div class="row"><b>Boas-vindas</b><b class="mint">+500</b></div>':''}</div>`;
}
function goal(key){
  if(bank().goals[key]===dayKey())return;
  bank().goals[key]=dayKey();
  if(!missionDone(key))toast('Missão concluída. Resgate suas moedas na carteira.');
}
async function transact(change,event){
  if(shopBusy)return false;
  shopBusy=true;
  const prev=bank();
  try{
    if(event&&session.signed){
      session.wallet=(await api('event',event)).wallet;
    }else{
      const next=structuredClone(prev);
      if(change(next)===false||next.balance<0)return false;
      state.store=next;
      if(!await save()){state.store=prev;return false}
    }
    applyPlan();header();side();if(shopTab)shopView();return true;
  }catch(e){toast(e.message,true);return false}finally{shopBusy=false}
}
function redeem(id){
  const m=missions.find(x=>x.id===id);
  if(!m||missionDone(id))return;
  if(id!=='daily'&&bank().goals[id]!==dayKey()){
    exitShop();if(id==='prompt')editPrompt();else contextEditor();return;
  }
  transact(w=>{
    if(missionDone(id))return false;
    w.balance+=m.amount;w.ledger.unshift({ref:'reward:'+dayKey()+':'+id,title:m.name,amount:m.amount,at:Date.now()});
  },{type:'reward',mission:id});
}
function checkout(p,tier=0){
  if(p.remote&&!session.signed){
    show('Conta online',`<div class="content"><p>Entre na loja online para comprar itens de criadores.</p><div class="foot">${onSite?loginLink('#loja'):external('#loja','Loja online')}</div></div>`);return
  }
  const price=tier?upgrade(planId(),wallet().expires,tier,Date.now()):p.price,title=p.remote?p.name:t(tier?p.title:p.name);
  if(price>wallet().balance){
    show('Saldo insuficiente',`<div class="content"><b data-raw>${esc(title)}</b><div class="row"><span>Preço</span>${coinTag(price)}</div><div class="row"><span>Faltam moedas</span>${coinTag(price-wallet().balance)}</div><div class="foot"><button class="primary" data-do="wallet">Ganhar moedas</button></div></div>`);return;
  }
  form(tier?'Testar plano':'Confirmar compra',`<div class="row"><b data-raw>${esc(title)}</b>${coinTag(price)}</div>
    ${tier&&p.price>price?`<div class="row"><span>Crédito pelo tempo restante</span>${coinTag(p.price-price)}</div>`:''}
    <div class="row"><span>Saldo após a compra</span>${coinTag(wallet().balance-price)}</div>
    <p>Apenas moedas de teste. Sem cobrança em reais.</p>
    ${tier?'<p>O plano substitui o atual por 30 dias, sem reembolso de moedas. O acesso aos itens incluídos termina com o plano.</p>':''}`,
    'Confirmar',async()=>{
      const ok=await transact(w=>{
        if(tier?planId()>=tier:entitled(p))return false;
        w.balance-=price;w.ledger.unshift({title:tier?p.title:p.name,amount:-price,at:Date.now()});
        if(tier){w.plan=tier;w.expires=Date.now()+period}
        else w.items.push(p.key);
      },{type:tier?'plan':'buy',key:p.key,tier,cost:price});
      if(!ok)return;
      modal.close();if(tier){previewQuota=null;render();toast('Plano de teste ativado.')}else detailsOf(p);
    });
}

function publishPage(){
  const gate=onGithub?external('#publicar','Abrir envio online'):onSite&&!session.signed?loginLink('#publicar'):'';
  const draft=bank().pendingForm;
  const history=session.mine||[];
  return `<div class="marketTitle"><div><h1>Publicar produto</h1><p>Envie o produto para análise. O administrador define o preço e libera a venda.</p></div></div>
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
    ${session.admin?'<button class="primary" data-do="admin">Analisar produtos</button>':''}
    </div></div>`
}
function offerEntry(p,admin){
  const status=({pending:'Em análise',approved:'Publicado',rejected:'Recusado',withdrawn:'Retirado'})[p.status]||'Em análise';
  return `<div class="offerEntry"><b data-raw>${esc(p.name)}</b><small>${t(p.kind)} · ${t(status)}</small>
    ${p.note?`<p data-raw>${esc(p.note)}</p>`:''}
    ${p.status==='approved'?priceBlock(p):''}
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
        if(await saveDraftOffer(item)){shopView();report('Rascunho salvo. Entre com ChatGPT para enviar.');$('#market').scrollTop=0}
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
  transferWindow=window.open(siteOrigin+'/#publicar','_blank');
  $('#sendStatus').textContent=t(transferWindow?'Aguardando o envio online…':'Permita abrir a loja online ou use o link no topo.');
}
function requestTransfer(){
  if(onSite&&window.opener&&location.hash==='#publicar')window.opener.postMessage({action:'ready'},'https://alvynerabr-creator.github.io');
}
window.addEventListener('message',async e=>{
  if(onGithub&&transferData&&e.source===transferWindow&&e.origin===siteOrigin&&e.data?.action==='ready'){
    transferWindow.postMessage({action:'listing',item:transferData},siteOrigin);transferData=null;
    if($('#sendStatus'))$('#sendStatus').textContent=t('Continue na aba da loja online.');return;
  }
  if(!onSite||e.origin!=='https://alvynerabr-creator.github.io'||!window.opener||e.source!==window.opener||e.data?.action!=='listing'||shopTab!=='publish')return;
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
  if(!session.signed)return `<div class="notice guestNotice"><span>Entre com a conta administradora.</span>${loginLink('#admin')}</div>`;
  if(!session.admin)return '<div class="notice">Acesso restrito à administração.</div>';
  return `<div class="marketTitle"><div><h1>Análise</h1><p>Preço manual enquanto o leitor de IA estiver offline.</p></div><button class="btn" data-do="sync">Atualizar</button></div>
   <div class="surface">${session.pending.map(p=>offerEntry(p,true)).join('')||'<p>Nenhum produto em análise.</p>'}</div>`;
}
async function getFile(p,inspect=false){
  const res=await fetch('/api/file?id='+encodeURIComponent(p.id||p.key),{cache:'no-store'});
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
  if(!session.admin||!p)return;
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
  const p=product(v),error=e=>toast(e.message,true);
  switch(a){
    case 'market':case 'plans':case 'wallet':case 'publish':case 'admin':enterShop(a);break;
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
    case 'backChat':exitShop();render();break;
    case 'category':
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
      if(await transact(w=>{w.plan=0;w.expires=0;w.ledger.unshift({title:'Voltar ao gratuito',amount:0,at:Date.now()})},{type:'plan',tier:0,cost:0})){previewQuota=null;render()}
    });break;
    default:return false;
  }
  return true;
}
