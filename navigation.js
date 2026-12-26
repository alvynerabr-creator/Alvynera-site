'use strict';
// Both navigation and direct links use the same list of public destinations.
const publicPages = new Set(['login','plans','pulse','explore']);
const publicActions = new Set([
  'backChat','explore','plans','pulse','account','login','google','microsoft','sync',
  'close','dismiss','new','start','send','copy','editMessage','revision','reuse','guestInfo'
]);
const collectionPages = ['achievements','badges','titles'];
const inSettings = () => shopTab==='account'||(shopTab==='hub'&&isSettingsHub());
const financePages = ['finance','wallet','plans','limits'];
const isGuest = () => !session.signed;
function destination(tab){
  if(isGuest())return publicPages.has(tab)?tab:'login';
  return tab==='login'?'account':tab;
}
function publicHeader(){
  const item=(tab,action,label)=>`<button data-do="${action}" ${shopTab===tab?'aria-current="page"':''}>${t(label)}</button>`;
  return `<div class="visitorBrand">${logo}<b>Alvynera</b></div>
    <nav aria-label="${t('Navegação')}">${item('','backChat','Chat')}${item('explore','explore','Explorar')}</nav>
    <div class="visitorActions">
      <label class="languagePicker">${icon('Globe')}<span>${state.lang.slice(0,2).toUpperCase()}</span>${icon('ChevronDown')}
        <select id="visitorLang" aria-label="${t('Idioma')}">${[['pt-BR','Português (Brasil)'],['en','English'],['es','Español']].map(([v,l])=>`<option value="${v}" ${state.lang===v?'selected':''}>${l}</option>`).join('')}</select>
      </label>
      ${shopTab==='login'?'':actionBtn('login','Entrar','','','primary')}
    </div>`;
}
function visitorControls(){
  return `<button type="button" class="pulseStatus" data-do="guestInfo" aria-label="${t('ALV Pulse 0.0 offline. Ver limites do visitante')}">${icon('Zap')}${chatModel} <small>Offline</small></button>
    <div class="spacer"></div>
    <button type="button" id="send" class="icon" data-do="send" aria-label="${t('Enviar mensagem')}">${icon('Send')}</button>`;
}
function guestInfo(){
  show('Modo visitante',`<div class="content">
    <p>Sem histórico. Ao recarregar ou sair do site, a conversa e o rascunho desaparecem.</p>
    <div class="row"><span>Visitante</span><b>${guestQuota} / ${guestQuota} ${t('pontos')}</b></div>
    <div class="row"><span>Conta grátis</span><b>${guestQuota} → ${plans[0].limit} ${t('pontos por dia')}</b></div>
    <p>Com uma conta, aumente o limite em até 30 dias de uso ativo.</p>
    <p>A cota renova à meia-noite de Brasília. Modelos offline não descontam mensagens.</p>
    <p>O custo estimado inclui o texto e até oito mensagens desta conversa.</p>
  </div>`);
}
function requestOverQuota(){
  return !!(msg.value.trim()||files.length)&&estimate()>remaining();
}
function clearGuestChat(){
  if(!isGuest())return;
  clearTimeout(draftTimer);draftChanged=false;
  current=null;labDraft=null;files=[];scope='';msg.value='';
  workspaceContext={note:'',clips:[]};previewFile=null;
  submit=null;modal.close();modal.replaceChildren();closePop();
  $('#thread').replaceChildren();$('#trail').replaceChildren();$('#alerts').replaceChildren();
}
window.addEventListener('pagehide',clearGuestChat);
window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  if(isGuest()){clearGuestChat();render()}
  else location.reload();
});
document.addEventListener('change',e=>{
  if(e.target.id!=='visitorLang'||!isGuest())return;
  state.lang=e.target.value;
  try{localStorage.setItem('alv-ui-lang',state.lang)}catch{}
  render();
});
function sectionTabs(names){
  const iconsByTab={achievements:'Award',badges:'Gem',titles:'Stars',finance:'ReceiptText',wallet:'Coins',plans:'Crown',limits:'Gauge'};
  const tabs=[collectionPages,financePages].find(group=>group.includes(shopTab));
  if(!tabs)return '';
  const words={...names,finance:'Pagamentos'};
  return `<nav class="marketTabs">${tabs.map(k=>`<button ${k===shopTab?'class="active" aria-current="page"':''} data-do="${k}">${icon(iconsByTab[k])}${t(words[k])}</button>`).join('')}</nav>`;
}
function securityPage(){
  return `<div class="accountGrid"><div>${contactSettings()}${extraSecurity()}</div><div>${securityPanel()}</div></div>`;
}

function quotaButton(){
  const q=state.usage;
  return `<button type="button" id="quota" class="${q.left<=q.limit*0.1?'empty':''}" data-do="limits">
    ${icon('Gauge')}<span class="spacer">Cota de uso</span><b>${num(q.left)} / ${num(q.limit)}</b>
    <progress aria-hidden="true" value="${Math.max(0,q.left)}" max="${Math.max(1,q.limit)}"></progress>
  </button>`;
}
function explorePage(){
  const group=(title,items)=>`<section class="exploreGroup"><h2>${t(title)}</h2>
    <div>${items.map(([action,ic,label,accent])=>actionBtn(action,label,ic,'','exploreItem '+accent)).join('')}</div>
  </section>`;
  const support=['pulse','Heart','Apoiar o ALV Pulse','c4'];
  const plansLink=['plans','Crown','Planos','c0'];
  const title='<div class="marketTitle"><h1>Explorar</h1></div>';
  if(isGuest())return title+group('Alvynera',[plansLink,support,['guestInfo','Gauge','Cota de uso','c3']]);
  return title+group('Comunidade',[
    ...(hasChar()?[['characters','MessageCircle','Personagens','c2']]:[]),
    ['forum','MessageSquare','Fórum','c1'],support
  ])+group('Coleção',[
    ['achievements','Award','Conquistas','c0'],['badges','Gem','Insígnias','c3'],['titles','Stars','Títulos','c2']
  ])+group('Loja e pagamentos',[
    ['market','Store','Loja','c3'],['frames','CircleUserRound','Molduras','c2'],
    ['wallet','Coins','Moedas','c0'],plansLink,['finance','WalletCards','Financeiro','c1']
  ]);
}
