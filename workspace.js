'use strict';
// Workspace features are local. Temporary chats never acquire a draft or a context in storage.
let workspaceContext={note:'',clips:[]},draftTimer,draftChanged=false,chosenClips=[],promptList=[];
function contextNow(){return current?.context||workspaceContext}
function contextText(ctx){
  return [ctx.note,...ctx.clips.map(c=>c.text)].filter(Boolean).join('\n\n');
}
function draftKey(){return scope||'home'}
function restoreDraft(){
  const draft=temporary?null:current?current.draft:state.drafts[draftKey()];
  msg.value=draft?.text||'';
  workspaceContext=current?.context||draft?.context||{note:'',clips:[]};
  draftChanged=false;
}
function clearCurrentDraft(){
  clearTimeout(draftTimer);draftChanged=false;
  if(temporary)return;
  if(current)delete current.draft;
  else delete state.drafts[draftKey()];
  if(state.lastDraft===(current?.id||draftKey()))state.lastDraft='';
}
function leaveDraft(){
  clearTimeout(draftTimer);
  if(!session.signed||temporary||!draftChanged||!storageOK)return;
  const value={text:msg.value,context:contextNow()};
  clearCurrentDraft();
  if(value.text||!current&&contextText(value.context)){
    if(current)current.draft=value;
    else state.drafts[draftKey()]=value;
    state.lastDraft=current?.id||draftKey();
  }
  return save();
}
function scheduleDraft(){
  if(!session.signed||temporary)return;
  draftChanged=true;clearTimeout(draftTimer);
  draftTimer=setTimeout(leaveDraft,500);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!unlocking)leaveDraft()});
function newConversation(){
  if(rec)return toast('Finalize o áudio primeiro.',true);
  if(!current&&(msg.value||files.length||contextText(contextNow()))){
    confirmBox('Nova conversa','Descartar o rascunho e o contexto atuais?',()=>{
      clearCurrentDraft();go(null,scope);save();msg.focus()
    });
  }else replaceDraft(()=>{go(null,scope);msg.focus()});
}
function renderWorkspace(){
  if(isGuest()){
    $('#selectedContext').hidden=true;
    const trail=$('#trail');
    trail.hidden=!current;
    html(trail,current?`<span class="visitorSession">${icon('MessageCircleDashed')}Sem histórico</span>
       <div class="spacer"></div>${actionBtn('new','Nova conversa','SquarePen')}`:'');
    return;
  }
  const c=contextNow(), chip=$('#selectedContext');
  const memoryCount=activeMemories().length;
  const exists=!!contextText(c);
  chip.hidden=!exists&&!memoryCount;
  chip.innerHTML=exists?`<button data-do="context">${icon('Layers')}${raw(c.note||c.clips[0]?.text)}</button>${btn('resetContext','X','Limpar contexto')}`:'';
  if(memoryCount)chip.insertAdjacentHTML('beforeend',`<button data-do="hub" data-v="memories">${icon('Brain')}${t('Memórias')} · ${memoryCount}</button>`);
  $('#ctx').classList.toggle('on',exists||!!memoryCount);
  const trail=$('#trail');
  trail.hidden=!current;
  if(current){
    const parent=state.chats.find(it=>it.id===current.parent);
    const related=state.chats.filter(it=>it.parent===current.id);
    html(trail,`<div class="trailTitle">${parent?btn('chat','GitBranch','Conversa original','icon',parent.id):icon('MessageSquare','muted')}${raw(current.title)}</div>
      <div class="spacer"></div>
      ${!temporary?`<button class="btn" data-do="branches">${icon('GitBranch')}<span>Versões</span>${related.length||''}</button>`:''}
      ${btn('carryDraft','FileDown','Levar para outra IA')}`);
  }else trail.replaceChildren();
}
function setContext(newValue){
  workspaceContext=newValue;
  if(current)current.context=newValue;
  let saved;
  if(!temporary){scheduleDraft();saved=leaveDraft()}
  renderWorkspace();meter();return saved;
}
function contextEditor(fromWallet=false){
  chosenClips=structuredClone(contextNow().clips);
  const pool=[];
  for(const chat of state.chats.slice().sort(byTime)){
    for(let i=chat.messages.length-1;i>=0;i--){
      const text=chat.messages[i].text;
      if(text)pool.push({key:chat.id+'-'+i,title:chat.title,text});
    }
  }
  for(const clip of chosenClips)if(!pool.some(x=>x.key===clip.key))pool.unshift(clip);
  form('Contexto',`<p>Defina as instruções que acompanham as próximas mensagens desta conversa.</p>
  <label>Instruções<textarea id="ctxText" name="note" maxlength="5000" rows="4" placeholder="${t('Ex. Explique em português e use exemplos de Luau.')}">${esc(contextNow().note)}</textarea></label>
  ${pool.length?`<label>Trechos de outras conversas<input id="findClips" type="search" placeholder="${t('Buscar mensagens')}"></label><div id="clips"></div><small id="clipCount"></small>`:''}
  <div class="minorActions"><button type="button" data-do="clearChoices" class="link">Limpar seleção</button></div>
  <small>Trechos incluídos ficam copiados nas mensagens salvas.</small>`,'Aplicar contexto',async data=>{
    const note=data.get('note').trim();
    const applies=note||chosenClips.length;
    const changed=note!==contextNow().note||JSON.stringify(chosenClips)!==JSON.stringify(contextNow().clips);
    const saved=setContext({note,clips:chosenClips});modal.close();msg.focus();
    if(applies&&(temporary||await saved)){
      if(changed)trackQuotaActivity('context');
      if(!temporary)await goal('context',fromWallet);
    }
  });
  function paint(){
    if(!pool.length)return;
    const q=$('#findClips').value.toLowerCase().trim();
    const matches=pool.map((c,i)=>({c,i})).filter(({c})=>(c.title+' '+c.text).toLowerCase().includes(q));
    $('#clips').innerHTML=matches.slice(0,80).map(({c,i})=>`<label class="clip"><input type="checkbox" data-clip="${i}" ${chosenClips.some(x=>x.key===c.key)?'checked':''}><span data-raw><small class="block fit">${esc(c.title)}</small>${esc(c.text.slice(0,160))}</span></label>`).join('')||esc(t('Nenhuma conversa encontrada.'));
    count()
  }
  function count(){$('#clipCount').textContent=t('Selecionados')+' · '+chosenClips.length+' / 8'}
  if(pool.length){
    $('#findClips').oninput=paint;
    $('#clips').onchange=e=>{
      const c=pool[Number(e.target.dataset.clip)];
      if(e.target.checked){
        if(chosenClips.length>=8){e.target.checked=false;return toast('Selecione até 8 trechos.',true)}
        chosenClips.push(c);
      }else chosenClips=chosenClips.filter(x=>x.key!==c.key);
      count();
    };
  }
  paint();
  $('[data-do="clearChoices"]').onclick=()=>{chosenClips=[];$('#ctxText').value='';paint()};
}
function branch(index){
  if(rec)return toast('Finalize o áudio primeiro.',true);
  const original=current;
  const title=(original.title.slice(0,55)+' · '+t('Versão')+' '+(state.chats.filter(c=>c.parent===original.id).length+2));
  form('Ramificar conversa',`<p>Crie uma versão até a mensagem escolhida e continue sem alterar a original.</p>
    <label>Título<input autofocus required name="title" maxlength="90" value="${esc(title)}"></label>
    ${files.length?'<p>Os anexos deste rascunho serão descartados.</p>':''}`,'Criar versão',async data=>{
      const name=data.get('title').trim();
      if(!name)return toast('Digite um nome.',true);
      const fork={id:id(),parent:original.id,title:name,space:original.space,pin:false,at:Date.now(),messages:structuredClone(original.messages.slice(0,index+1)).map(m=>({...m,star:0})),context:{note:original.messages[index].context||'',clips:[]}};
      state.chats.push(fork);go(fork);msg.focus();if(await save())toast('Versão criada.');
    })
}
function branches(){
  const parent=state.chats.find(c=>c.id===current.parent),root=parent||current;
  const entries=[root,...state.chats.filter(c=>c.parent===root.id||c.parent===current.id)];
  show('Versões',`<div class="content">${entries.map(c=>`<button class="nav ${c===current?'selected':''}" data-do="chat" data-v="${c.id}">${icon(c===current?'Check':'GitBranch')}${raw(c.title)}</button>`).join('')}
    <div class="foot"><button data-do="fork" data-v="${current.messages.length-1}" class="primary">Criar versão</button></div></div>`);
}
function builtins(){
  const examples=[
    ['Explorar uma ideia','Sugira cinco ideias sobre {tema}. Para cada uma, explique a vantagem e o primeiro passo para testar.'],
    ['Escrever um texto','Escreva um texto sobre {tema} para {público}. Use um tom {tom} e inclua exemplos.'],
    ['Resolver um bug','Estou usando {linguagem}. Esperava {resultado}, mas aconteceu {problema}. Identifique a causa provável e proponha uma correção com um teste.'],
    ['Aprender passo a passo','Ensine {assunto} para alguém de nível {nível}. Explique com um exemplo, proponha um exercício e espere minha resposta antes de corrigir.'],
    ['Retomar um projeto','Vamos continuar {projeto}. Já fiz {progresso}. Meu próximo objetivo é {objetivo}. Comece pela próxima ação concreta.'],
    ['Revisar um texto','Revise a clareza e a gramática do texto abaixo. Preserve a minha voz e mostre as principais mudanças.\\n\\n{texto}']
  ];
  if(isGuest())examples[3]=['Plano de estudos','Monte um plano para estudar {assunto} em {dias} dias, com {minutos} minutos por dia. Divida o tempo entre explicação, prática e revisão. Inclua um exercício por dia.'];
  return examples.map(([name,text],i)=>({name:t(name),text:t(text).replaceAll('\\n','\n'),icon:starts[i]?.[1]||['Folder','NotebookPen'][i-4]}));
}
function promptLibrary(){
  openHub('prompts');
}
function promptsPanel(){
  promptList=[...state.prompts,...builtins()];
  return `<div class="surface"><div class="flex promptSearch"><input id="findPrompt" type="search" autofocus placeholder="${t('Buscar prompts')}" aria-label="${t('Buscar prompts')}"><button class="primary" data-do="createPrompt">${icon('Plus')}Novo</button></div><div id="catalog"></div><small>Digite / no início de uma mensagem para abrir os prompts.</small></div>`;
}
function bindPrompts(){
  const paint=()=>{
    let q=$('#findPrompt').value.toLowerCase();
    $('#catalog').innerHTML=promptList.map((p,i)=>(p.name+' '+p.text).toLowerCase().includes(q)?`<div class="template">
      <button data-do="usePrompt" data-v="${i}" class="promptText"><span class="flex c${i%4}">${icon(p.icon||'Bookmark')}<b class="fit" data-raw>${esc(p.name)}</b></span><span class="excerpt" data-raw>${esc(p.text)}</span></button>
      ${p.id?`<div class="editorTools">${btn('editPrompt','Pencil','Editar prompt','icon',p.id)}${btn('deletePrompt','Trash2','Excluir prompt','icon',p.id)}</div>`:''}</div>`:'').join('')||`<p>${t('Nenhum prompt encontrado.')}</p>`;
  };
  $('#findPrompt').oninput=paint;paint();
}
function editPrompt(p={},seed='',fromWallet=false){
  form(p.id?'Editar prompt':'Salvar como prompt',`<label>Título<input name="name" maxlength="62" value="${esc(p.name||'')}" required autofocus></label>
    <label>Prompt<textarea rows="6" name="text" required maxlength="18000">${esc(p.text||seed)}</textarea></label>
    <small>Use {tema} ou {objetivo} para criar campos preenchíveis.</small>`,'Salvar',async data=>{
      const text=data.get('text').trim(),name=data.get('name').trim();
      if(!text||!name)return toast('Preencha os campos.',true);
      const changed=!p.id||p.text!==text||p.name!==name;
      if(p.id)Object.assign(p,{name,text});else state.prompts.unshift({id:id(),name,text});
      modal.close();capturePeaks(true);if(await save()){if(changed)trackQuotaActivity('prompt');toast('Prompt salvo.');await goal('prompt',fromWallet)}if(shopTab==='achievements'||shopTab==='titles'||shopTab==='hub')shopView();
    })
}
function openTemplate(p){
  const pattern=/\{([\p{L}][\p{L}\p{N} _-]{0,35})\}/gu;
  const keys=[...new Set([...p.text.matchAll(pattern)].map(m=>m[1]))].slice(0,12);
  form(p.name,`<div data-raw class="promptExample">${esc(p.text)}</div>
    ${keys.map((key,i)=>`<label><span data-raw>${esc(key)}</span><input name="v${i}" ${i===0?'autofocus':''} maxlength="1600"></label>`).join('')}
    <small>Você pode editar a mensagem antes de enviar.</small>`,'Inserir na conversa',data=>{
      const text=p.text.replace(pattern,(all,k)=>data.get('v'+keys.indexOf(k))?.trim()||all);
      const output=msg.value?msg.value+'\n\n'+text:text;
      if(output.length>msg.maxLength)return toast('O texto ultrapassa 20.000 caracteres.',true);
      modal.close();exitShop();msg.value=output;app.classList.remove('open');resize();scheduleDraft();msg.focus();
      const first=pattern.exec(output);
      if(first)msg.setSelectionRange(first.index,first.index+first[0].length)
    })
}
function carry(index){
  const past=(current?.messages||[]).slice(0,index===undefined?undefined:index+1);
  const draft=index===undefined&&(msg.value.trim()||files.length);
  const selected=draft?{text:msg.value,files,context:preparedContext()}:past.at(-1)||{text:'',files:[],context:contextText(contextNow())};
  const previous=draft?past:past.slice(0,-1);
  show('Levar para outra IA',`<div class="content">
    <p>Revise e edite o texto antes de copiar. Nada é enviado automaticamente.</p>
    <div id="carryOptions">
    ${selected.context?'<label><input type="checkbox" checked id="withContext">Contexto</label>':''}
    ${previous.length?'<label><input type="checkbox" id="withHistory">Mensagens anteriores</label>':''}
    ${selected.files.length?'<label><input type="checkbox" id="withFiles">Nomes dos anexos</label>':''}</div>
    <textarea id="carryText" rows="9" aria-label="${t('Texto para copiar')}"></textarea>
    <small>O conteúdo dos arquivos não é incluído.</small>
    <div class="foot"><button class="btn" data-do="downloadMD">${icon('Download')}Markdown</button><button class="primary" data-do="copyPacket">${icon('Copy')}Copiar</button></div></div>`,true);
  const preview=()=>{
    const content=[
      $('#withContext')?.checked?'## '+t('Contexto')+'\n'+selected.context:'',
      $('#withHistory')?.checked?'## '+t('Mensagens anteriores')+'\n'+previous.map(m=>m.text).filter(Boolean).join('\n\n'):'',
      selected.text,
      $('#withFiles')?.checked?'## '+t('Arquivos')+'\n'+selected.files.map(f=>f.name).join('\n'):''
    ].filter(Boolean).join('\n\n');
    $('#carryText').value=content;
  };
  $('#carryOptions').onchange=preview;preview();if(!$('#carryText').value)$('#carryText').focus();
}
function workspaceAction(a,v,b){
  switch(a){
    case 'offline':show(chatModel,`<div class="content"><p>O Pulse está offline. Você pode preparar e reutilizar mensagens sem gastar pontos.</p></div>`);break;
    case 'context':contextEditor();break;
    case 'resetContext':setContext({note:'',clips:[]});break;
    case 'snapshot':show('Contexto',`<div class="content"><pre data-raw>${esc(current.messages[v].context)}</pre></div>`);break;
    case 'fork':branch(Number(v));break;
    case 'branches':branches();break;
    case 'prompts':promptLibrary();break;
    case 'usePrompt':openTemplate(promptList[v]);break;
    case 'createPrompt':editPrompt();break;
    case 'editPrompt':editPrompt(state.prompts.find(p=>p.id===v));break;
    case 'bookmark':editPrompt({},current.messages[v].text);break;
    case 'saveDraft':editPrompt({},msg.value);break;
    case 'deletePrompt':confirmBox('Excluir prompt?','O prompt será removido da biblioteca.',async()=>{
      state.prompts=state.prompts.filter(p=>p.id!==v);await save();promptLibrary()
    });break;
    case 'carryDraft':carry();break;
    case 'carry':carry(Number(v));break;
    case 'copyPacket':
    case 'downloadMD':{
      const value=$('#carryText').value;
      if(!value.trim()){toast('Preencha os campos.',true);break}
      if(a==='copyPacket'){
        const fallback=()=>{$('#carryText').select();toast('Selecione e copie o texto manualmente.',true)};
        if(!navigator.clipboard){fallback();break}
        navigator.clipboard.writeText(value).then(()=>{modal.close();toast('Mensagem copiada.')},fallback);
      }else{
        const url=URL.createObjectURL(new Blob([value],{type:'text/markdown;charset=utf-8'}));
        download('alvynera.md',url);setTimeout(()=>URL.revokeObjectURL(url),30000);
      }break;
    }
    default:return false;
  }
  return true
}

function versionPicker(m,i){
  if(!m.edits)return '';
  return `<div class="revision"><button type="button" data-do="revision" data-v="${i}:${m.rev-1}" title="${t('Versão anterior')}" aria-label="${t('Versão anterior')}" ${m.rev===0?'disabled':''}>${icon('ChevronLeft')}</button><small>${m.rev+1}/${m.edits.length}</small><button type="button" data-do="revision" data-v="${i}:${m.rev+1}" title="${t('Próxima versão')}" aria-label="${t('Próxima versão')}" ${m.rev===m.edits.length-1?'disabled':''}>${icon('ChevronRight')}</button></div>`;
}
function editTurn(i){
  const m=current.messages[i],owner=current;
  // Keep the bottom composer and its unsent attachments intact.
  form('Editar mensagem',`<label>Mensagem<textarea name="newText" maxlength="20000" rows="6" autofocus>${esc(m.text)}</textarea></label>
    ${m.files.length?'<small>Os anexos serão mantidos.</small>':''}
    <p>Você pode voltar à versão anterior pelas setas na mensagem.</p>`,'Salvar alterações',async data=>{
      const text=data.get('newText').trim();
      if(!text&&!m.files.length)return toast('Escreva uma mensagem.',true);
      if(current!==owner)return modal.close();
      if(m.text===text)return modal.close();
      const edits=[...(m.edits||[m.text]),text];
      modal.close();await changeTurn(i,edits.length-1,edits);
    });
  const field=$('[name=newText]');
  field.setSelectionRange(field.value.length,field.value.length);
  field.onkeydown=e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)&&!e.isComposing){e.preventDefault();field.form.requestSubmit()}};
}
async function changeTurn(i,rev,edits=current.messages[i].edits){
  const m=current.messages[i];
  if(!Number.isInteger(rev)||typeof edits?.[rev]!=='string')return;
  const oldTitle=(m.text||m.files[0]?.name||'').slice(0,65);
  current.messages[i]={...m,text:edits[rev],edits,rev};
  if(!i&&current.title===oldTitle)current.title=(edits[rev]||m.files[0]?.name||'').slice(0,65);
  current.at=Date.now();
  const before=$('#scroll').scrollTop;
  side();renderTurns();renderWorkspace();
  requestAnimationFrame(()=>{$('#scroll').scrollTop=before;$('.messageBody[data-pos="'+i+'"]').scrollIntoView({block:'nearest'})});
  if(temporary||await save())toast('Mensagem atualizada.');
}

