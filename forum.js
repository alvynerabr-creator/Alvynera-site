'use strict';
const discussionTypes={question:'CircleHelp',idea:'Lightbulb',issue:'MessageSquare',bug:'TriangleAlert',guide:'BookOpen'};
const forumButton=(a,label,ic='',v='',css='btn')=>actionBtn(a,label,ic,v,css);
const discussion={kind:'',mode:'all',q:'',offset:0,id:'',page:0};
let forumRun=0;
const veil=()=>session.visibility||{nickname:'',hide_profile:true,hide_topics:true,hide_replies:true,hide_rank:false,hide_badges:true};
const visibilityLabels={
 hide_profile:['Fechar meu perfil','Bloqueia a abertura do perfil, inclusive por links antigos.'],
 hide_topics:['Ocultar meu nome nos tópicos','Perguntas, sugestões, reclamações, erros e dicas.'],
 hide_replies:['Ocultar meu nome nas respostas','Suas respostas aparecem como Anônimo.'],
 hide_rank:['Sair do ranking de apoio','Oculta apelidos e valores individuais. O total da campanha continua igual.'],
 hide_badges:['Ocultar minhas insígnias','Sua coleção continua visível para você.']
};
const privateFields=['hide_profile','hide_rank','hide_badges'];
function privacyPage(){
 const v=veil(),adult=band()==='adult';
 const hidden=k=>v[k]||(!adult&&privateFields.includes(k));
 const all=visibilityKeys.every(hidden);
 return `<div class="privacyHero"><div>${icon(all?'ShieldCheck':'EyeOff')}<div><h2>Anonimato externo</h2><p>${t(all?'Proteção total ativa.':v.hide_topics||v.hide_replies?'Privacidade personalizada.':'Seu apelido aparece nas novas publicações permitidas.')}</p></div></div>
 <button type="button" data-do="maskNow" class="primary" aria-pressed="${all}">${t(all?'Desativar anonimato':'Ocultar tudo')}</button></div>
 <form class="surface content visibilityForm" id="privacyForm"><h3>Personalizar privacidade</h3>
 ${adult?`<label>Apelido da comunidade<input data-raw name="nickname" value="${esc(v.nickname)}" maxlength="24" placeholder="${t('Deixe vazio para gerar um apelido')}"></label>`:
 `<p>Você pode usar um apelido automático nos tópicos e respostas em que tiver permissão para publicar. Seu perfil, suas insígnias e o ranking ficam privados até a verificação de idade adulta.</p>${v.nickname?`<b data-raw>${esc(v.nickname)}</b>`:''}`}
 ${visibilityKeys.map(k=>`<label class="visibilityRow"><span><b>${t(visibilityLabels[k][0])}</b><small>${t(visibilityLabels[k][1])}</small></span><input type="checkbox" name="${k}" ${hidden(k)?'checked':''} ${!adult&&privateFields.includes(k)?'disabled':''}></label>`).join('')}
 <p role="status" id="publicPreview"></p>
 <p>O modo anônimo também vale para publicações antigas. Ao reativar a identificação, conteúdos que já eram públicos podem voltar a mostrar seu apelido. Publicações criadas anônimas continuam anônimas.</p>
 <p>A equipe pode moderar a conta. Textos, fotos e capturas já compartilhadas podem identificar você.</p>
 <button class="primary" type="submit">Salvar privacidade</button></form>`;
}
function bindVisibility(){
 const form=$('#privacyForm');if(!form?.elements)return;
 const collect=()=>Object.fromEntries(visibilityKeys.map(k=>[k,form.elements[k].checked]));
 function preview(){
   const v=collect(),name=(form.elements.nickname?form.elements.nickname.value.trim():veil().nickname)||t('Apelido automático');
   $('#publicPreview').textContent=[t('Tópicos')+' · '+(v.hide_topics?t('Anônimo'):name),t('Respostas')+' · '+(v.hide_replies?t('Anônimo'):name)].join('     /     ');
 }
 preview();form.oninput=preview;
 form.onsubmit=e=>{e.preventDefault();saveVisibility({...collect(),nickname:form.elements.nickname?.value.trim()||''},form.querySelector('[type=submit]'))};
}
function toggleAnonymity(b){
 const v=veil(),adult=band()==='adult';
 const all=visibilityKeys.every(k=>v[k]||(!adult&&privateFields.includes(k)));
 const nickname=adult?v.nickname:'';
 const next=Object.fromEntries(visibilityKeys.map(k=>[k,!all||(!adult&&privateFields.includes(k))]));
 const apply=()=>saveVisibility({...next,nickname},b);
 if(!all)return apply();
 confirmBox('Desativar anonimato?',adult?'O apelido, o perfil, as insígnias e os apoios públicos voltarão a aparecer. A descrição só aparece se você autorizou. Publicações criadas anônimas continuam anônimas.':'Usar um apelido automático nas publicações permitidas? Seu perfil continua fechado. Publicações criadas anônimas continuam anônimas.',apply);
}
let savingPrivacy=false;
async function saveVisibility(value,b){
 if(isGuest()||b.disabled||savingPrivacy)return;
 savingPrivacy=true;b.disabled=true;
 const account=session.vaultId;
 try{
  const result=await api('privacy',value);
  if(!session.signed||account!==session.vaultId)return;
  privacyRevision++;session.visibility=result.visibility;
  pulse.ranking=[];forumRun++;
  if(shopTab==='hub'&&hubTab==='visibility')shopView();
  toast('Privacidade atualizada.');
  // Keep the saved switches intact while editing again. Refresh only the ranking.
  api('pulse').then(r=>{pulse=r;pulseError=false}).catch(()=>{pulseError=true});
 }catch(e){toast(e.message,true)}finally{b.disabled=false;savingPrivacy=false}
}
function forumPage(){
 const tabs={all:'Recentes',open:'Em aberto',...(!isGuest()?{mine:'Meus posts'}:{}),...(staffCan('forum')?{review:'Moderação'}:{})};
 const tabButton=(mode,label)=>`<button class="forumTab" type="button" aria-pressed="${discussion.mode===mode}" data-do="forumMode" data-v="${mode}">${esc(t(label))}</button>`;
 const category=(kind,label)=>`<button class="forumChip ${kind}" type="button" aria-pressed="${discussion.kind===kind}" data-do="forumKind" data-v="${kind}">${kind?icon(discussionTypes[kind]):''} ${esc(t(label))}</button>`;
 return `<div class="forumHero"><div><h1>Fórum da Alvynera</h1><p>Tire dúvidas, proponha melhorias e conte o que deu errado.</p></div>
 ${!discussion.id?forumButton('newTopic','Criar tópico',isGuest()?'LockKeyhole':'Plus','','primary'):forumButton('topicList','Todos os tópicos','ChevronLeft')}</div>
 ${discussion.id?'':`<div class="forumCategories">${category('','Tudo')}${Object.entries(forumKinds).map(([k,l])=>category(k,l)).join('')}</div>
 <div class="forumFilters"><div>${Object.entries(tabs).map(([k,l])=>tabButton(k,l)).join('')}</div>
 <form id="findTopics">${icon('Search')}<input name="q" type="search" maxlength="70" placeholder="${t('Buscar no fórum')}" aria-label="${t('Buscar no fórum')}" value="${esc(discussion.q)}"><button aria-label="${t('Buscar')}">${icon('ArrowRight')}</button></form></div>`}
 <div class="forumGrid"><section id="topics" aria-live="polite"><p class="forumEmpty">Carregando tópicos…</p></section>
 <aside class="forumSide"><h3>Antes de publicar</h3>
 <p>Fale sobre o chat, a loja, os planos ou outros recursos da Alvynera.</p>
 <p>Para relatar um erro, descreva o que tentou e o que apareceu. Esconda nomes, e-mails, senhas e códigos nas imagens.</p>
 <p>Cobranças e dados de conta devem ser tratados em privado.</p>
 ${isGuest()?'<small>Acesso para contas verificadas de 13 anos ou mais.</small>':`<small>${t('Sua assinatura no fórum')} · ${esc(visibleAuthor(false))}</small>`}
 <details><summary>Como publicar uma imagem?</summary><p>No novo tópico, escolha uma foto ou captura e descreva a imagem. O tópico fica em análise até a aprovação.</p></details>
 <details><summary>Como ficar anônimo?</summary><p>Em Configurações, abra Privacidade e escolha Ocultar tudo ou personalize cada opção.</p></details>
 </aside></div>`;
}
function visibleAuthor(reply){
 const v=veil();
 return (reply?v.hide_replies:v.hide_topics)||!v.nickname?t('Anônimo'):v.nickname;
}
const pictureURL=id=>siteOrigin+'/api/forum-image?id='+encodeURIComponent(id);
function byline(p){
 const who=esc(p.author||t('Anônimo'));
 return `<div class="forumBy"><span>${p.handle?`<button class="link" data-do="publicProfile" data-v="${esc(p.handle)}" data-raw>${who}</button>`:`<span data-raw>${who}</span>`} ${p.official?`<b class="officialLabel">${icon('ShieldCheck')}${alvClasses[p.official][0]} · Alvynera</b>`:''} ${p.own?' · '+t('Você'):''}</span> · ${esc(dateString(p.at))} ${p.state==='review'?`<b>${t('Em análise')}</b>`:''} ${p.solved?`<b>${t('Resolvido')}</b>`:''}</div>`;
}
function forumEntry(p,detail=false){
 const button=(a,label,ic='',cls='link')=>forumButton(a,label,ic,p.id,cls);
 const reply=!!p.parent,review=discussion.mode==='review'&&staffCan('forum');
 const topicId=p.parent||p.id;
 return `<article class="forumEntry ${detail?'forumDetail':''}">
 <div class="topicMeta"><span class="forumTag ${p.category}">${icon(discussionTypes[p.category])} ${t(reply?'Resposta':forumKinds[p.category])}</span>${byline(p)}</div>
 ${reply?'':detail?`<h2 data-raw>${esc(p.headline)}</h2>`:`<button data-raw class="topicTitle" data-do="topicOpen" data-v="${topicId}">${esc(p.headline)}</button>`}
 ${p.stage?`<div class="staffLine"><b class="mint">${ideaStages[p.stage]}</b>${staffCan('forum')&&!p.own&&p.state==='live'?forumButton('ideaStage','Alterar etapa','',p.id+':'+p.stage):''}</div>`:''}
 <p data-raw class="forumBody ${!detail&&!review?'shortBody':''}">${esc(p.body)}</p>
 ${p.image?`<button class="topicPicture ${detail||review?'':'smallPicture'}" data-do="viewPicture" data-v="${p.id}"><img src="${pictureURL(p.id)}" loading="lazy" alt="${esc(p.alt)}" data-raw></button>`:''}
 <div class="forumTools">
 ${!detail?forumButton('topicOpen',reply?'Ver tópico':num(p.count)+' '+t(p.count===1?'resposta':'respostas'),'MessageSquare',topicId,'link'):''}
 ${!reply&&detail&&p.state==='live'?button('answerTopic','Responder','MessageSquare','btn'):''}
 ${!reply&&detail&&p.state==='live'&&(p.own||staffCan('forum'))?button('forumSolve',p.solved?'Reabrir':'Marcar como resolvido'):''}
 ${p.own?button('forumRemove','Excluir','Trash2'):!isGuest()&&p.state==='live'&&!review?button('forumFlag','Denunciar'):''}
 ${review&&!p.own?`<b>${p.flags?num(p.flags)+' '+t('denúncias'):t('Imagem')}</b>${button('forumApprove',p.state==='review'?'Aprovar':'Manter','Check','btn')}${button('forumHide','Ocultar','EyeOff','btn')}`:''}
 </div></article>`;
}
function forumReset(changes={}){
 forumRun++;Object.assign(discussion,{id:'',page:0,offset:0},changes);
 if(shopTab!=='forum')enterShop('forum');else{shopView();$('#market').scrollTop=0}
}
async function bindForum(){
 const node=$('#topics');if(!node)return;
 const run=++forumRun,detail=!!discussion.id,offset=detail?discussion.page:discussion.offset;
 const search=$('#findTopics');
 if(search)search.onsubmit=e=>{e.preventDefault();forumReset({q:search.elements.q.value.trim()})};
 try{
  const query=new URLSearchParams(detail?{id:discussion.id,offset}:{mode:discussion.mode,kind:discussion.kind,q:discussion.q,offset});
  const data=await api('forum?'+query);
  if(run!==forumRun||node!==$('#topics'))return;
  const entries=data.items.map(p=>forumEntry(p,detail)).join('');
  const noData=discussion.mode==='review'?'Nenhuma publicação aguardando análise.':discussion.q?'Nenhum resultado para essa busca.':discussion.mode==='mine'?'Você ainda não publicou aqui.':'Ainda não há tópicos nesta seção.';
  const paging=offset||data.more?`<div class="topicPages">${offset?forumButton('topicPage','Anterior','ChevronLeft','-1'):''} ${data.more?forumButton('topicPage','Próxima','ChevronRight','1'):''}</div>`:'';
  const empty=`<div class="forumEmpty">${icon(discussionTypes[discussion.kind]||'MessageSquare')}<h3>${t(noData)}</h3><p>${t(discussion.mode==='review'?'As imagens e denúncias aparecem aqui.':discussion.q?'Tente outro termo ou remova os filtros.':'Use Criar tópico para começar uma conversa sobre a Alvynera.')}</p></div>`;
  html(node,(detail?forumEntry(data.topic,true)+`<h3 class="replyHeading">${t('Respostas')} · ${data.topic.count}</h3>`:'')+(entries||(!detail?empty:'<p class="forumEmpty">Nenhuma resposta ainda.</p>'))+paging);
 }catch{
  if(node===$('#topics')&&run===forumRun)html(node,`<div class="forumEmpty"><p>Não foi possível abrir os tópicos.</p>${forumButton('retryForum','Tentar de novo')}</div>`);
 }
}
async function makePicture(file){
 if(!file?.size||file.size>8*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error(t('Escolha uma imagem JPG, PNG ou WebP de até 8 MB.'));
 const image=await createImageBitmap(file);
 try{
  const canvas=document.createElement('canvas'),ratio=Math.min(1,1600/Math.max(image.width,image.height));
  canvas.width=Math.max(1,Math.floor(image.width*ratio));canvas.height=Math.max(1,Math.floor(image.height*ratio));
  const context=canvas.getContext('2d',{alpha:false});
  context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);
  context.drawImage(image,0,0,canvas.width,canvas.height);
  for(const quality of [.86,.68,.48]){
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    if(blob&&blob.size<=forumPictureMax)return blob;
  }
  throw Error(t('A imagem ficou grande demais. Recorte e tente novamente.'));
 }finally{image.close()}
}
function composeForum(parent=''){
 if(isGuest()){enterShop('login');return}
 if(!session.profile?.publish||session.restriction){
  show('Publicação indisponível',`<div class="content"><p>Verifique sua conta e a permissão de publicação em Minha conta.</p>${openAccount()}</div>`);return;
 }
 const reply=!!parent;
 let picture=null,version=0,processing=false,invalid=false;
 form(reply?'Responder':'Criar tópico',`<small>${t('Publicar como')} · <b data-raw>${esc(visibleAuthor(reply))}</b></small>
 ${reply?'':`<label>Categoria<select name="kind">${Object.entries(forumKinds).map(([k,l])=>`<option value="${k}" ${discussion.kind===k?'selected':''}>${t(l)}</option>`).join('')}</select></label>
 <label>Título<input name="headline" maxlength="90" minlength="5" required></label>`}
 <label>${t(reply?'Resposta':'Descrição')}<textarea name="body" rows="5" maxlength="2500" minlength="3" required></textarea></label>
 ${reply?'':`<label>Imagem opcional<input type="file" id="topicFile" accept="image/png,image/jpeg,image/webp"></label>
 <div id="pictureBox" hidden><img alt="" id="forumPreview"><label>Descreva a imagem<input name="alt" minlength="3" maxlength="140"></label>${forumButton('dropPicture','Remover imagem','X','','link')}</div>
 <small>JPG, PNG ou WebP de até 8 MB. Tópicos com imagem passam por análise.</small>`}
 <small>Não inclua senhas, dados pessoais ou comprovantes.</small>`,reply?'Responder':'Publicar',async formData=>{
   if(invalid)return toast('Remova a imagem ou escolha outra.',true);
   if(processing)return toast('Aguarde o preparo da imagem.');
   const d=new FormData();
   d.set('action',reply?'reply':'post');
   if(reply)d.set('id',parent);
   for(const k of ['body','headline','kind','alt'])if(formData.has(k))d.set(k,formData.get(k));
   if(picture)d.set('picture',picture,'imagem.jpg');
   try{
    const result=await api('forum',d);
    modal.close();
    if(result.review){forumReset({mode:'mine',kind:'',q:''});toast('Tópico enviado para análise.')}
    else forumReset({id:parent||result.id,offset:discussion.offset,page:reply?discussion.page:0});
   }catch(e){toast(e.message,true)}
 });
 if(reply)return;
 const input=$('#topicFile'),box=$('#pictureBox'),preview=$('#forumPreview'),alt=box.querySelector('input');
 function reset(){
  version++;picture=null;processing=false;invalid=false;preview.hidden=false;input.value='';alt.required=false;alt.value='';box.hidden=true;
  if(preview.getAttribute('src'))URL.revokeObjectURL(preview.src);
  preview.removeAttribute('src');
 }
 modal.addEventListener('close',reset,{once:true});
 box.querySelector('button').onclick=reset;
 input.onchange=async()=>{
   const file=input.files[0];reset();if(!file)return;
   const run=version;processing=true;
   try{
     const blob=await makePicture(file);if(version!==run)return;
     picture=blob;preview.src=URL.createObjectURL(blob);alt.required=true;box.hidden=false;
   }catch(e){if(version===run){invalid=true;preview.hidden=true;box.hidden=false;toast(e.message,true)}}finally{if(version===run)processing=false}
 };
}
async function changeTopic(action,id){
 try{
  await api('forum',{action,id});modal.close();
  if(action==='flag')toast('Denúncia enviada para análise.');
  if(discussion.id===id&&['hide','remove'].includes(action))forumReset();
  else if(shopTab==='forum')shopView();
 }catch(e){toast(e.message,true)}
}
async function profileCard(key){
 try{
  const p=await api('forum-profile?id='+encodeURIComponent(key));
  const list=badgeList.filter(b=>p.badges.includes(b.id));
  show('Perfil público',`<div class="content"><h2 data-raw>${esc(p.name)}</h2>${p.bio?`<p class="userBio" data-raw>${esc(p.bio)}</p>`:''}${list.map(b=>`<div class="profileMedal">${badgeArt(b)} ${esc(t(b.name))}</div>`).join('')}</div>`);
 }catch{toast('Perfil indisponível.',true)}
}
function forumAction(a,v,b){
 switch(a){
  case 'forum':forumReset({kind:'',mode:'all',q:''});break;
  case 'forumMode':forumReset({mode:v});break;
  case 'forumKind':forumReset({kind:v});break;
  case 'topicOpen':forumReset({id:v,offset:discussion.offset});break;
  case 'topicList':forumReset({offset:discussion.offset});break;
  case 'topicPage':if(discussion.id)discussion.page=Math.max(0,discussion.page+Number(v)*20);else discussion.offset=Math.max(0,discussion.offset+Number(v)*12);shopView();$('#market').scrollTop=0;break;
  case 'retryForum':bindForum();break;
  case 'newTopic':composeForum();break;
  case 'answerTopic':composeForum(v);break;
  case 'viewPicture':show('Imagem',`<img class="forumLightbox" alt="${t('Imagem')}" src="${pictureURL(v)}">`,true);break;
  case 'publicProfile':profileCard(v);break;
  case 'maskNow':toggleAnonymity(b);break;
  case 'ideaStage':{
   const [id,current]=v.split(':');
   form('Etapa da sugestão',`<label>Andamento<select name="stage">${Object.entries(ideaStages).map(([k,l])=>`<option value="${k}" ${k===current?'selected':''}>${l}</option>`).join('')}</select></label>`,'Atualizar',async d=>{
    try{await api('forum',{action:'stage',stage:d.get('stage'),id});modal.close();shopView()}catch(e){toast(e.message,true)}
   });break;
  }
  case 'forumSolve':changeTopic('solve',v);break;
  case 'forumRemove':confirmBox('Excluir publicação?','Ao excluir um tópico, todas as respostas também serão removidas.',()=>changeTopic('remove',v));break;
  case 'forumFlag':confirmBox('Denunciar publicação?','A equipe vai analisar este conteúdo.',()=>changeTopic('flag',v));break;
  case 'forumHide':confirmBox('Ocultar publicação?','A publicação sairá da lista pública.',()=>changeTopic('hide',v));break;
  case 'forumApprove':changeTopic('approve',v);break;
  default:return false;
 }
 return true;
}
