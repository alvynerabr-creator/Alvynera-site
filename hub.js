'use strict';
const libraryTabs={prompts:['Prompts','BookMarked'],files:['Arquivos','Files'],favorites:['Favoritos','Star'],memories:['Memórias','Brain'],lab:['Simular cota','Gauge']};
const settingsTabs={prefs:['Preferências','SlidersHorizontal'],security:['Segurança','ShieldCheck'],visibility:['Privacidade','EyeOff'],look:['Aparência','Palette'],data:['Dados e histórico','Database'],news:['Notificações','Bell'],status:['Ajuda','CircleHelp']};
const hubPages={...libraryTabs,...settingsTabs};
const isSettingsHub=()=>Object.hasOwn(settingsTabs,hubTab);
const toolsBtn=(doIt,label,ic='',v='',style='btn')=>actionBtn(doIt,label,ic,v,style);
const line=(heading,info,controls='')=>`<div class="row hubLine"><div><b>${esc(t(heading))}</b><small>${esc(t(info))}</small></div><div class="toolActions">${controls}</div></div>`;
const card=(title,body,ic='')=>`<section class="surface hubCard"><h3>${ic?icon(ic,'mint'):''} ${esc(t(title))}</h3>${body}</section>`;
const emptyNote=(s)=>`<p class="hubEmpty">${esc(t(s))}</p>`;
const only=(arr,n=100)=>arr.slice(0,n);
const featureList=['Busca em arquivos','Organizador de estudos','Voz no chat','Biblioteca de personagens'];
let labDraft=null,hubTab='memories',hubFind='',voteTotals={},serverState=null;
function initHub(){
 state.memories??=[];state.capsules??=[];state.blocked??=[];state.memoryOn??=false;
 state.look??={theme:'aurora',font:'dm',wallpaper:'sky'};
 state.alerts??=[];state.lastRelease??='';
 state.lang=['pt-BR','en','es'].includes(state.lang)?state.lang:'pt-BR';
 applyLook();
}
function applyLook(){
 const root=document.documentElement;
 root.dataset.theme=state.look.theme;root.dataset.font=state.look.font;root.dataset.wallpaper=state.look.wallpaper;
}
function hubPage(){
 const body={prompts:promptsPanel,files:filesPanel,memories:memoryPage,favorites:favoritePage,lab:labPage,prefs:preferencesPage,security:securityPage,visibility:privacyPage,look:appearancePage,data:storagePage,news:newsPage,status:helpPage}[hubTab];
 if(isSettingsHub())return settingsLayout(hubTab,body());
 return `<div class="hubHead"><h1>Biblioteca</h1></div>
   <nav class="hubNav" aria-label="${t('Biblioteca')}">${Object.entries(libraryTabs).map(([key,[name,ic]])=>`<button type="button" class="btn ${hubTab===key?'selected':''}" ${hubTab===key?'aria-current="page"':''} data-do="hubTab" data-v="${key}">${icon(ic)}${esc(t(name))}</button>`).join('')}</nav>
   <div class="hubContent">${body()}</div>`;
}
function settingsLayout(active,content){
 const tabs={prefs:settingsTabs.prefs,account:['Minha conta','UserRound'],...settingsTabs};
 return `<div class="settingsLayout">
   <div class="hubHead"><h1>Configurações da conta</h1></div>
   <nav class="hubNav" aria-label="Configurações da conta">
     ${Object.entries(tabs).map(([key,[name,ic]])=>`<button type="button" class="btn ${active===key?'selected':''}"
       ${active===key?'aria-current="page"':''} data-do="${key==='account'?'account':'hubTab'}" data-v="${key}">${icon(ic)}${esc(t(name))}</button>`).join('')}
   </nav>
   <div class="hubContent">${content}</div>
 </div>`;
}
function preferencesPage(){
 return card('Preferências',`<label>Idioma<select data-option="lang">${[['pt-BR','Português (Brasil)'],['en','English'],['es','Español']].map(([v,l])=>`<option value="${v}" ${v===state.lang?'selected':''}>${l}</option>`).join('')}</select></label>
 ${toggle('enter','Enviar com Enter','Use Shift + Enter para pular uma linha no computador.')}`,'SlidersHorizontal')
}
function helpPage(){
 return `<div class="hubGrid"><div>${card('Ajuda',`<details open><summary>Por que a IA não responde?</summary><p>O Pulse está offline. Você pode preparar e reutilizar mensagens sem gastar pontos.</p></details>
    <details><summary>Como usar os espaços?</summary><p>Crie um espaço com o botão + no menu lateral. Abra o espaço para conversar ou mova uma conversa pelo menu de opções.</p></details>
    <details><summary>Onde ficam meus arquivos?</summary><p>Os anexos ficam neste navegador. A busca inclui nomes e os primeiros 64 KB de arquivos de texto. Limpar os dados do site apaga o histórico local.</p></details>
    <details><summary>Como enviar áudio?</summary><p>Toque no microfone para gravar até um minuto e toque novamente para anexar o áudio.</p></details>`,'CircleHelp')}</div>
    <div>${statusPage()}</div></div>`;
}
function openHub(key){
 if(isGuest()){enterShop('login');return}
 hubTab=Object.hasOwn(hubPages,key)?key:'memories';hubFind='';
 if(hubTab==='lab'&&labDraft===null)labDraft=msg.value;
 enterShop('hub');
}
function activeMemories(){
 if(temporary||!state.memoryOn)return [];
 return state.memories.filter(m=>m.enabled&&(m.target==='global'||!!scope&&m.target==='space:'+scope||!!current&&m.target==='chat:'+current.id||!!current?.characterId&&m.target==='character:'+current.characterId));
}
function preparedContext(){
 return [contextText(contextNow()),...activeMemories().map(m=>m.text)].filter(Boolean).join('\n\n');
}
function memoryTarget(m){
 if(m.target==='global')return 'Todas as conversas salvas';
 const [kind,key]=m.target.split(':');
 if(kind==='space')return spaceBy(key)?spaceTitle(spaceBy(key)):'Espaço removido';
 if(kind==='character')return 'Personagem · '+m.character;
 return state.chats.find(c=>c.id===key)?.title||'Conversa removida';
}
function memoryPage(){
 const on=state.memoryOn,live=activeMemories();
 return `<div class="heroStrip"><div><h2>Memória opcional</h2><p>Guarde preferências e instruções para reutilizar em conversas salvas. Você decide o que entra.</p></div>
 <button class="btn switcher" data-do="memToggle" aria-pressed="${on}">${icon(on?'Check':'CircleDot')}${t(on?'Ativada':'Desativada')}</button></div>
 <div class="hubGrid"><div>${card('Minhas memórias',`<p>${temporary?t('Conversa temporária. Nenhuma memória será usada.'):num(live.length)+' '+t('em uso na conversa atual')}</p>
 <div class="toolActions">${toolsBtn('editMemory','Nova memória','Plus','','primary')}</div>
 ${state.memories.map(m=>`<div class="memoryItem"><small data-raw>${esc(memoryTarget(m))}</small><p data-raw>${esc(m.text)}</p><div class="toolActions">${toolsBtn('memPause',m.enabled?'Pausar':'Ativar',m.enabled?'EyeOff':'Eye',m.id)}${btn('editMemory','Pencil','Editar','icon',m.id)}${btn('memDelete','Trash2','Excluir','icon danger',m.id)}</div></div>`).join('')||emptyNote('Você ainda não salvou uma memória.')}`,'Brain')}</div>
 <div>${card('Cápsulas de contexto',`<p>Reúna instruções para levar de uma conversa a outra. Confira o texto antes de aplicar.</p>
 ${toolsBtn('editCap','Criar cápsula','Layers')}
 ${state.capsules.map(c=>line(c.name,c.text.slice(0,110),toolsBtn('applyCap','Usar','',c.id)+btn('editCap','Pencil','Editar','icon',c.id)+btn('capDelete','Trash2','Excluir','icon danger',c.id))).join('')}`,'Layers')}
 ${card('Privacidade','<p>As memórias ficam neste navegador. Desativar a memória preserva a lista. Excluir remove o item dos próximos pedidos. Cópias já exportadas ficam fora do controle do site.</p>','LockKeyhole')}</div></div>`;
}
function memoryEditor(key,seed=''){
 const mem=state.memories.find(m=>m.id===key);
 const targets=[['global',t('Todas as conversas salvas')],...state.spaces.map(s=>['space:'+s.id,t('Espaço')+' · '+spaceTitle(s)]),...state.chats.map(c=>['chat:'+c.id,t('Conversa')+' · '+c.title]),['character',t('Reservar para um personagem')]];
 const target=mem?.target.startsWith('character:')?'character':mem?.target||(current&&!temporary?'chat:'+current.id:scope?'space:'+scope:'global');
 form(mem?'Editar memória':'Nova memória',`<label>Onde usar<select name="target">${targets.map(([k,s])=>`<option value="${esc(k)}" ${k===target?'selected':''}>${esc(s)}</option>`).join('')}</select></label>
 <label id="characterRef" ${target==='character'?'':'hidden'}>Nome do personagem<input name="character" maxlength="48" value="${esc(mem?.character||'')}"><small>Reservada para o futuro ALV Love. Não entra no chat comum.</small></label>
 <label>O que lembrar<textarea autofocus name="text" rows="5" maxlength="1200" required>${esc((mem?.text||seed).slice(0,1200))}</textarea></label>
 <small>Evite informações sensíveis, senhas e documentos.</small>`,'Salvar',async d=>{
   const text=d.get('text').trim(),character=d.get('character').trim(),who=d.get('target');
   if(!text||who==='character'&&!character)return toast('Preencha os campos.',true);
   const item={id:mem?.id||id(),enabled:mem?.enabled??true,text,target:who==='character'?'character:'+(mem?.character===character?mem.target.split(':')[1]:id()):who,character:who==='character'?character:''};
   if(mem)Object.assign(mem,item);else state.memories.unshift(item);
   await hubSave(state.memoryOn?'Memória salva.':'Salva. Ative a memória para usar.');
 });
 $('[name=target]').onchange=e=>$('#characterRef').hidden=e.target.value!=='character';
}
function capsuleEditor(key,index){
 const cap=state.capsules.find(c=>c.id===key),seed=cap?.text??(index===undefined?contextText(contextNow()):current.messages[index].text);
 form(cap?'Editar cápsula':'Criar cápsula',`<label>Nome<input name="name" maxlength="60" required value="${esc(cap?.name||'')}"></label>
 <label>Instruções<textarea name="text" rows="7" maxlength="5000" required>${esc(seed.slice(0,5000))}</textarea></label><small>Somente o texto acima será salvo.</small>`,'Salvar',async d=>{
  const name=d.get('name').trim(),text=d.get('text').trim();
  if(!name||!text)return toast('Preencha os campos.',true);
  if(cap)Object.assign(cap,{name,text});else state.capsules.unshift({id:id(),name,text});
  capturePeaks(true);await hubSave('Cápsula salva.');
 });
}
function favoritePage(){
 const rows=state.chats.flatMap(c=>c.messages.map((m,i)=>({m,i,c})).filter(x=>x.m.star)).sort((a,b)=>b.m.star-a.m.star);
 return card('Mensagens favoritas',`<input type="search" id="starSearch" aria-label="Buscar favoritos" placeholder="Buscar favoritos" value="${esc(hubFind)}">
  <div id="starList">${rows.map(({m,i,c})=>`<div class="memoryItem"><small data-raw>${esc(c.title)}</small><p data-raw>${esc(m.text||m.files[0]?.name)}</p><div class="toolActions">${toolsBtn('starJump','Abrir mensagem','MessageSquare',c.id+':'+i)}${toolsBtn('starOff','Remover','Star',c.id+':'+i)}</div></div>`).join('')||emptyNote('Toque na estrela de uma mensagem para encontrá-la aqui.')}</div>`,'Star');
}
function labPage(){
 return `<div class="hubGrid"><div>${card('Simular cota',`<p>Compare o consumo do Pulse 0.0 com e sem o modo econômico.</p>
 <label>Mensagem<textarea id="labText" rows="7" maxlength="20000" placeholder="Escreva ou cole uma mensagem">${esc(labDraft||'')}</textarea></label>
 <label>Raciocínio<select id="labThink">${thought.map(([s],i)=>`<option value="${i}" ${state.think===i?'selected':''}>${t(s)}</option>`).join('')}</select></label>
 <small>Inclui o contexto, os anexos e o histórico da conversa atual.</small>`,'Sparkles')}
 ${card('Modo econômico',line('Reduzir consumo','Usa Pulse com Faísca e as duas últimas mensagens. Preserva os anexos e o contexto.',toolsBtn('eco',state.eco?'Desativar':'Ativar','Zap')),'Gauge')}</div>
 <div>${card('Estimativa em pontos','<div id="compareResult"></div><p>Escolha um modo para levar a mensagem ao chat. Nada será enviado automaticamente.</p>','Layers')}</div></div>`
}
function compareModels(){
 if(!$('#labText'))return;
 const think=Number($('#labThink').value);
 labDraft=$('#labText').value;
 const points=n=>num(n)+' '+t(n===1?'ponto':'pontos');
 $('#compareResult').innerHTML=models.map(([n,ic,desc],i)=>line('ALV '+n,t(desc)+' · '+points(estimate(labDraft,i,think,false)),canUseModel(i)?toolsBtn('chooseLab','Usar',ic,i):toolsBtn('plans',tierLabel(i),'LockKeyhole'))).join('')+line('Econômico',points(estimate(labDraft,0,1,true)),toolsBtn('chooseLab','Usar','Zap','eco'));
}
function estimate(text=msg.value,model=state.model,think=state.think,eco=state.eco){
 const history=(current?.messages||[]).slice(eco?-2:-8).map(x=>x.text).join('\n');
 return rateLimit({text,context:preparedContext(),history,files,model:eco?0:model,think:eco?1:think});
}
function ecoMode(on){
 if(on&&!state.eco){state.preEco=[state.model,state.think];state.model=0;state.think=1}
 if(!on&&state.eco&&state.preEco)[state.model,state.think]=state.preEco;
 state.eco=on;ensureModel();
}
const looks={theme:[['aurora','Aurora'],['orchid','Orquídea'],['honey','Mel'],['blue','Oceano']],wallpaper:[['sky','Céu'],['night','Noite'],['mist','Neblina']],font:[['dm','DM Sans'],['lora','Lora'],['system','Sistema']]};
function appearancePage(){
 return `<div class="lookPreview">${logo}<h2>Alvynera</h2><div class="bubble">${t('Como posso ajudar')} ${t('hoje?')}</div></div>
 ${Object.entries(looks).map(([kind,choices],i)=>card(['Tema','Fundo','Fonte'][i],`<div class="toolActions">${choices.map(([key,name])=>`<button class="btn swatch ${key}" data-do="stylePick" data-v="${kind}:${key}" aria-pressed="${state.look[kind]===key}">${state.look[kind]===key?icon('Check'):''} ${t(name)}</button>`).join('')}</div>`)).join('')}`
}
function newsPage(){
 return `<div class="hubGrid"><div>${card('Central de notificações',`<div class="notice">${icon('Sparkles')}<div><b>Alvynera 0.14</b><p>Confira a cota no rodapé do menu lateral.</p></div></div>
 ${state.alerts.map(a=>line(a.title,new Date(a.at).toLocaleString(state.lang))).join('')}
 ${state.alerts.length?toolsBtn('clearAlerts','Limpar notificações','Trash2'):''}`,'Bell')}
 ${card('Conta',line('Avisos de confirmação','Alertas importantes permanecem visíveis.',toolsBtn('noticeToggle',state.notices?'Desativar':'Ativar')))}</div>
 <div>${card('Vote nas próximas novidades',`<p>Um voto por conta. Você pode mudar sua escolha.</p>${featureList.map((title,i)=>line(title,num(voteTotals[i]||0)+' '+t('votos'),toolsBtn('vote',session.favoriteIdea===i?'Escolhido':'Votar','Star',i))).join('')}`,'Star')}</div></div>`;
}
function statusPage(){
 const known=serverState!==null;
 return card('Status dos serviços',line('Loja e banco de dados',!known?'Aguardando consulta':serverState?.maintenance?'Manutenção':serverState?.online?'Disponível':'Sem resposta')+
 line('Login com Google',config.host?'Configurado':'Aguardando configuração')+line('Verificação de idade',config.age?'Configurado':'Aguardando configuração')+
 line('Pagamentos em reais',config.payments?'Configurado':'Aguardando ativação')+line('ALV Pulse 0.0','Offline')+
 line('Armazenamento local',storageOK?'Disponível':'Indisponível')+toolsBtn('sync','Verificar agora','RotateCcw'),'Gauge');
}
function hubEvents(){
 if($('#findPrompt'))bindPrompts();
 if($('#labText')){$('#labText').oninput=compareModels;$('#labThink').onchange=compareModels;compareModels()}
 if($('#starSearch'))$('#starSearch').oninput=e=>{
  hubFind=e.target.value;
  for(const row of document.querySelectorAll('#starList .memoryItem'))row.hidden=!row.textContent.toLowerCase().includes(hubFind.toLowerCase());
 };
}
async function hubSave(note=''){
 if(!await save())return;
 modal.close();render();if(note)toast(note)
}
function logAlert(title){
 if(!state.alerts||!state.notices)return;
 state.alerts=only([{title,at:Date.now()},...state.alerts],30);
}
function hubAction(a,v){
 if(controlAction(a,v)||dataAction(a,v))return true;
 const [key,sub]=v.split(':'),chat=state.chats.find(c=>c.id===key);
 switch(a){
  case 'hub':case 'hubTab':openHub(v);break;
  case 'memToggle':state.memoryOn=!state.memoryOn;hubSave();break;
  case 'editMemory':memoryEditor(v);break;
  case 'memFrom':if(!temporary)memoryEditor('',current.messages[+v].text);break;
  case 'memPause':{const m=state.memories.find(x=>x.id===v);if(m){m.enabled=!m.enabled;hubSave()}break}
  case 'capDelete':case 'memDelete':{
    const k=a==='capDelete'?'capsules':'memories';
    confirmBox('Excluir item?','O item será removido desta lista.',()=>{state[k]=state[k].filter(x=>x.id!==v);hubSave()});break
  }
  case 'editCap':capsuleEditor(v);break;
  case 'applyCap':{
    const cap=state.capsules.find(c=>c.id===v);
    form('Aplicar contexto',`<p>Revise as instruções. Os trechos selecionados serão mantidos.</p><label>Instruções<textarea rows="7" name="text" maxlength="5000" required>${esc([contextNow().note,cap.text].filter(Boolean).join('\n\n'))}</textarea></label>`,'Usar no chat',d=>{
     if(d.get('text').length>5000)return toast('Limite de 5.000 caracteres.',true);
     modal.close();exitShop();setContext({...contextNow(),note:d.get('text')});render();msg.focus();
    });break
  }
  case 'starMsg':case 'starOff':{
    const m=a==='starOff'?chat?.messages[+sub]:current?.messages[+v];if(!m||a==='starMsg'&&temporary)break;
    m.star=m.star?0:Date.now();capturePeaks(true);const scroll=$('#scroll').scrollTop;hubSave(m.star?'Mensagem favoritada.':'Favorito removido.').then(()=>requestAnimationFrame(()=>$('#scroll').scrollTop=scroll));break
  }
  case 'starJump':if(chat)replaceDraft(()=>{go(chat);requestAnimationFrame(()=>$('.messageBody[data-pos="'+Number(sub)+'"]')?.scrollIntoView({block:'center'}))});break;
  case 'eco':ecoMode(!state.eco);hubSave();break;
  case 'chooseLab':{
    const value=$('#labText').value,think=+$('#labThink').value;
    const apply=()=>{if(v!=='eco'&&!canUseModel(+v))return toast('Modelo indisponível neste plano.',true);ecoMode(v==='eco');if(!state.eco){state.model=+v;state.think=think}
     exitShop();msg.value=value;labDraft=null;scheduleDraft();render();save();msg.focus()};
    if(msg.value&&msg.value!==value)confirmBox('Substituir rascunho?','A mensagem do laboratório vai substituir o texto atual.',apply);else apply();break
  }
  case 'stylePick':if(looks[key]?.some(([k])=>k===sub)){state.look[key]=sub;if(key==='wallpaper')bank().wall='';applyLook();hubSave()}break;
  case 'clearAlerts':state.alerts=[];hubSave();break;
  case 'noticeToggle':state.notices=!state.notices;hubSave();break;
  case 'vote':if(gate())mutateProfile('community',{action:'vote',value:Number(v)});break;
  default:return false
 }
 return true
}
