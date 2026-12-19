'use strict';
// The gallery uses a single transparent sheet. The selected cosmetic is reconciled with the server wallet.
let frameFilter='all', framePhoto='', framePending=false, frameExpiry;
const frameTabs={all:'Todas',coins:'Moedas',cash:'Reais',plan:'Assinaturas',mine:'Minhas'};
const activeFrame=()=>{
 if(!session.signed)return null;
 const f=findFrame(wallet().frame);
 return hasFrame(wallet(),f)?f:null;
};
const visibleFrames=()=>frameCatalog.filter(f=>frameFilter==='all'||frameFilter===f.channel||frameFilter==='mine'&&session.signed&&hasFrame(wallet(),f));
const frameClass=f=>'rf'+f.index+(state.frameEffects===false?' still':'');
function frameArt(f,center=''){
 return `<span aria-hidden="true" class="frameArt ${frameClass(f)}">
   ${center?`<span class="frameFace">${center}</span>`:''}
   <span class="frameSprite"></span>
   <span class="frameDust"><i></i><i></i><i></i><i></i></span>
 </span>`;
}
function frameAvatar(img){
 const face=img?`<img src="${esc(img)}" alt="">`:esc(Array.from(user())[0].toUpperCase());
 const f=activeFrame();
 return f?`<span class="avatar wearing">${frameArt(f,face)}</span>`:`<span class="avatar">${face}</span>`
}
function profileFrameLink(){
 const f=activeFrame();
 return `<div class="frameProfile"><div class="flex">${f?frameArt(f):icon('Gem','mint')}<div><b>${t('Molduras de perfil')}</b><small>${t(f?f.name:'Experimente com a sua foto')}</small></div></div>${actionBtn('frames','Molduras','ChevronRight')}</div>`;
}
function planFrameLink(tier){
 const f=frameCatalog.find(x=>x.tier===tier);
 return `<button class="framePlan" data-do="viewFrame" data-v="${f.key}">${frameArt(f)}<span>${t(f.name)}<small>${t('Durante a assinatura')}</small></span></button>`;
}
function framePrice(f){
 if(f.channel==='plan')return `<span class="frameTier">${icon('Crown')}${t(plans[f.tier].title)}</span>`;
 return f.channel==='coins'?`<span class="frameCoin">${coinTag(f.price)} <span>${t('moedas')}</span></span>`:`<span class="frameCash">${reais(f.price)}</span>`
}
function frameCard(f){
 const wearing=activeFrame()===f, owned=session.signed&&hasFrame(wallet(),f);
 return `<button type="button" class="frameCard ${frameClass(f)}" data-do="viewFrame" data-v="${f.key}">
   <span class="frameSky">${frameArt(f)}${owned?`<span class="frameOwned">${icon('Check')}${t(wearing?'Em uso':'Na coleção')}</span>`:''}</span>
   <span class="frameLabel"><b>${t(f.name)}</b><span>${framePrice(f)}${icon('ChevronRight')}</span></span></button>`
}
function framesPage(){
 const items=visibleFrames();
 const prefs=state.frameEffects!==false;
 return `<div class="marketTitle frameHeading"><div><h1>Molduras</h1>
   <p>Veja como ficam no seu perfil antes de escolher.</p></div>
   <button class="frameToggle" data-do="frameMotion" aria-pressed="${prefs}">${icon('Sparkles')}Efeitos<span></span></button></div>
   <div class="frameFilters">${Object.entries(frameTabs).map(([id,label])=>`<button data-do="frameFilter" data-v="${id}" aria-pressed="${frameFilter===id}">${t(label)}</button>`).join('')}</div>
   ${items.length?`<div class="framesGrid">${items.map(frameCard).join('')}</div>`:
    `<div class="frameEmpty">${icon('Gem')}<p>${t(session.signed?'Você ainda não tem molduras.':'Entre para ver suas molduras.')}</p>${session.signed?actionBtn('frameFilter','Ver todas','','all'):openAccount()}</div>`}
   <p class="storeNote">As molduras avulsas ficam na sua coleção. A moldura de cada plano dura enquanto ele estiver ativo.</p>
   ${!config.payments?'<p class="storeNote">As compras em reais ainda estão desativadas.</p>':''}`
}
function clearFramePhoto(){
 if(framePhoto)URL.revokeObjectURL(framePhoto);
 framePhoto='';
}
function bindFrames(){
 const el=$('[data-do="frameMotion"]');
 if(el&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  el.disabled=true;el.setAttribute('aria-pressed','false');el.title=t('Movimento reduzido no aparelho');
 }
}
function frameActionsFor(f){
 if(activeFrame()===f)return actionBtn('equipFrame','Remover moldura','X','','btn');
 if(session.signed&&hasFrame(wallet(),f))return actionBtn('equipFrame','Usar no perfil','Check',f.key,'primary');
 if(f.channel==='plan')return actionBtn('plans','Ver assinaturas','Crown','','primary');
 if(!session.signed)return actionBtn('account','Entrar para comprar','UserRound','','primary');
 return actionBtn('buyFrame',f.channel==='coins'?'Comprar com moedas':'Comprar em reais',f.channel==='coins'?'Coins':'WalletCards',f.key,'primary')
}
function showFrame(f){
 if(!f)return;
 const selection=shopTab==='frames'&&visibleFrames().includes(f)?visibleFrames():frameCatalog;
 const pos=selection.indexOf(f);
 const around=offset=>selection[(pos+offset+selection.length)%selection.length].key;
 const face=framePhoto||state.photo;
 const info=f.channel==='plan'?'Exclusiva deste plano enquanto a assinatura estiver ativa.':f.channel==='cash'?'Compra única em reais. A moldura fica na sua coleção.':'Compra única com moedas. A moldura fica na sua coleção.';
 const unavailable=f.channel==='cash'&&!config.payments&&!hasFrame(wallet(),f);
 const arrow=(offset,ic,label)=>selection.length>1?btn('viewFrame',ic,label,'frameArrow',around(offset)):'<span></span>';
 show(f.name,`<div data-key="${f.key}" class="frameDetail ${frameClass(f)}">
   <div class="frameStage">${arrow(-1,'ChevronLeft','Moldura anterior')}
   ${frameArt(f,face?`<img src="${esc(face)}" alt="">`:logo)}
   ${arrow(1,'ChevronRight','Próxima moldura')}</div>
   <div class="frameTry">${actionBtn('testPhoto',framePhoto?'Trocar foto de teste':'Testar com foto','ImagePlus','','btn')}
     ${framePhoto?btn('clearTest','Trash2','Retirar foto de teste'):''}
     <input type="file" id="previewFace" hidden accept="image/jpeg,image/png,image/webp"></div>
   <small>A foto de teste fica só nesta prévia.</small>
   <div class="framePurchase"><div>${framePrice(f)}${frameActionsFor(f)}</div>
   <p>${t(info)}</p>${unavailable?'<small>As compras em reais ainda estão desativadas.</small>':''}</div>
 </div>`);
 const file=$('#previewFace');
 file.onchange=async()=>{
   const pic=file.files[0];if(!pic)return;
   if(!['image/png','image/jpeg','image/webp'].includes(pic.type)||pic.size>5*1024*1024)return toast('Use uma foto JPG, PNG ou WebP de até 5 MB.',true);
   const url=URL.createObjectURL(pic);
   try{
     const image=new Image();image.src=url;await image.decode();
     if(!file.isConnected||!modal.open){URL.revokeObjectURL(url);return}
     clearFramePhoto();framePhoto=url;showFrame(f)
   }catch{URL.revokeObjectURL(url);toast('Não foi possível abrir a imagem.',true)}
 };
 modal.onclose=clearFramePhoto;
}
function frameTimer(){
 clearTimeout(frameExpiry);
 if(!session.signed||!wallet().plan||wallet().expires<=Date.now())return;
 frameExpiry=setTimeout(()=>{
   if(wallet().expires>Date.now()){frameTimer();return}
   if(unlocking)return;
   side();header();if(shopTab==='frames'||shopTab==='plans'||shopTab==='account')shopView();
   if(modal.open&&modal.querySelector('.frameDetail,.photoRow'))modal.close();
 },Math.min(2147483647,wallet().expires-Date.now()+50));
}
async function equipFrame(key){
 if(framePending||!gate())return;
 framePending=true;
 try{
   const result=await api('frame',{key});
   if(!session.signed)return;
   session.wallet=result.wallet;
   modal.close();side();if(shopTab)shopView();
   toast(key?'Moldura aplicada.':'Moldura removida.');
 }catch(err){toast(err.message,true)}finally{framePending=false}
}
function frameAction(a,v){
 switch(a){
 case 'frameFilter':
   if(Object.hasOwn(frameTabs,v)){frameFilter=v;shopView();$('[data-do="frameFilter"][aria-pressed="true"]')?.focus({preventScroll:true})}
   break;
 case 'frameMotion':
   state.frameEffects=state.frameEffects===false;save();side();shopView();$('[data-do="frameMotion"]')?.focus({preventScroll:true});break;
 case 'viewFrame':showFrame(findFrame(v));break;
 case 'testPhoto':$('#previewFace')?.click();break;
 case 'clearTest':clearFramePhoto();showFrame(findFrame($('.frameDetail')?.dataset.key));break;
 case 'equipFrame':equipFrame(v);break;
 case 'buyFrame':{
   const f=findFrame(v);
   if(!f||f.channel==='plan'||hasFrame(wallet(),f))break;
   clearFramePhoto();
   payChoice({sku:'buy:'+v,title:t(f.name),cost:f.price,only:f.channel==='coins',cashOnly:f.channel==='cash'});break
 }
 default:return false;
 }
 return true;
}
