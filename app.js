'use strict';
const $=s=>document.querySelector(s);
const app=$('#app'), modal=$('#modal'), pop=$('#pop'), msg=$('#msg');
const models=[['Pulse','Zap','Respostas rápidas'],['Dawn','Sun','Uso geral e escrita'],['Zenith','Orbit','Problemas complexos e código']];
const thought=[['Automático','Sparkles','Adapta o raciocínio à tarefa'],['Faísca','Zap','Raciocínio breve'],['Raio','Brain','Análise em algumas etapas'],['Aurora','Sun','Análise aprofundada'],['Eclipse','Eclipse','Raciocínio máximo']];
const starts=[['Ter ideias','Lightbulb','Sugira cinco ideias criativas para '],['Escrever','Feather','Ajude-me a escrever um texto sobre '],['Programar','CodeXml','Ajude-me a programar '],['Estudar','GraduationCap','Explique passo a passo, com exemplos, ']];
const settings=[['Perfil','UserRound'],['Segurança','ShieldCheck'],['Cota de uso','Gauge'],['Dados e histórico','History'],['Preferências','SlidersHorizontal'],['Notificações','Bell'],['Ajuda','CircleHelp']];
const id=()=>crypto.randomUUID();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const raw=s=>`<span data-raw class="fit">${esc(s)}</span>`;
const icon=(n,cls='')=>`<svg class="${cls}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[n]||icons.Info}</svg>`;
const logo='<span class="logo"><img src="assets/logo.png" alt="Alvynera"></span>';
const defaults=()=>({name:'',photo:'',lang:'pt-BR',model:0,think:0,history:true,notices:true,enter:true,lock:5,
  chats:[],spaces:['Estudos','Desenvolvimento','Ideias'].map((title,i)=>({id:id(),title,c:[1,2,0][i],initial:true})),
  usage:{left:60,limit:60}});
let previewQuota=null;
const remaining=()=>previewQuota??state.usage.left;
let state=defaults(),current=null,scope='',files=[],temporary=false,collapsed=false,storageOK=true;
let rec=null,recordTimer,mediaStream,menuAnchor=null,attachVersion=0,loading=0,avatarDraft='',unlocking=false;
const t=s=>translations[s]?.[{'en':0,'es':1}[state.lang]]??s;
const user=()=>state.name||t('Visitante');
const spaceTitle=s=>s.initial?t(s.title):s.title;
const spaceBy=key=>state.spaces.find(s=>s.id===key);
const avatar=(img=state.photo)=>frameAvatar(img);
const btn=(action,name,label,cls='icon',value='')=>`<button type="button" class="${cls}" data-do="${action}" data-v="${esc(value)}" title="${esc(t(label))}" aria-label="${esc(t(label))}">${icon(name)}</button>`;
const nav=(act,ic,label,v='',cls='',sub='',on=false)=>`<button type="button" class="nav ${cls} ${on?'selected':''}" data-do="${act}" data-v="${esc(v)}">${icon(ic)}<span class="spacer">${esc(t(label))} ${sub?`<small>${esc(t(sub))}</small>`:''}</span>${on?icon('Check'):''}</button>`;
function html(el,source){
  el.innerHTML=source;
  if(state.lang==='pt-BR')return;
  for(const a of ['placeholder','aria-label','title']){
    for(const item of el.querySelectorAll('['+a+']'))if(!item.closest('[data-raw]'))item.setAttribute(a,t(item.getAttribute(a)));
  }
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const n=walker.currentNode;
    if(n.parentElement.closest('[data-raw],svg,textarea'))continue;
    const value=n.textContent.trim();
    if(value&&Object.hasOwn(translations,value))n.textContent=n.textContent.replace(value,()=>t(value));
    else if(value&&/^[\d.+]/.test(value))n.textContent=n.textContent.replace(/(moedas por dia|pontos por dia|pontos extras|pontos|moedas|votos|dias|em uso na conversa atual)\b/g,x=>t(x));
  }
}
function toast(text,err=false){
  if(!err&&!state.notices)return;
  if(!err)document.querySelectorAll('#alerts .toast:not(.err)').forEach(n=>n.remove());
  if(modal.open){let note=$('#modalNotice');if(!note){note=document.createElement('div');note.id='modalNotice';note.role='alert';modal.append(note)}note.textContent=t(text);return}
  const el=document.createElement('div');el.className='toast'+(err?' err':'');el.role=err?'alert':'status';
  el.innerHTML=icon(err?'TriangleAlert':'CircleCheck')+'<span>'+esc(t(text))+'</span>'+btn('dismiss','X','Fechar');
  $('#alerts').append(el);
  setTimeout(()=>el.remove(),err?6800:3300);
}
async function save(pass){
  if(!storageOK){toast('Não foi possível salvar neste dispositivo. Confira o espaço livre.',true);return false}
  try{await Vault.save(state,pass);return true}
  catch(e){toast(e.message==='conflict'?'Outra aba alterou os dados. Recarregue a página antes de continuar.':'Não foi possível salvar neste dispositivo. Confira o espaço livre.',true);return false}
}
const byTime=(a,b)=>Number(b.pin)-Number(a.pin)||b.at-a.at;
function side(){
  const top=$('#navbody')?.scrollTop||0;
  const recent=state.chats.filter(c=>!scope||scope===c.space).sort(byTime);
  html($('#side'),`<div class="brand flex">${logo}<b>Alvynera</b><span class="spacer"></span>${btn('sidebar','PanelLeft','Recolher menu')}</div>
    <button class="new" data-do="new">${icon('SquarePen')}Nova conversa</button>
    <button class="nav" data-do="search">${icon('Search')}<span>Buscar conversas</span><kbd>Ctrl K</kbd></button>
    ${nav('hub','Layers','Central','memories','hubShortcut',state.lastRelease==='9'?'':'Nova',shopTab==='hub')}
    ${nav('achievements','Award','Conquistas','','','',shopTab==='achievements'||shopTab==='titles')}
    ${nav('prompts','BookMarked','Prompts')}
    ${nav('library','Files','Arquivos')}
    ${hasChar()?nav('characters','MessageCircle','Personagens'):''}
    ${nav('market','Store','Loja','','','',shopTab==='market'||shopTab==='frames')}
    ${nav('finance','WalletCards','Financeiro','','','',shopTab==='finance')}
    <div id="navbody">
    <div class="sectionHead"><button data-do="folders">Espaços ${icon(collapsed?'ChevronRight':'ChevronDown')}</button>${btn('addSpace','Plus','Criar espaço')}</div>
    ${collapsed?'':state.spaces.map(s=>`<div class="item ${s.id===scope?'active':''}"><button class="nav" data-do="space" data-v="${s.id}"> <span class="flex c${s.c}">${icon('Folder')}</span>${raw(spaceTitle(s))}</button>${btn('spaceMenu','Ellipsis','Opções do espaço','icon',s.id)}</div>`).join('')}
    <div class="sectionHead"><span>${scope?'Neste espaço':'Recentes'}</span>${scope?btn('exitSpace','X','Sair do espaço'):''}</div>
    ${recent.map(c=>`<div class="item ${c===current?'active':''}"><button class="nav" data-do="chat" data-v="${c.id}">${icon(c.pin?'Pin':'MessageSquare','muted')}${raw(c.title)}</button>${btn('chatMenu','Ellipsis','Opções da conversa','icon',c.id)}</div>`).join('')||'<p class="emptyNote">Nenhuma conversa ainda.</p>'}
    </div>
    ${Vault.protected()?nav('lock','LockKeyhole','Bloquear agora'):''}
    <div id="walletNav"><button data-do="plans">${icon('Crown')}Planos</button><button data-do="wallet" title="${t('Moedas')}">${coinTag(wallet().balance)}</button></div>
    <div id="account"><button id="profile" data-do="account">${avatar()}<span class="fit"><b data-raw class="block fit">${esc(session.signed?(state.name||t("Minha conta")):t("Entrar"))}</b><small class="block">${honorLabel(selectedHonor())||t(planNow().title)}</small></span></button>${btn('preferences','Settings','Configurações')}</div>`);
  $('#navbody').scrollTop=top;
}
function header(){
  const m=models[state.model];
  html($('#top'),`<button class="icon" id="openSide" data-do="sidebar" aria-label="${t('Abrir menu')}">${icon(matchMedia('(max-width:820px)').matches?'Menu':'PanelLeft')}</button>
    <button id="model" data-do="models" aria-haspopup="true" title="${t('Alterar modelo')}">${icon(m[1])}ALV ${m[0]} ${icon('ChevronDown')}</button>
    <button id="off" data-do="offline" title="${t('Modelo indisponível')}" aria-label="${t('Modelos offline')}">Offline</button>
    <div class="spacer"></div>
    <button class="icon bellBtn" data-do="hub" data-v="news" aria-label="${t('Notificações')}">${icon('Bell')}${state.lastRelease==='9'?'':'<i></i>'}</button>
    <button class="icon accountIcon"  data-do="account" aria-label="${t(session.signed?'Minha conta':'Entrar')}">${icon(session.signed?'CircleUserRound':'UserRound')}</button>
    <button id="quota"  class="${remaining()<=5?'empty':''}" data-do="quota" title="${t('Cota de uso')}">${icon('Gauge')}${remaining()} / ${state.usage.limit}</button>
    <button id="temporary" class="icon ${temporary?'selected':''}" data-do="temp" aria-label="${t('Conversa temporária')}" aria-pressed="${temporary}" title="${t('Conversa temporária')}">${icon('MessageCircleDashed')}</button>
    <button id="mobileNew" class="icon" data-do="new" aria-label="${t('Nova conversa')}">${icon('SquarePen')}</button>`);
}
function render(){
  document.documentElement.lang=state.lang;
  document.title='Alvynera — Chat';
  applyPlan();side();header();
  const reading=!!current?.messages.length;
  $('main').classList.toggle('reading',reading);
  $('#stage').classList.toggle('thread',reading);
  $('#scroll').hidden=!reading;
  const sp=spaceBy(scope);
  html($('#hero'),`${logo}<h1>${sp?esc(spaceTitle(sp)):temporary?t('Conversa temporária'):t('Como posso ajudar')+' <em>'+t('hoje?')+'</em>'}</h1>`);
  html($('#starts'),starts.map(([title,ic],i)=>`<button class="c${i}" data-do="start" data-v="${i}">${icon(ic)}${esc(t(title))}</button>`).join(''));
  msg.placeholder=t('Pergunte à Alvynera...');msg.setAttribute('aria-label',t('Mensagem'));
  const left=remaining();
  const note=session.restriction?t('Conta suspensa. Consulte Minha conta para recorrer.'):supervised()?gateMessage():left<=0?t('Cota esgotada. O envio está bloqueado até a renovação.'):left<=5?t('Pontos restantes')+' · '+left:temporary?t('Esta conversa não entra no histórico.'):!storageOK?t('Armazenamento indisponível. Os dados desta sessão serão perdidos.'):'';
  $('#banner').hidden=!note;
  $('#banner').innerHTML=previewQuota!==null?icon('TriangleAlert')+'<span class="spacer">'+t('Simulação')+' · '+esc(note)+'</span>'+btn('endSimulation','X','Encerrar simulação'):note?icon(left<=5?'TriangleAlert':'Info')+'<span class="spacer">'+esc(note)+'</span>'+btn(supervised()?'account':left<=5?'quota':'privacy','Settings','Configurações'):'';
  msg.disabled=left<=0||supervised()||!!session.restriction;
  renderTurns();controls();renderFiles();renderWorkspace();resize();if(shopTab)shopView();
}
function controls(){
  const think=thought[state.think];
  html($('#controls'),`<button id="plus" class="icon" data-do="add" title="${t('Anexar e usar ferramentas')}" aria-label="${t('Anexar e usar ferramentas')}" aria-haspopup="true">${icon('Plus')}</button>
    <button id="think" class="${state.think?'on':''}" data-do="thinking" aria-haspopup="true">${icon(state.think?think[1]:'Brain')}${state.eco?t('Econômico'):t(state.think?think[0]:'Pensar')} ${icon('ChevronDown')}</button>
    <button id="ctx" data-do="context" title="${t('Contexto')}" aria-label="${t('Contexto')}">${icon('Layers')}<span>Contexto</span></button>
    <div class="spacer"></div>
    ${rec?'<span class="danger small">● REC</span>':''}
    <button class="icon ${rec?'recording':''}" id="mic" data-do="record" title="${t(rec?'Finalizar áudio':'Gravar áudio')}" aria-label="${t(rec?'Finalizar áudio':'Gravar áudio')}">${icon(rec?'Square':'Mic')}</button>
    <button class="icon" id="send" data-do="send" title="${t('Enviar mensagem')}" aria-label="${t('Enviar mensagem')}">${icon('Send')}</button>`);
  updateSend();
}
function updateSend(){
  meter();
  $('#send').disabled=!!(supervised()||session.restriction||remaining()<=0||rec||loading||!msg.value.trim()&&!files.length);
}
function resize(){
  msg.style.height='auto';msg.style.height=msg.scrollHeight+2+'px';updateSend();
}
function attachChip(f,i,editable){
  return `<div class="attachment"><button data-do="preview" data-v="${i}">${f.type.startsWith('image/')?`<img alt="" src="${f.data}">`:icon(f.type.startsWith('audio/')?'FileAudio':'FileText')}${raw(f.name)}</button>${editable?btn('detach','X','Remover anexo','icon',i):''}</div>`;
}
function renderFiles(){
  $('#attachments').hidden=!files.length;
  $('#attachments').innerHTML=files.map((f,i)=>attachChip(f,'d-'+i,true)).join('');updateSend();
}
function renderTurns(){
  html($('#thread'),current?.messages.map((m,i)=>`<article class="turn">
    <div class="messageBody" data-pos="${i}"><div class="bubble"><span data-raw>${esc(m.text)}</span>${m.files.length?'<div class="fileList">'+m.files.map((f,j)=>attachChip(f,i+'-'+j,false)).join('')+'</div>':''}</div>
    <div class="flex msgActions"><small>ALV ${models[m.model][0]} · ${t(thought[m.think][0])}</small>
    ${!temporary?btn('starMsg','Star',m.star?'Remover dos favoritos':'Favoritar mensagem',m.star?'icon starred':'icon',i):''}
    ${versionPicker(m,i)}
    ${m.text?btn('copy','Copy','Copiar','icon',i):''} ${btn('editMessage','Pencil','Editar mensagem','icon',i)}
    <div class="messageTools">
    ${!temporary&&m.text?btn('memFrom','Brain','Salvar como memória','icon',i):''}
    ${m.context?btn('snapshot','Layers','Ver contexto desta mensagem','icon',i):''}
    ${m.text?btn('bookmark','BookmarkPlus','Salvar como prompt','icon',i):''}
    ${!temporary?btn('fork','GitBranch','Ramificar conversa','icon',i):''}
    ${btn('carry','ClipboardCopy','Levar para outra IA','icon',i)}
    </div></div></div>
    ${i===current.messages.length-1?`<div class="failure" role="alert">${icon('CloudOff')}<div><b>Modelo indisponível</b>
    <p>ALV ${models[m.model][0]} ${t('está sem conexão com a API. A mensagem ficou neste dispositivo e não consumiu sua cota.')}</p>
    <button class="link" data-do="reuse" data-v="${i}">Reutilizar mensagem</button>
    <button class="link" data-do="carry" data-v="${i}">Levar para outra IA</button></div></div>`:''}
    </article>`).join('')||'');
  requestAnimationFrame(()=>{$('#scroll').scrollTop=$('#scroll').scrollHeight});
}
async function send(){
  if(supervised()){gate();return}
  if(remaining()<=0){render();return}
  if($('#send').disabled)return;
  const text=msg.value.trim(), stamp=Date.now();
  const attached=contextText(contextNow());
  const note=structuredClone(contextNow());
  clearCurrentDraft();
  if(!current){
    current={id:id(),title:(text||files[0].name).slice(0,65),messages:[],space:scope,pin:false,at:stamp};
    if(!temporary)state.chats.push(current);
  }
  // Offline sends consume zero quota. Only a future trusted server may charge usage.
  current.context=note;
  current.messages.push({text,context:attached,memIds:activeMemories().map(m=>m.id),at:stamp,files,model:state.model,think:state.think});
  current.at=stamp; files=[]; msg.value='';render();
  labDraft=null;if(!temporary)await save();
}
function go(chat=null,folder='',temp=!state.history){
  exitShop();
  if(rec){toast('Finalize o áudio primeiro.',true);return}
  leaveDraft();labDraft=null;
  attachVersion++;files=[];msg.value='';current=chat;scope=chat?chat.space:folder;temporary=chat?false:temp;
  restoreDraft();
  app.classList.remove('open');closePop();modal.close();render();
}
function replaceDraft(fn){
  if(files.length||temporary&&(current||msg.value)){
    confirmBox('Continuar?',temporary?'A conversa temporária será descartada.':'Os anexos deste rascunho serão descartados.',fn);
  }else fn();
}
function closePop(){pop.hidden=true;menuAnchor=null}
function menu(el,markup,up=false,wide=false){
  if(menuAnchor===el){closePop();return}
  menuAnchor=el;
  pop.className=wide?'wide':'';pop.hidden=false;html(pop,markup);
  const r=el.getBoundingClientRect(),h=pop.offsetHeight,w=pop.offsetWidth;
  let x=Math.max(10,Math.min(r.left,innerWidth-w-10));
  let y=up?r.top-h-9:r.bottom+8;
  if(y+h>innerHeight-10)y=r.top-h-8;
  pop.style.left=x+'px';pop.style.top=Math.max(10,Math.min(y,innerHeight-h-10))+'px';
  pop.querySelector('button')?.focus({preventScroll:true});
}
function show(title,body,wide=false){
  closePop();modal.className=wide?'wide':'';
  html(modal,`<div class="dialogHead"><h2 class="fit" id="modalTitle">${esc(t(title))}</h2>${btn('close','X','Fechar')}</div>${body}`);
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;modal.querySelector('input[autofocus],textarea[autofocus]')?.focus();
}
const foot=(label,cls='primary')=>`<div class="foot"><button type="button" class="btn" data-do="close">Cancelar</button><button class="${cls}" type="submit">${esc(t(label))}</button></div>`;
let submit;
function form(title,body,label,fn,cls){
  show(title,`<form class="content">${body} ${foot(label,cls)}</form>`);
  submit=fn;
}
modal.addEventListener('submit',async e=>{
  e.preventDefault();const b=e.submitter;
  if(b)b.disabled=true;
  try{await submit(new FormData(e.target))}finally{if(b)b.disabled=false}
});
function confirmBox(title,copy,fn){
  form(title,`<p>${esc(t(copy))}</p>`,'Continuar',async()=>{modal.close();await fn()},'red');
}
function spaceForm(s){
  let c=s?.c??3;
  form(s?'Editar espaço':'Criar espaço',`<label>Nome do espaço<input name="title" required autofocus maxlength="46" value="${esc(s?spaceTitle(s):'')}"></label>
    <div class="colors">${[0,1,2,3,4].map(i=>`<button type="button" aria-label="${t('Cor')} ${i+1}" class="dot c${i} ${c===i?'selected':''}" data-do="color" data-v="${i}"></button>`).join('')}</div>`,
    'Salvar',async data=>{
      const title=data.get('title').trim();
      if(!title)return toast('Digite um nome.',true);
      c=Number($('.colors .selected').dataset.v);
      if(s)Object.assign(s,{title,c,initial:false});else {s={title,c,id:id()};state.spaces.push(s);collapsed=false}
      modal.close();render();await save();toast('Espaço salvo.');
    });
}
function moveTo(c){
  const spaces=[{id:'',title:t('Sem espaço'),c:3},...state.spaces];
  show('Mover conversa',`<div class="content">${spaces.map(s=>nav('move','Folder',spaceTitle(s),c.id+':'+s.id,'c'+s.c,'',c.space===s.id)).join('')}</div>`)
}
function findChats(){
  show('Buscar conversas',`<div class="content"><input id="query" autofocus placeholder="${t('Buscar por texto ou arquivo')}" aria-label="${t('Buscar conversas')}"><div id="results"></div></div>`);
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  $('#query').oninput=e=>{
    const term=norm(e.target.value.trim());
    const result=state.chats.filter(c=>norm(c.title).includes(term)||c.messages.some(m=>norm(m.text).includes(term)||m.files.some(f=>norm(f.name+' '+(f.index||'')).includes(term)))).sort(byTime);
    $('#results').innerHTML=result.map(c=>`<button class="nav" data-do="chat" data-v="${c.id}">${icon('MessageSquare')}${raw(c.title)}</button>`).join('')||`<p>${t('Nenhuma conversa encontrada.')}</p>`;
  };
  $('#query').dispatchEvent(new Event('input'));
}

const imageTypes=['image/png','image/jpeg','image/webp','image/gif'];
const maxFile=5*1024*1024;
const textExt=/\.(txt|md|json|csv|js|ts|py|lua|luau|css|html|xml|log|jsx|tsx|yaml|yml)$/i;
const accepted='image/png,image/jpeg,image/webp,image/gif,.pdf,.txt,.md,.csv,.json,.doc,.docx,.xls,.xlsx,.pptx,.py,.js,.ts,.lua,.luau,.css,.html,.log,.xml,.tsx,.jsx,.yaml,.yml';
function readURL(blob){
  return new Promise((resolve,reject)=>{
    const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob)
  });
}
async function attach(list,audio=false){
  const version=attachVersion;loading++;updateSend();
  try{
    for(const f of list){
      if(version!==attachVersion)break;
      if(files.length===4){toast('Máximo de 4 anexos por mensagem.',true);break}
      if(f.size>maxFile||!f.size){toast('O arquivo deve ter conteúdo e até 5 MB.',true);continue}
      let type=imageTypes.includes(f.type)?f.type:audio&&/^audio\/(webm|mp4|ogg)/.test(f.type)?f.type.split(';')[0]:textExt.test(f.name)?'text/plain':/\.(pdf|docx?|xlsx?|pptx)$/i.test(f.name)?'application/octet-stream':'';
      if(!type){toast('Formato de arquivo incompatível.',true);continue}
      const data=await readURL(f.slice(0,f.size,type));
      const index=type==='text/plain'?await f.slice(0,65536).text():'';
      if(version===attachVersion&&files.length<4)files.push({name:f.name,type,size:f.size,data,index});
    }
  }catch{toast('Erro ao ler o arquivo.',true)}
  finally{loading--;renderFiles()}
}
$('#file').onchange=e=>{attach([...e.target.files]);e.target.value=''};
function choose(onlyImages){
  $('#file').accept=onlyImages?imageTypes.join(','):accepted;
  $('#file').click();
}
function download(name,href){
  const link=document.createElement('a');link.href=href;link.download=name;link.click();
}
function exportChats(){
  const url=URL.createObjectURL(new Blob([JSON.stringify({chats:state.chats,spaces:state.spaces,prompts:state.prompts,drafts:state.drafts},null,2)],{type:'application/json'}));
  download('alvynera-chats.json',url);setTimeout(()=>URL.revokeObjectURL(url),30000);
}
let previewFile,libFiles=[];
function library(){
  libFiles=state.chats.slice().sort(byTime).flatMap(c=>c.messages.flatMap(m=>m.files.map(f=>({f,c}))));
  show('Arquivos',`<div class="content"><p>Arquivos salvos nas conversas deste navegador.</p>${libFiles.map(({f,c},i)=>`<div class="row"><button class="nav fit" data-do="libPreview" data-v="${i}">${icon('FileText')}${raw(f.name)}</button>${btn('chat','MessageSquare','Abrir conversa','icon',c.id)}</div>`).join('')||'<div class="emptyNote">Nenhum arquivo ainda.</div>'}</div>`)
}
function preview(f){
  previewFile=f;
  show('Anexo',`<div class="content"><h3 data-raw class="fit">${esc(f.name)}</h3>
    ${f.type.startsWith('image/')?`<img class="preview" alt="" src="${f.data}">`:f.type.startsWith('audio/')?`<audio class="full" controls src="${f.data}"></audio>`:f.index?`<pre data-raw>${esc(f.index)}</pre>`:`<p>${Math.ceil(f.size/1024)} KB</p>`}
    <div class="foot"><button class="primary" data-do="download">${icon('Download')}Baixar arquivo</button></div></div>`)
}
async function record(){
  if(rec){rec.stop();return}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return toast('Gravação indisponível neste navegador.',true);
  if(files.length>=4)return toast('Máximo de 4 anexos por mensagem.',true);
  const version=attachVersion;
  try{
    $('#mic').disabled=true;
    mediaStream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(attachVersion!==version){mediaStream.getTracks().forEach(t=>t.stop());controls();return}
    const recorder=rec=new MediaRecorder(mediaStream), chunks=[];
    recorder.ondataavailable=e=>chunks.push(e.data);
    recorder.onstop=()=>{
      mediaStream.getTracks().forEach(t=>t.stop());clearTimeout(recordTimer);
      const mime=recorder.mimeType,ext=mime.includes('mp4')?'mp4':mime.includes('ogg')?'ogg':'webm';
      rec=null;controls();
      if(attachVersion===version)attach([new File(chunks,'audio.'+ext,{type:mime})],true);
    };
    recorder.start();recordTimer=setTimeout(()=>{if(rec?.state==='recording')rec.stop()},60000);controls();
  }catch{rec=null;mediaStream?.getTracks().forEach(t=>t.stop());controls();toast('Não foi possível acessar o microfone.',true)}
}
async function photo(f){
  if(!f)return;
  if(f.size>maxFile||!imageTypes.includes(f.type))return toast('Escolha uma imagem de até 5 MB.',true);
  try{
    const img=await createImageBitmap(f),canvas=document.createElement('canvas'),s=Math.min(img.width,img.height);
    canvas.width=canvas.height=200;
    canvas.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,200,200);img.close();
    avatarDraft=canvas.toDataURL('image/webp',.88);
    if($('.photoRow'))$('.photoRow .avatar').outerHTML=avatar(avatarDraft);
  }catch{toast('Erro ao ler o arquivo.',true)}
}
$('#photo').onchange=e=>{photo(e.target.files[0]);e.target.value=''};
const toggle=(key,title,note='')=>`<label><span class="row"><span>${t(title)}<small>${t(note)}</small></span><input type="checkbox" data-option="${key}" ${state[key]?'checked':''}></span></label>`;
function settingsPage(tab=0){
  const locked=Vault.protected();
  avatarDraft=state.photo;
  let body=[
    `<form id="profileForm"><div class="photoRow">${avatar()}<button class="btn" type="button" data-do="photo">Alterar foto</button>${btn('removePhoto','Trash2','Remover foto')}</div>
      <label>Nome de exibição<input data-raw name="display" maxlength="36" value="${esc(state.name)}" placeholder="${t('Visitante')}"></label>
      <p>Perfil local neste navegador.</p>${actionBtn("titles","Títulos","Stars")} ${actionBtn("frames","Molduras","Gem")} ${openAccount()} ${actionBtn("connectors","Conectores","Unlink")}
      <div class="foot"><button class="primary" type="submit">Salvar alterações</button></div></form>`,
    `<p>Proteja o perfil, os anexos e o histórico neste navegador com uma senha local.</p>
      <div class="row"><span>Criptografia local<small>${locked?'Ativada':'Desativada'}</small></span><button class="btn" data-do="password" ${storageOK&&crypto.subtle?'':'disabled'}>${locked?'Alterar senha':'Criar senha'}</button></div>
      ${locked?`<label>Bloquear por inatividade<select data-option="lock">${[1,5,15,30].map(m=>`<option value="${m}" ${state.lock===m?'selected':''}>${m} min</option>`).join('')}</select></label>
      <div class="foot"><button class="btn danger" data-do="removePassword">Remover senha</button><button class="primary" data-do="lock">Bloquear agora</button></div>`:''}
      <div class="row"><small>Ative a verificação em duas etapas no provedor da conta. A senha local protege apenas os dados salvos neste navegador.</small></div>`,
    `<b>${t(planNow().title)}</b><div class="row"><span>Pontos disponíveis</span><strong>${remaining()} / ${state.usage.limit}</strong></div>
    <progress max="${state.usage.limit}" value="${remaining()}"></progress>
    <p>A cota renova à meia-noite de Brasília. Modelos offline não descontam mensagens.</p>
    <div class="foot">${actionBtn('limits','Ver opções de cota','Gauge','','primary')}</div>
    <label>Simular aviso de cota<select data-option="simulation">
    ${[[60,'Sem simulação'],[5,'5 pontos restantes'],[0,'Cota esgotada']].map(([k,l])=>`<option value="${k}" ${(previewQuota??60)===k?'selected':''}>${t(l)}</option>`).join('')}</select></label>
    ${models.map(m=>`<div class="row"><span>ALV ${m[0]}</span><small>Offline</small></div>`).join('')}`,
    `${toggle('history','Salvar novas conversas','Desative para iniciar conversas temporárias.')}
      ${toolsBtn('hub','Backup e sincronização','Database','data')}
      <div class="row"><span>Conversas salvas</span><b>${state.chats.length}</b></div>
      <div class="row"><span>Exportar dados<small>O arquivo JSON inclui os anexos e não tem senha.</small></span><button class="btn" data-do="export">Exportar</button></div>
      <div class="row"><button class="btn danger" data-do="clearChats">Excluir todo o histórico</button></div>`,
    `${toolsBtn("hub","Aparência","Palette","look")}<label>Idioma<select data-option="lang">${[['pt-BR','Português (Brasil)'],['en','English'],['es','Español']].map(([v,l])=>`<option value="${v}" ${v===state.lang?'selected':''}>${l}</option>`).join('')}</select></label>
      ${toggle('enter','Enviar com Enter','Use Shift + Enter para pular uma linha no computador.')}
      <div class="row"><span>Modelo selecionado</span><b>ALV ${models[state.model][0]}</b></div>`,
    `${toggle('notices','Avisos de confirmação','Exibir balões ao salvar ou copiar.')}<div class="row"><small>Alertas de segurança, erros e limites continuam visíveis.</small></div>`,
    `<details open><summary>Por que a IA não responde?</summary><p>Os três modelos estão sem API. Você pode preparar mensagens e reutilizá-las depois.</p></details>
      <details><summary>Como usar os espaços?</summary><p>Crie um espaço com o botão + no menu lateral. Abra o espaço para conversar ou mova uma conversa pelo menu de opções.</p></details>
      <details><summary>Onde ficam meus arquivos?</summary><p>Os anexos ficam neste navegador. A busca inclui nomes e os primeiros 64 KB de arquivos de texto. Limpar os dados do site apaga o histórico local.</p></details>
      <details><summary>Como enviar áudio?</summary><p>Toque no microfone para gravar até um minuto e toque novamente para anexar o áudio.</p></details>`
  ][tab];
  show('Configurações',`<div class="setGrid"><div class="tabs">${settings.map(([l,ic],i)=>nav('tab',ic,l,i,'','',i===tab)).join('')}</div><div class="content"><h3>${settings[tab][0]}</h3>${body}</div></div>`,true);
  const active=$('.tabs .selected');$('.tabs').scrollLeft=active.offsetLeft-15;
  submit=async data=>{
    state.name=data.get('display').trim();state.photo=avatarDraft;modal.close();render();
    if(await save())toast('Perfil atualizado.');
  };
}
modal.addEventListener('change',async e=>{
  const k=e.target.dataset.option;if(!k)return;
  if(k==='simulation'){
    const value=Number(e.target.value);
    previewQuota=value===60?null:value;
    modal.close();app.classList.remove('open');exitShop();render();return;
  }
  state[k]=e.target.type==='checkbox'?e.target.checked:k==='lock'?Number(e.target.value):e.target.value;
  if(k==='history'&&!current&&!msg.value&&!files.length&&!contextText(contextNow())){temporary=!state.history;restoreDraft()}
  render();if(k==='lock'&&shopTab==='account')shopView();if(k==='lang'){try{localStorage.setItem('alv-ui-lang',state.lang)}catch{}settingsPage(4)}await save();
});
function password(remove=false){
  const old=Vault.protected();
  form(remove?'Remover senha':old?'Alterar senha':'Criar senha',`
    <p>${remove?'Os dados locais deixarão de ser criptografados.':'Use ao menos 12 caracteres e uma senha exclusiva para este aparelho. Se perder a senha, não será possível recuperar o histórico protegido.'}</p>
    ${old?'<label>Senha atual<input name="old" type="password" autocomplete="current-password" required></label>':''}
    ${remove?'':'<label>Nova senha<input name="pass" type="password" minlength="12" maxlength="160" autocomplete="new-password" required></label><label>Repetir senha<input type="password" name="again" autocomplete="new-password" required></label>'}`,
    remove?'Remover senha':'Salvar',async data=>{
      if(!remove&&data.get('pass').trim().length<12)return toast('Use pelo menos 12 caracteres, sem contar espaços nas pontas.',true);
      if(!remove&&data.get('pass')!==data.get('again'))return toast('As senhas não coincidem.',true);
      if(old){try{await Vault.verify(data.get('old'))}catch{return toast('Senha incorreta.',true)}}
      if(await save(remove?'':data.get('pass'))){modal.close();side();if(shopTab)shopView();toast('Segurança atualizada.')}
    });
}
let lastUse=Date.now(),locking=false;
function activity(){lastUse=Date.now()}
for(const event of ['pointerdown','pointermove','keydown','input','touchstart'])document.addEventListener(event,activity,{passive:true});
async function lock(){
  if(locking||!Vault.protected())return;
  leaveDraft();
  locking=true;app.hidden=true;modal.close();closePop();$('#alerts').replaceChildren();
  mediaStream?.getTracks().forEach(t=>t.stop());await Vault.ready();location.reload();
}
setInterval(()=>{if(Date.now()-lastUse>state.lock*60000)lock()},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastUse>state.lock*60000)lock()});
function unlock(){
  unlocking=true;
  try{state.lang=localStorage.getItem('alv-ui-lang')||'pt-BR'}catch{}
  html(modal,`<form class="content"><div class="brand flex">${logo}<h2 id="modalTitle">Alvynera</h2></div><p>Perfil local protegido</p>
    <label>Senha local<input name="pass" type="password" autocomplete="current-password" required autofocus></label>
    <div class="foot"><button type="submit" class="primary">Desbloquear</button></div></form>`);
  modal.showModal();
  submit=async data=>{
    try{state=await Vault.open(data.get('pass'));unlocking=false;modal.close();start()}
    catch{const input=modal.querySelector('input[type=password]');if(input)input.value='';toast('Senha incorreta.',true)}
  };
}
modal.addEventListener('close',()=>{if(!modal.open){modal.querySelectorAll('input[type=password]').forEach(el=>{el.value=''});modal.replaceChildren();submit=null}});
modal.addEventListener('cancel',e=>{if(unlocking)e.preventDefault()});
modal.addEventListener('click',e=>{
  const r=modal.getBoundingClientRect();
  if(!unlocking&&e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
});

document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-do]');
  if(!b){if(!pop.contains(e.target))closePop();return}
  const a=b.dataset.do,v=b.dataset.v||'',n=Number(v),s=spaceBy(v),c=state.chats.find(x=>x.id===v);
  if(!['models','add','thinking','spaceMenu','chatMenu'].includes(a))closePop();
  if(storeAction(a,v,b))return;
  if(['new','search','library','prompts','space','chat','exitSpace'].includes(a))exitShop();
  if(workspaceAction(a,v,b))return;
  switch(a){
    case 'close': if(!unlocking)modal.close();break;
    case 'dismiss': b.closest('.toast').remove();break;
    case 'sidebar': app.classList.toggle(innerWidth<=820?'open':'closed');break;
    case 'new':newConversation();break;
    case 'search':findChats();break;
    case 'library':library();break;
    case 'temp':replaceDraft(()=>go(null,scope,!temporary));break;
    case 'endSimulation':previewQuota=null;render();break;
    case 'quota':settingsPage(2);break;
    case 'settings':settingsPage();break;
    case 'preferences':settingsPage(4);break;
    case 'privacy':settingsPage(3);break;
    case 'tab':settingsPage(n);break;
    case 'lock':lock();break;
    case 'photo':$('#photo').click();break;
    case 'removePhoto':avatarDraft='';$('.photoRow .avatar').outerHTML=avatar('');break;
    case 'password':password();break;
    case 'removePassword':password(true);break;
    case 'export':recoverLocal();break;
    case 'clearChats':confirmBox('Excluir histórico?','Todas as conversas salvas e seus anexos serão excluídos deste navegador.',async()=>{
      state.chats=[];state.memories=state.memories.filter(m=>!m.target.startsWith('chat:'));state.drafts={};state.lastDraft='';clearTimeout(draftTimer);draftChanged=false;libFiles=[];previewFile=null;
      if(!temporary){current=null;scope='';msg.value='';files=[];attachVersion++;restoreDraft();render()}else render();await save()
    });break;
    case 'models':
      menu(b,'<div class="intro"><span>Modelos</span><span>Offline</span></div>'+models.map(([name,ic,copy],i)=>nav('model',ic,'ALV '+name,i,'c'+[3,0,2][i],copy,i===state.model)).join(''),false,true);break;
    case 'model':ecoMode(false);state.model=n;header();controls();meter();await save();break;
    case 'thinking':
      menu(b,'<div class="intro">Raciocínio</div>'+thought.map(([name,ic,copy],i)=>nav('think',ic,name,i,'',copy,state.think===i)).join(''),true,true);break;
    case 'think':ecoMode(false);state.think=n;header();controls();await save();break;
    case 'start':openTemplate(builtins()[n]);break;
    case 'add':menu(b,
      nav('hub','Sparkles','Comparar modelos','lab')+nav('hub','Brain','Memórias','memories')+nav('connectors','Unlink','Conectores')+nav('files','Paperclip','Anexar arquivo')+nav('image','Image','Adicionar imagem')+nav('snippet','CodeXml','Colar código')+
      '<div class="line"></div>'+nav('prompts','BookMarked','Prompts')+nav('saveDraft','BookmarkPlus','Salvar como prompt')+nav('carryDraft','ClipboardCopy','Levar para outra IA')+
      '<div class="line"></div>'+nav('temp','MessageCircleDashed','Conversa temporária','','','',temporary)+
      '<div class="intro">Até 4 arquivos de 5 MB cada</div>',true);break;
    case 'files':choose(false);break;
    case 'image':choose(true);break;
    case 'snippet':
      form('Colar código','<textarea rows="8" name="code" maxlength="150000" autofocus required spellcheck="false" aria-label="Código"></textarea>','Anexar',d=>{
        modal.close();attach([new File([d.get('code')],'snippet.txt',{type:'text/plain'})])
      });break;
    case 'record':await record();break;
    case 'detach':files.splice(Number(v.split('-')[1]),1);renderFiles();break;
    case 'preview':{
      const [i,j]=v.split('-');preview(i==='d'?files[j]:current.messages[i].files[j]);break
    }
    case 'libPreview':preview(libFiles[n].f);break;
    case 'download':download(previewFile.name,previewFile.data);break;
    case 'send':await send();break;
    case 'copy':try{await navigator.clipboard.writeText(current.messages[n].text);toast('Mensagem copiada.')}catch{toast('Não foi possível copiar.',true)}break;
    case 'editMessage':editTurn(n);break;
    case 'revision':{const [index,next]=v.split(':').map(Number);changeTurn(index,next);break}
    case 'reuse':{
      const m=current.messages[n];const reuse=()=>{msg.value=m.text;scheduleDraft();files=m.files.slice();renderFiles();resize();msg.focus()};
      if(msg.value||files.length)confirmBox('Continuar?','O rascunho atual será substituído.',reuse);else reuse();break
    }
    case 'folders':collapsed=!collapsed;side();break;
    case 'addSpace':spaceForm();break;
    case 'space':replaceDraft(()=>go(null,scope===v?'':v));break;
    case 'exitSpace':replaceDraft(()=>go());break;
    case 'spaceMenu':menu(b,nav('editSpace','Pencil','Editar espaço',v)+nav('deleteSpace','Trash2','Excluir espaço',v,'danger'));break;
    case 'editSpace':spaceForm(s);break;
    case 'color':$('.colors .selected').classList.remove('selected');b.classList.add('selected');break;
    case 'deleteSpace':confirmBox('Excluir espaço?','As conversas ficarão em Recentes.',async()=>{
      state.memories=state.memories.filter(m=>m.target!=='space:'+s.id);state.spaces=state.spaces.filter(f=>f!==s);state.chats.forEach(chat=>{if(chat.space===v)chat.space=''});
      if(scope===v)scope='';delete state.drafts[v];render();await save()
    });break;
    case 'chat':if(c)replaceDraft(()=>go(c));break;
    case 'chatMenu':menu(b,nav('rename','Pencil','Renomear',v)+nav('pin',c.pin?'PinOff':'Pin',c.pin?'Desafixar':'Fixar',v)+nav('moveChat','FolderInput','Mover conversa',v)+nav('deleteChat','Trash2','Excluir conversa',v,'danger'));break;
    case 'rename':form('Renomear',`<label>Título<input autofocus name="title" maxlength="90" required value="${esc(c.title)}"></label>`,'Salvar',async d=>{
      if(!d.get('title').trim())return toast('Digite um nome.',true);
      c.title=d.get('title').trim();modal.close();side();renderWorkspace();await save()
    });break;
    case 'pin':c.pin=!c.pin;side();await save();break;
    case 'moveChat':moveTo(c);break;
    case 'move':{
      const [key,target]=v.split(':'),chat=state.chats.find(x=>x.id===key);
      chat.space=target;if(current===chat)scope=target;
      modal.close();side();renderWorkspace();await save();toast('Conversa movida.');break
    }
    case 'deleteChat':confirmBox('Excluir conversa?','A conversa e os anexos serão excluídos deste navegador.',async()=>{
      state.memories=state.memories.filter(m=>m.target!=='chat:'+c.id);state.chats=state.chats.filter(x=>x!==c);if(current===c){clearTimeout(draftTimer);draftChanged=false;current=null;msg.value='';files=[];attachVersion++;restoreDraft();render()}else side();await save()
    });break;
  }
});
msg.addEventListener('input',()=>{resize();scheduleDraft()});
msg.addEventListener('keydown',e=>{
  if(e.key==='/'&&!msg.value&&!e.ctrlKey&&!e.metaKey){e.preventDefault();promptLibrary();return}
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&((state.enter&&matchMedia('(pointer:fine)').matches)||e.ctrlKey||e.metaKey)){
    e.preventDefault();send();
  }
});
msg.addEventListener('paste',e=>{
  if(e.clipboardData.files.length){e.preventDefault();attach([...e.clipboardData.files])}
});
document.addEventListener('keydown',e=>{
  if(modal.open)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();findChats()}
  if(e.key==='Escape'){if(shopTab){exitShop();return}if(menuAnchor){menuAnchor.focus();closePop()}else app.classList.remove('open')}
  if(!pop.hidden&&['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();const list=[...pop.querySelectorAll('button')];list[(list.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()
  }
});
window.addEventListener('resize',()=>{closePop();if(innerWidth>820)app.classList.remove('open')});
document.addEventListener('dragover',e=>{e.preventDefault();if(!modal.open&&e.dataTransfer.types.includes('Files'))$('#composer').classList.add('drag')});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#composer').classList.remove('drag')});
document.addEventListener('drop',e=>{
  e.preventDefault();$('#composer').classList.remove('drag');if(!modal.open&&e.dataTransfer.files.length)attach([...e.dataTransfer.files])
});
function start(){
  activity();temporary=!state.history;app.hidden=false;
  initHub();state.prompts??=[];capturePeaks();initStore();state.drafts??={};
  if(!temporary){
    const chat=state.chats.find(c=>c.id===state.lastDraft&&c.draft);
    if(chat){current=chat;scope=chat.space}
    else if(state.lastDraft&&state.drafts[state.lastDraft]&&spaceBy(state.lastDraft))scope=state.lastDraft;
    restoreDraft();
  }
  render();openSection();requestTransfer();checkDevice()
}
(async()=>{
  try{
    await bindVault();const stored=await Vault.open();
    if(stored==='locked'){unlock();return}
    if(stored)state=stored;
  }catch{storageOK=false}
  start();
})();
