'use strict';
// Device-local sandbox only. No checkout, transferable currency or remote listings.
let shopTab='',category='Tudo',term='',shopBusy=false;
const plans=[
  {title:'Gratuito',limit:60,price:0,icon:'UserRound',bonus:'Chat, arquivos e prompts'},
  {title:'Plus',limit:180,price:150,icon:'Sparkles',bonus:'Pacotes de prompts incluídos'},
  {title:'Aurora',limit:500,price:300,icon:'Crown',bonus:'Todo o catálogo da Alvynera incluído'}
];
function initStore(){
  state.store??={balance:200,items:[],liked:[],comments:{},listings:[],plan:0,expires:0,daily:'',wall:'',ledger:[{title:'Boas-vindas',at:Date.now(),amount:200}]};
}
const bank=()=>state.store;
const planId=()=>bank().expires>Date.now()?bank().plan:0;
const planNow=()=>plans[planId()];
const dateString=ms=>new Date(ms).toLocaleDateString(state.lang);
const coinTag=v=>`<span class="coins">${icon('Coins')}${v}</span>`;
function applyPlan(){
  const limit=planNow().limit;
  state.usage.left=Math.max(0,limit-(state.usage.limit-state.usage.left));state.usage.limit=limit;
  const wall=bank().wall;
  if(['moon','dunes'].includes(wall)&&entitled(product(wall))){
    $('main').style.backgroundImage='url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(poster(wall))+'")';
  }else $('main').style.removeProperty('background-image');
}
const allItems=()=>[...bank().listings,...catalog];
const product=k=>allItems().find(p=>p.key===k);
const entitled=p=>p.own||bank().items.includes(p.key)||planId()===2||planId()===1&&!!p.prompts;
const dayKey=()=>new Date().toLocaleDateString('sv-SE');
const categories=['Tudo','Modelos 3D','Ilustrações','Prompts','Outros','Curtidos','Meus itens'];
const shopLinks={market:'#loja',wallet:'#moedas',plans:'#planos'};
function openSection(){
  const key=Object.keys(shopLinks).find(k=>shopLinks[k]===location.hash);
  if(key)enterShop(key);else exitShop();
}
window.addEventListener('hashchange',()=>{if(!unlocking&&state.store)openSection()});
function setSection(url){
  try{history.replaceState(null,'',url||location.pathname+location.search)}catch{}
}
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
  const m=$('#market');
  const names={market:'Loja',plans:'Assinaturas',wallet:'Moedas'};
  const tab=(k,ic)=>`<button class="${shopTab===k?'active':''}" data-do="${k}">${icon(ic)}${names[k]}</button>`;
  document.title='Alvynera — '+t(names[shopTab]);
  html(m,`<div class="marketBar">
     <button data-do="backChat" class="backChat">${icon('ArrowLeft')}Chat</button>
     <div class="spacer"></div><button class="value" data-do="wallet" aria-label="${t('Moedas')} · ${bank().balance}">${coinTag(bank().balance)}</button>
     </div><div class="storePage"><div class="marketTabs">${tab('market','Store')}${tab('plans','Crown')}${tab('wallet','Coins')}</div>
     ${shopTab==='market'?shopHome():shopTab==='plans'?planPage():walletPage()}
     </div>`);
  if(shopTab==='market'){
    $('#shopSearch').oninput=e=>{term=e.target.value;paintCatalog()};paintCatalog();
  }
}
function shopHome(){
  return `<div class="marketTitle"><div><h1>Loja</h1><p>Vitrine de teste neste navegador. Sem dinheiro real.</p></div>
     <button class="primary" data-do="listProduct">${icon('Plus')}Vender</button></div>
     <div class="searchGoods">${icon('Search')}<input data-raw type="search" id="shopSearch" placeholder="${t('Buscar na loja')}" aria-label="${t('Buscar na loja')}" value="${esc(term)}"></div>
     <div id="filters">${categories.map((c,i)=>`<button data-do="category" data-v="${i}" aria-pressed="${category===c}">${t(c)}</button>`).join('')}</div>
     <div id="goods"></div>`;
}
function artwork(p,detail=false){
  const k=p.key;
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
  const shown=allItems().filter(p=>(category==='Tudo'||category===p.kind||category==='Curtidos'&&bank().liked.includes(p.key)||category==='Meus itens'&&entitled(p))&&[t(p.name),t(p.kind),p.format].join(' ').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').includes(q));
  html($('#goods'),shown.map(p=>`<article class="goodsCard">
     <button data-do="detail" data-v="${p.key}" class="openGoods">
      <div class="picture ${p.own?'own':p.key}">${artwork(p)}<span class="format">${esc(p.format)}</span></div>
      <div class="goodsInfo"><span class="fit"><small>${t(p.kind)}</small><b class="block fit" data-raw>${esc(p.own?p.name:t(p.name))}</b></span>
      ${p.own?coinTag(p.price):entitled(p)?icon('CircleCheck','mint'):p.price?coinTag(p.price):'<small class="mint">Grátis</small>'}</div>
     </button>${heart(p)}
    </article>`).join('')||'<p class="emptyGoods">Nenhum produto encontrado.</p>');
}

function detailsOf(p){
  const k=p.key,owned=entitled(p),comments=bank().comments[k]||[];
  const action=(key,label,ic,cls='primary')=>`<button class="${cls}" data-do="${key}" data-v="${k}">${icon(ic)}${label}</button>`;
  const seller=p.own?user():'Alvynera';
  show(p.own?p.name:t(p.name),`<div class="content">
    <div class="detailGrid"><div>
     <div class="picture large ${p.own?'own':k}" id="productArt">${artwork(p,true)}</div>
     ${p.format==='OBJ'&&!p.own?`<label class="rotate">${icon('RotateCcw')}Girar modelo<input aria-label="${t('Girar modelo')}" type="range" min="0" max="360" value="34" id="rotation"></label>`:''}
    </div>
    <div class="details">
      <div class="flex"><small data-raw>${esc(seller)} · ${esc(p.format)}</small><div class="spacer"></div>${heart(p)}</div>
      <p data-raw>${esc(p.own?p.info:t(p.info))}</p>
      ${p.own?`<small class="block fit" data-raw>${esc(p.filename)}</small><small>Anúncio local. Só você pode ver este item.</small>`:''}
      <div class="buyRow">${p.price?coinTag(p.price):'<b>Grátis</b>'}
      ${!owned?action('buyProduct',p.price?'Comprar':'Obter','ShoppingBag'):p.prompts?action('install','Adicionar aos prompts','BookMarked'):action('getProduct','Baixar','Download')}
      ${owned&&!p.own&&p.format==='SVG'?action('wall',bank().wall===k?'Restaurar fundo':'Usar no chat','Image','btn'):''}
      ${p.own?action('removeListing','Remover anúncio','Trash2','btn danger'):''}</div>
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
  return `<div class="marketTitle"><div><h1>Assinaturas</h1><p>Teste por 30 dias com moedas locais. Sem cobrança ou renovação automática.</p></div></div>
    <div class="notice">${icon('Info')}<span>Os modelos estão offline. As cotas são simuladas. Recomendamos continuar no plano gratuito por enquanto.</span></div>
    <div class="plansGrid">${plans.map((p,i)=>`<div class="planBox ${active===i?'currentPlan':''}">
     <div class="flex">${icon(p.icon,'mint')}<h3>${t(p.title)}</h3></div>
     <div class="planAmount">${coinTag(p.price)}<small>/ 30 dias</small></div>
     <p>${p.limit} ${t('mensagens de teste')}</p>
     <p>${t(p.bonus)}</p>
     <div class="spacer"></div>
     ${i===active?`<b class="mint">Plano atual</b>${active?`<small>${t('Até')} ${dateString(bank().expires)}</small>`:''}`:
     i===0?'<button data-do="cancelPlan" class="btn">Voltar ao gratuito</button>':
     `<button class="primary" data-do="tryPlan" data-v="${i}">Testar plano</button>`}
     </div>`).join('')}</div>`;
}
function walletPage(){
  const w=bank();
  return `<div class="marketTitle"><div><h1>Moedas</h1><p>Saldo de teste neste navegador. Sem valor em dinheiro, saque ou transferência.</p></div></div>
    <div class="balance"><div><span>Saldo disponível</span><div>${coinTag(w.balance)}</div></div>
    <button class="primary" data-do="daily" ${w.daily===dayKey()?'disabled':''}>${w.daily===dayKey()?'Bônus já recebido':'Receber bônus diário'} ${coinTag(50)}</button></div>
    <h3>Extrato</h3>
    <div class="ledger">${w.ledger.map(tx=>`<div class="row"><div class="fit"><b class="block fit" data-raw>${esc(t(tx.title))}</b><small>${new Date(tx.at).toLocaleString(state.lang)}</small></div><b class="${tx.amount>=0?'mint':'muted'}">${tx.amount>=0?'+':''}${tx.amount}</b></div>`).join('')}</div>`;
}
async function transact(change){
  if(shopBusy)return false;
  shopBusy=true;
  const prev=bank(),next=structuredClone(prev);
  try{
    if(change(next)===false||next.balance<0)return false;
    state.store=next;
    if(!await save()){state.store=prev;return false}
    applyPlan();header();side();if(shopTab)shopView();return true;
  }finally{shopBusy=false}
}
function checkout(p,tier=0){
  const price=p.price,title=t(tier?p.title:p.name);
  if(price>bank().balance){
    show('Saldo insuficiente',`<div class="content"><p>${t('Faltam moedas')} · ${price-bank().balance}</p><div class="foot"><button class="primary" data-do="wallet">Moedas</button></div></div>`);return;
  }
  form(tier?'Testar plano':'Confirmar compra',`<div class="row"><b data-raw>${esc(title)}</b>${coinTag(price)}</div>
    <div class="row"><span>Saldo após a compra</span>${coinTag(bank().balance-price)}</div>
    <p>Simulação local. Nenhum valor será cobrado em dinheiro.</p>
    ${tier?'<p>O plano substitui o atual por 30 dias, sem reembolso de moedas. O acesso aos itens incluídos termina com o plano.</p>':''}`,
    'Confirmar',async()=>{
      const ok=await transact(w=>{
        if(tier?planId()===tier:entitled(p))return false;
        w.balance-=price;w.ledger.unshift({title:tier?p.title:p.name,amount:-price,at:Date.now()});
        if(tier){w.plan=tier;w.expires=Date.now()+30*86400000}
        else w.items.push(p.key);
      });
      if(!ok)return;
      modal.close();if(tier){previewQuota=null;render();toast('Plano de teste ativado.')}else detailsOf(p);
    });
}

function listingForm(){
  const types='.obj,.glb,.gltf,.fbx,.stl,.blend,.png,.webp,.jpg,.jpeg,.pdf,.txt,.md,.zip';
  form('Vender',`<p>Anúncio local. Só você pode ver este item.</p>
   <label>Título<input name="name" required maxlength="60" autofocus></label>
   <label>Descrição<textarea required rows="3" name="info" maxlength="600"></textarea></label>
   <label>Categoria<select name="kind">${categories.slice(1,5).map((c,i)=>`<option value="${i+1}">${t(c)}</option>`).join('')}</select></label>
   <label>Preço em moedas<input name="price" type="number" min="0" max="99999" step="1" required value="50"></label>
   <label>Arquivo digital<input type="file" name="file" required accept="${types}"></label>
   <small>OBJ, GLB, GLTF, FBX, STL, BLEND, PNG, WEBP, JPG, PDF, TXT, MD, ZIP · 5 MB</small>`,'Salvar anúncio',async data=>{
    const f=data.get('file'),price=Number(data.get('price')),name=data.get('name').trim(),info=data.get('info').trim(),kind=categories[Number(data.get('kind'))];
    if(!name||!info||!Number.isInteger(price)||price<0||price>99999)return toast('Preencha os campos.',true);
    if(f.size>maxFile||!f.size)return toast('O arquivo deve ter conteúdo e até 5 MB.',true);
    const ext=f.name.split('.').pop().toLowerCase();
    if(!types.split(',').includes('.'+ext)||!f.name.includes('.'))return toast('Formato de arquivo incompatível.',true);
    const image=/^(png|jpg|jpeg|webp)$/.test(ext);
    const type=image?'image/'+(ext==='jpg'?'jpeg':ext):'application/octet-stream';
    let file;
    try{if(image)(await createImageBitmap(f)).close();file=await readURL(f.slice(0,f.size,type))}
    catch{return toast('Erro ao ler o arquivo.',true)}
    const p={own:true,key:id(),image,name,info,filename:f.name,file,price,kind,format:ext.toUpperCase()};
    if(await transact(w=>{w.listings.unshift(p)})){
      term='';category='Tudo';shopView();detailsOf(p);
    }
  })
}
function storeAction(a,v,b){
  if(!state.store)return false;
  const p=product(v);
  switch(a){
    case 'market':case 'plans':case 'wallet':enterShop(a);break;
    case 'backChat':exitShop();render();break;
    case 'category':
      category=categories[Number(v)];
      document.querySelectorAll('#filters button').forEach(el=>el.setAttribute('aria-pressed',el===b));paintCatalog();break;
    case 'listProduct':listingForm();break;
    case 'removeListing':
      confirmBox('Remover anúncio','O arquivo e os comentários deste anúncio serão excluídos.',async()=>{
        await transact(w=>{w.listings=w.listings.filter(o=>o.key!==v);w.liked=w.liked.filter(k=>k!==v);delete w.comments[v]})
      });break;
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
    case 'daily':
      transact(w=>{if(w.daily===dayKey())return false;w.daily=dayKey();w.balance+=50;w.ledger.unshift({title:'Bônus diário',amount:50,at:Date.now()})});break;
    case 'tryPlan':checkout(plans[Number(v)],Number(v));break;
    case 'cancelPlan':confirmBox('Voltar ao gratuito','Os benefícios terminam agora. Não há reembolso de moedas.',async()=>{
      if(await transact(w=>{w.plan=0;w.expires=0;w.ledger.unshift({title:'Voltar ao gratuito',amount:0,at:Date.now()})})){previewQuota=null;render()}
    });break;
    default:return false;
  }
  return true;
}

