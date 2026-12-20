'use strict';
let trackFilter='all',honorFilter='all',changingHonor=false;
const trackTabs={all:'Todas',local:'Neste aparelho',account:'Na conta',prize:'Com título'};
const honorTabs={all:'Todos',open:'Liberados',special:'Especiais',locked:'Bloqueados'};
const getTrack=id=>achievementTracks.find(a=>a.id===id);
const grade=(n)=>['0','I','II','III','IV','V','VI','VII'][n];
function profileStats(){
 const {prompts=0,stars=0,capsules=0}=state.trophyPeaks||{};
 return {...(session.signed?session.honors?.stats:{}),prompts,stars,capsules};
}
const selectedHonor=()=>{
 const local=getHonor(state.personalTitle);
 const choice=session.signed?getHonor(session.honors?.selected)||(local?.track?.local?local:null):local;
 return earnedHonor(choice,profileStats())?choice:null;
};
function capturePeaks(announce=false,profileState=state){
 const measures={prompts:profileState.prompts?.length||0,capsules:profileState.capsules?.length||0,
   stars:profileState.chats.reduce((sum,c)=>sum+c.messages.filter(m=>m.star).length,0)};
 const peaks=profileState.trophyPeaks??={};
 for(const [id,value] of Object.entries(measures)){
  const track=getTrack(id),was=milestoneLevel(track,peaks);
  peaks[id]=Math.max(value,peaks[id]||0);
  const now=milestoneLevel(track,peaks);
  if(announce&&now>was)announceLevel(track,now);
 }
}
function announceLevel(track,level){
 const prize=getHonor(track.rewards?.[level]);
 const message=t(track.name)+' · '+t('Nível')+' '+grade(level)+(prize?' · '+t('Novo título')+' · '+t(prize.name):'');
 logAlert(message);toast(message);
}
function announceOnlineLevels(previous,next){
 if(!previous||!next||unlocking)return;
 for(const a of achievementTracks.filter(a=>!a.local)){
  const current=milestoneLevel(a,next.stats);
  if(current>milestoneLevel(a,previous.stats))announceLevel(a,current)
 }
 const rank=getHonor(placeHonor(next.stats.place));
 if(rank&&placeHonor(previous.stats.place)!==rank.key)toast(t('Novo título')+' · '+t(rank.name));
}
function honorLabel(item){
 if(!item)return '';
 return `<span class="honorName hn-${item.key} ${state.titleMotion===false?'noGlow':''}">${icon(item.icon)}<span>${esc(t(item.name))}</span></span>`;
}
function honorHeader(titles=false){
 const stats=profileStats(),equipped=selectedHonor();
 const done=achievementTracks.reduce((n,a)=>n+milestoneLevel(a,stats),0);
 const levels=achievementTracks.reduce((n,a)=>n+a.goals.length,0);
 const unlocked=titleList.filter(h=>earnedHonor(h,stats)).length;
 const tab=(key,label,ic,active)=>`<button class="honorTab" data-do="${key}" aria-pressed="${active}">${icon(ic)}${t(label)}</button>`;
 return `<div class="honorNav">${tab('achievements','Conquistas','Award',!titles)}${tab('titles','Títulos','Stars',titles)}<div class="spacer"></div>
 <button type="button" class="frameToggle" data-do="titleMotion" aria-pressed="${state.titleMotion!==false}">${icon('Sparkles')}Efeitos<span></span></button></div>
 <section class="honorHero">
 <div class="honorUser">${frameAvatar(state.photo)}<div><b data-raw>${esc(user())}</b>
 <button data-do="${equipped?'honorInfo':'titles'}" data-v="${equipped?.key||''}">${equipped?honorLabel(equipped):t('Escolher título')}${icon('ChevronRight')}</button></div></div>
 <div class="honorCount"><span>Níveis concluídos</span><strong>${done} <small>/ ${levels}</small></strong></div>
 <div class="honorCount"><span>Títulos liberados</span><strong>${unlocked} <small>/ ${titleList.length}</small></strong></div></section>`;
}
function honorControls(title,tabs,key,act){
 return `<div class="honorControls"><h1>${t(title)}</h1><div class="frameFilters">${Object.entries(tabs).map(([v,label])=>`<button data-do="${act}" data-v="${v}" aria-pressed="${key===v}">${t(label)}</button>`).join('')}</div></div>`;
}
function tally(track,n){return track.id==='support'?reais(n):num(n)}
function trackCard(a,stats){
 const level=milestoneLevel(a,stats),total=a.goals.length,end=level===total;
 const prize=getHonor(a.rewards?.[Object.keys(a.rewards||{}).find(k=>+k>level)]);
 const current=stats[a.id]||0,goal=a.goals[Math.min(level,total-1)];
 return `<button type="button" class="trackCard tr-${a.id}" data-do="trackInfo" data-v="${a.id}">
   <span class="trackTop"><span class="trackSymbol">${icon(a.icon)}</span><span><b>${t(a.name)}</b><small>${t(a.local?'Neste aparelho':'Na conta')}</small></span>${icon('ChevronRight')}</span>
   <span class="trackScore"><span>${t('Nível')} ${grade(level)}</span><span>${end?t('Concluída'):tally(a,current)+' / '+tally(a,goal)}</span></span>
   <span class="trackSteps" aria-hidden="true">${a.goals.map((n,i)=>`<i class="${level>i?'filled':level===i?'coming':''}"></i>`).join('')}</span>
   <span class="trackReward">${prize?`${icon('Sparkles')} ${t('Título no nível')} ${grade(prize.level)} · ${t(prize.name)}`:a.rewards?icon('Check')+t('Títulos liberados'):t('Apenas progresso')}</span>
 </button>`
}
function achievementsPage(){
 const stats=profileStats();
 const list=achievementTracks.filter(a=>trackFilter==='all'||trackFilter==='local'&&a.local||trackFilter==='account'&&!a.local||trackFilter==='prize'&&a.rewards);
 return `${honorHeader()}${honorControls('Conquistas',trackTabs,trackFilter,'filterTracks')}
 <div class="trackGrid">${list.map(a=>trackCard(a,stats)).join('')}</div>
 <p class="storeNote">Neste aparelho, vale o maior número de itens que você manteve de uma vez. As outras conquistas usam os registros da sua conta.</p>`
}
function honorRule(item){
 if(item.starter)return t('Disponível desde o início');
 if(item.rank)return t('ALV Pulse')+' · '+t(item.rank.place);
 return t(item.track.name)+' · '+t('Nível')+' '+grade(item.level);
}
function titleCard(item,stats){
 const open=earnedHonor(item,stats),equipped=selectedHonor()===item;
 return `<button class="titleCard ${equipped?'inUse':''}" data-do="honorInfo" data-v="${item.key}">
   <span class="titleTop"><small>${t(item.special?'Especial':item.starter?'Inicial':'Conquista')}</small><small>${icon(equipped?'CheckCircle2':open?'LockKeyholeOpen':'LockKeyhole')}${t(equipped?'Em uso':open?'Liberado':'Bloqueado')}</small></span>
   ${honorLabel(item)}<span class="titleRule">${honorRule(item)}${icon('ChevronRight')}</span></button>`;
}
function titlesPage(){
 const stats=profileStats();
 const entries=titleList.filter(h=>honorFilter==='all'||honorFilter==='special'&&h.special||honorFilter==='open'&&earnedHonor(h,stats)||honorFilter==='locked'&&!earnedHonor(h,stats));
 return `${honorHeader(true)}${honorControls('Títulos',honorTabs,honorFilter,'filterTitles')}
 <div class="titleGrid">${entries.map(h=>titleCard(h,stats)).join('')}</div>
 ${!entries.length?'<p class="storeNote">Todos os títulos já foram liberados.</p>':''}
 <p class="storeNote">Escolha um título para o perfil. A tabela de apoio mostra o título da posição atual.</p>`;
}
const trackAction=a=>{
 const [act,label,ic,v]={
  prompts:['newHonorPrompt','Criar prompt','Plus'],stars:['hub','Favoritos','Star','favorites'],
  capsules:['newHonorCap','Criar cápsula','Plus'],coins:['wallet','Ganhar moedas','Coins'],
  tasks:['wallet','Ver missões','ClipboardCheck'],days:['wallet','Visitar a carteira','CalendarDays'],
  invites:['account','Minha conta','UserRound'],products:['publish','Publicar produto','Upload'],support:['pulse','Ver ranking','Heart']
 }[a.id];
 return actionBtn(act,label,ic,v,'primary');
};
function showTrack(a){
 if(!a)return;
 const stats=profileStats(),level=milestoneLevel(a,stats);
 show(a.name,`<div class="content tr-${a.id}"><p>${t(a.hint)}</p>
 <div class="trackTotals"><span>${t('Progresso')} · ${tally(a,stats[a.id]||0)}</span><span>${t('Nível')} ${grade(level)} / ${grade(a.goals.length)}</span></div>
 <ol class="trackGoals">${a.goals.map((value,i)=>{
  const prize=getHonor(a.rewards?.[i+1]);
  return `<li class="${i<level?'reached':i===level?'nextGoal':''}">
    <span>${icon(i<level?'CheckCircle2':i===level?'CircleDot':'LockKeyhole')} ${grade(i+1)}</span>
    <b>${tally(a,value)}</b>
    ${prize?`<button data-do="honorInfo" data-v="${prize.key}">${honorLabel(prize)}${icon('ChevronRight')}</button>`:''}</li>`;
 }).join('')}</ol>
 ${!a.local&&!session.signed?'<small>Entre na sua conta para registrar esse progresso.</small>':''}
 <div class="foot">${actionBtn('close','Fechar')}${trackAction(a)}</div></div>`);
}
function showHonor(item){
 if(!item)return;
 const unlocked=earnedHonor(item,profileStats()),equipped=selectedHonor()===item;
 const help=item.rank?'O título acompanha sua posição entre os apoios públicos confirmados.':item.track?.local?'Este título fica no perfil deste aparelho.':item.track?.hint||'Escolha este título para usar no perfil.';
 const target=item.rank?actionBtn('pulse','Ver ranking','Heart'):item.track?actionBtn('trackInfo','Ver conquista','Award',item.track.id):'';
 show('Prévia do título',`<div class="content honorDetail">
 <div class="titlePreview">${frameAvatar(state.photo)}<b data-raw>${esc(user())}</b>${honorLabel(item)}</div>
 <h3>${honorRule(item)}</h3><p>${t(help)}</p>
 <div class="foot">${target} ${unlocked?actionBtn('setHonor',equipped?'Remover título':'Usar no perfil',equipped?'X':'Check',equipped?'':item.key,'primary'):`<span class="honorLocked">${icon('LockKeyhole')}${t('Bloqueado')}</span>`}</div></div>`)
}
async function setHonor(key){
 if(changingHonor)return;
 const item=getHonor(key);
 if(key&&!earnedHonor(item,profileStats()))return toast('Título indisponível para esta conta.',true);
 const person=session,previous=state.personalTitle;
 changingHonor=true;
 try{
  const local=!person.signed||!!item?.track?.local;
  if(person.signed&&(!local||person.honors?.selected)){
    const {honors}=await api('title',{key:local?'':key});
    if(session!==person){await refreshStore();return}
    session.honors=honors;
  }
  state.personalTitle=local?key:'';
  if(!await save()&&local){state.personalTitle=previous;return}
  modal.close();side();if(shopTab)shopView();
  toast(key?'Título aplicado.':'Título removido.');
 }catch(err){toast(err.message,true)}finally{changingHonor=false}
}
function rewardShortcuts(){
 const selected=selectedHonor();
 return `<div class="frameProfile honorProfile"><div><b>Títulos e conquistas</b>
 <small>${selected?honorLabel(selected):t('Escolher título')}</small></div>
 <div class="toolActions">${actionBtn('achievements','Conquistas','Award')}${actionBtn('titles','Títulos','Stars')}</div></div>`
}
function pulseTable(){
 return `<div class="surface pulseBoard"><div class="boardHead"><h3>Ranking de apoiadores</h3>${actionBtn('titles','Títulos','Stars')}</div>
 <div class="boardPrizes">${pulsePlaces.map(p=>`<button data-do="honorInfo" data-v="${p.key}"><small>${t(p.place)}</small>${honorLabel(getHonor(p.key))}</button>`).join('')}</div>
 <table class="ranking"><thead><tr><th>Posição</th><th>Apoiador</th><th>Título</th><th>Apoio em reais</th></tr></thead>
 <tbody>${pulse.ranking.map((row,i)=>`<tr><td>${i+1}º</td><td data-raw>${esc(row.alias)}</td><td>${honorLabel(getHonor(placeHonor(i+1)))}</td><td>${reais(row.cents)}</td></tr>`).join('')||`<tr><td colspan="4">${pulseError?'Não foi possível atualizar os dados.':'Ainda não há apoios públicos confirmados.'}</td></tr>`}</tbody></table>
 <small>O nome só aparece com autorização. Apoios anônimos contam para a meta.</small>
 <p class="storeNote">Os títulos do ranking mudam com a posição. Em caso de empate, o primeiro apoio confirmado tem prioridade.</p>
 ${actionBtn('trackInfo','Apoio ao ALV Pulse','Heart','support')}</div>`;
}
function honorsAction(a,v){
 switch(a){
 case 'achievements':case 'titles':enterShop(a);break;
 case 'filterTracks':case 'filterTitles':
  if(a==='filterTracks'&&Object.hasOwn(trackTabs,v))trackFilter=v;
  if(a==='filterTitles'&&Object.hasOwn(honorTabs,v))honorFilter=v;
  shopView();$('.honorControls [aria-pressed=true]')?.focus({preventScroll:true});break;
 case 'titleMotion':state.titleMotion=state.titleMotion===false;save();side();shopView();$('[data-do="titleMotion"]')?.focus({preventScroll:true});break;
 case 'trackInfo':showTrack(getTrack(v));break;
 case 'honorInfo':showHonor(getHonor(v));break;
 case 'setHonor':setHonor(v);break;
 case 'newHonorPrompt':editPrompt();break;
 case 'newHonorCap':capsuleEditor('');break;
 default:return false;
 }
 return true;
}

