'use strict';
// Both navigation and direct links use the same list of public destinations.
const publicPages = new Set(['login','market','plans','pulse','forum']);
const publicActions = new Set([
  'forum','topicOpen','topicList','publicProfile','viewPicture','newTopic','answerTopic','forumMode','forumKind','topicPage','retryForum',
  'backChat','market','plans','pulse','account','login','google','category','detail','sync',
  'close','dismiss','new','start','send','copy','editMessage','revision','reuse','guestInfo'
]);
const accountPages = ['account','achievements','badges','titles','frames','security'];
const financePages = ['finance','wallet','plans','limits'];
const isGuest = () => !session.signed;
function destination(tab){
  if(isGuest())return publicPages.has(tab)?tab:'login';
  return tab==='login'?'account':tab;
}
function publicHeader(){
  const item=(tab,action,label)=>`<button data-do="${action}" ${shopTab===tab?'aria-current="page"':''}>${t(label)}</button>`;
  return `<div class="visitorBrand">${logo}<b>Alvynera</b></div>
    <nav aria-label="${t('Navegação')}">${item('','backChat','Chat')}${item('market','market','Loja')}${item('plans','plans','Planos')}${item('forum','forum','Fórum')}${item('pulse','pulse','ALV Pulse')}</nav>
    <div class="visitorActions">
      <label class="languagePicker">${icon('Globe')}<span>${state.lang.slice(0,2).toUpperCase()}</span>${icon('ChevronDown')}
        <select id="visitorLang" aria-label="${t('Idioma')}">${[['pt-BR','Português (Brasil)'],['en','English'],['es','Español']].map(([v,l])=>`<option value="${v}" ${state.lang===v?'selected':''}>${l}</option>`).join('')}</select>
      </label>
      ${shopTab==='login'?'':actionBtn('login','Entrar','','','primary')}
    </div>`;
}
function visitorControls(){
  return `<button type="button" class="pulseStatus" data-do="guestInfo" aria-label="${t('ALV Pulse offline. Ver limites do visitante')}">${icon('Zap')}ALV Pulse <small>Offline</small></button>
    <div class="spacer"></div>
    <span class="visitorPoints">${icon('Gauge')}${remaining()} ${t('pontos por dia')}</span>
    <button type="button" id="send" class="icon" data-do="send" aria-label="${t('Enviar mensagem')}">${icon('Send')}</button>`;
}
function guestInfo(){
  show('Modo visitante',`<div class="content">
    <p>Sem histórico. Ao recarregar ou sair do site, a conversa e o rascunho desaparecem.</p>
    <div class="row"><span>Visitante</span><b>${guestQuota} ${t('pontos por dia')}</b></div>
    <div class="row"><span>Conta grátis</span><b>${plans[0].limit} ${t('pontos por dia')}</b></div>
    <p>A cota renova à meia-noite de Brasília. Modelos offline não descontam mensagens.</p>
    <p>O custo estimado inclui o texto e até oito mensagens desta conversa.</p>
  </div>`);
}
function guestLimitExceeded(){
  return isGuest()&&msg.value.trim()!==''&&estimate()>remaining();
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
  const iconsByTab={account:'UserRound',achievements:'Award',badges:'Gem',titles:'Stars',frames:'Gem',security:'ShieldCheck',finance:'ReceiptText',wallet:'Coins',plans:'Crown',limits:'Gauge'};
  const tabs=[accountPages,financePages].find(group=>group.includes(shopTab));
  if(!tabs)return '';
  const words={...names,account:'Perfil',finance:'Pagamentos'};
  return `<nav class="marketTabs">${tabs.map(k=>`<button ${k===shopTab?'class="active" aria-current="page"':''} data-do="${k}">${icon(iconsByTab[k])}${t(words[k])}</button>`).join('')}</nav>`;
}
function securityPage(){
  return `<div class="marketTitle"><h1>Segurança</h1></div><div class="accountGrid"><div>${securityPanel()}</div><div>${extraSecurity()}</div></div>`;
}
