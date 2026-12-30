'use strict';
const planLabels={draft:'Rascunho',pending:'Em análise',approved:'Aguardando pagamento',declined:'Revisar proposta',cancelled:'Arquivada',funded:'Financiada'};
const newPlanDraft=()=>({id:'',revision:0,brand:'',title:'',kind:'ad',budget:'10.000,00',slots:5000,days:14,minutes:5,rate:100});
const freshDesk=owner=>({owner,draft:newPlanDraft(),tab:'plan',data:null,loading:0,busy:false,notice:'',error:'',offline:false});
let currentDesk=null;
function deskState(){
 if(!currentDesk||currentDesk.owner!==session.vaultId)currentDesk=freshDesk(session.vaultId);
 return currentDesk;
}
const deskButton=(action,label,id='',cls='btn')=>`<button type="button" class="${cls}" data-cp="${action}" data-key="${esc(id)}">${esc(t(label))}</button>`;
function deskTerms(v){
 if(!v)return '';
 if(v.business)return `<p class="cpIntro"><span class="cpBadge">${t('Business ativo')}</span> ${t('Válido até')} ${esc(new Date(v.until).toLocaleDateString(state.lang,{timeZone:'America/Sao_Paulo'}))} · ${t('A verba de cada campanha é cobrada separadamente.')}</p>`;
 return `<div class="cpBusiness"><b>${t('Missões e pesquisas exigem Business')}</b>
 <p>${t('A assinatura é de quem contrata. Participar por convite é gratuito.')}</p>
 ${v.offers?.length?`<p>${t('Válido por 30 dias. Sem renovação automática.')} ${t('A verba de cada campanha é cobrada separadamente.')}</p>
 <div class="cpActions">${v.offers.map(p=>deskButton('subscribe',p.name+' · '+reais(p.cents),p.sku)).join('')}</div>`:''}</div>`;
}
function planPreview(d,places,error){
 const total=campaignInput(d.budget),slots=+d.slots;
 const task=d.kind!=='ad',valid=Number.isInteger(slots)&&slots>0&&slots<=1000000;
 const invalid=error||(!Number.isSafeInteger(total)||total<=0||total>100000000?'Confira a verba e o número de vagas.':
  task&&places===0?'Aumente a verba para cobrir pelo menos uma vaga.':
  task&&places===null?'Calculando vagas…':'');
 const excess=task&&valid&&places>0&&slots>places;
 return `<div class="cpReward"><span>${t(task?'Vagas recomendadas':'Vagas planejadas')}</span>
 ${invalid?`<b>${esc(t(invalid))}</b>`:`<strong>${task?num(places):valid?num(slots):'—'}</strong>`}
 ${task&&places>0&&!invalid?deskButton('apply','Usar recomendação','','btn'):''}</div>
 ${excess?`<p class="cpError">${t('Reduza as vagas ou aumente a verba para manter a recompensa mínima.')}</p>`:''}
 <div class="cpDetails">
 <div class="cpLine"><span>${t('Verba total')}</span><b>${Number.isSafeInteger(total)?reais(total):'—'}</b></div>
 <div class="cpLine"><span>${t('Idade mínima')}</span><b>${task?'18+':'16+'}</b></div>
 <p>${t(task?'O cálculo considera a verba e o tempo por pessoa. A seleção depende do público elegível e não garante respostas.':'A quantidade de convites depende do público elegível.')}</p>
 </div>`;
}
function planEditor(d,desk){
 const input=(key,label,hint,options)=>`<label>${t(label)}<input name="${key}" value="${esc(d[key])}" placeholder="${esc(t(hint))}" ${options}></label>`;
 if(!desk.data.business&&d.kind!=='ad')desk.draft=d=newPlanDraft();
 const kinds=[['ad','Anúncio'],['mission','Missão'],['survey','Pesquisa']];
 return `<div class="cpLayout"><div class="cpEditor">
 <form id="cpForm" autocomplete="off">
 <fieldset><legend>${t('Tipo de campanha')}</legend><div class="cpKinds">
 ${kinds.map(([key,name])=>`<label><input type="radio" name="kind" value="${key}" ${key!=='ad'&&!desk.data.business?'disabled':''} ${key===d.kind?'checked':''}><span>${t(name)}</span></label>`).join('')}
 </div></fieldset>
 <div class="cpFields">
 ${input('brand','Marca','Nome da empresa','maxlength="42" minlength="2" required')}
 ${input('title','Nome da campanha','Título para os participantes','maxlength="80" minlength="3" required')}
 ${input('budget','Verba total (R$)','10.000,00','inputmode="decimal" maxlength="15" required')}
 ${input('slots','Vagas','5000','type="number" inputmode="numeric" min="1" max="1000000" step="1" required')}
 ${input('days','Duração em dias','14','type="number" inputmode="numeric" min="1" max="90" step="1" required')}
 ${input('minutes','Minutos por pessoa','5','type="number" inputmode="numeric" min="1" max="120" step="1" required')}</div>
 <div id="cpMini" class="cpLine" aria-live="polite"></div>
 <p>${t('Use apenas nomes públicos, sem contatos, documentos ou links.')}</p>
 <div class="cpActions"><button class="primary" type="submit">${t(d.id?'Salvar alterações':'Salvar rascunho')}</button>
 ${deskButton('clear','Novo rascunho','','link')}</div>
 </form>
 <p class="cpHelp">${t('Salvar não cobra nem publica. Para enviar à análise, use a conta de um adulto com e-mail, telefone e autenticação em duas etapas confirmados no navegador principal.')}</p>
 </div>
 <section class="cpEstimate"><h2>${t('Alcance estimado')}</h2><div id="cpValues" aria-live="polite"></div>
 <label class="cpRate"><span class="cpLine">${t('Conclusões previstas')}<output id="cpRateLabel">${d.rate}%</output></span>
 <input type="range" name="rate" min="0" max="100" step="1" value="${d.rate}"></label>
 <p id="cpCount"></p></section></div>`;
}
function planRow(p,review,v){
 const btn=(a,l,cls)=>deskButton(a,l,p.id,cls);
 const allowed=p.kind==='ad'||v.business,valid=p.kind==='ad'||p.minutes>0;
 const actions=review?(valid?btn('approve','Aprovar proposta','primary'):'')+btn('decline','Solicitar revisão'):
   (allowed&&['declined','draft'].includes(p.status)?btn('edit','Editar'):'')+
   (allowed&&valid&&p.status==='draft'&&v.canSubmit?btn('submit','Enviar para análise','primary'):'')+
   (allowed&&valid&&p.status==='approved'&&v.checkout?btn('pay',p.checkoutOpen?'Retomar pagamento':'Pagar campanha','primary'):'')+
   (!p.checkoutOpen&&['draft','pending','approved','declined'].includes(p.status)?btn('cancel','Arquivar','link'):'');
 return `<article class="cpRow"><div class="cpLine"><b data-raw>${esc(p.brand)}</b><span class="cpBadge">${t(planLabels[p.status])}</span></div>
 <h3 data-raw>${esc(p.title)}</h3>
 ${p.checkoutOpen?'<p>'+t('Confira o pedido em Financeiro antes de arquivar a campanha.')+'</p>':''}<p>${t(rewardLabels[p.kind])} · ${num(p.days)} ${t('dias')} · ${reais(p.cents)} · ${num(p.slots)} ${t('vagas')}${p.minutes?' · '+num(p.minutes)+' min':''}</p>
 ${!valid&&p.status!=='funded'?'<p>'+t('Revise o tempo por pessoa, a verba e as vagas da proposta.')+'</p>':''}
 ${p.status==='funded'?`<p>${t('Convites')} · ${num(p.invited)} &nbsp; ${t('Resgates')} · ${num(p.paid)}</p>`:''}
 ${p.status==='draft'&&!v.canSubmit&&!review?'<p>'+t('O envio exige 18 anos, contatos confirmados e autenticação em duas etapas no navegador principal.')+'</p>':''}
 <div class="cpActions">${actions}</div></article>`;
}
function campaignsPage(){
 const s=deskState(),v=s.data,owner=!!session.founder;
 if(!owner&&s.tab==='review')s.tab='plan';
 if(!s.offline&&v?.review&&!(session.access?.staffUntil>Date.now()+serverOffset)){v.review=false;v.queue=[]}
 const nav=(key,name,count)=>`<button type="button" data-cp="tab" data-key="${key}" aria-pressed="${s.tab===key}">${t(name)}${count?' <b>'+num(count)+'</b>':''}</button>`;
 const review=s.tab==='review',rows=(review?v?.queue:v?.mine)||[];
 return `<section class="cpDesk" id="cpDesk" aria-busy="${s.busy}">
 <div class="marketTitle"><h1>Campanhas</h1>${deskButton('reload','Atualizar')}</div>
 <div class="cpTabs">${nav('plan','Planejar')}${nav('mine','Minhas propostas',v?.mine.filter(x=>x.status!=='cancelled').length)}${owner?nav('review','Análise',v?.queue.length):''}</div>
 ${s.offline?'<p>'+t('Demonstração offline. Os dados são fictícios e somem ao fechar a página.')+'</p>':''}
 ${!review?deskTerms(v):''}
 ${!review&&v&&!v.checkout?'<p class="cpIntro">'+t('A cobrança de campanhas está indisponível. Salvar ou enviar para análise é gratuito.')+'</p>':''}
 <div id="cpNote" role="status" class="${s.error?'cpError':''}">${esc(t(s.error||s.notice))}</div>
 ${!v?(s.error?'':'<p>'+t('Carregando propostas…')+'</p>'):
  s.tab==='plan'?planEditor(s.draft,s):
  review&&!v.review?'<p>'+t('Confirme o acesso no Portal da equipe e atualize esta página.')+'</p>':
  `<div class="cpListIntro">${review?t('A aprovação não libera verba. As propostas são exibidas por ordem de envio.'):deskButton('new','Nova proposta','','primary')}</div>
  <div class="cpList">${rows.length?rows.map(p=>planRow(p,review,v)).join(''):'<p>'+t(review?'Nenhuma proposta aguardando análise.':'Nenhuma proposta salva.')+'</p>'}</div>`}
 </section>`;
}
function bindCampaignDesk(){
 const el=$('#cpDesk');if(!el||!el.addEventListener)return;
 const s=deskState(),d=s.draft;
 const live=()=>s===currentDesk&&session.signed&&s.owner===session.vaultId&&shopTab==='campaigns';
 const repaint=()=>{if(live())shopView()};
 const report=(text,error=false)=>{
  s.error=error?text:'';s.notice=error?'':text;
  const node=$('#cpNote');if(live()&&node){node.textContent=t(text);node.className=error?'cpError':''}
 };
 const reload=async()=>{
   const attempt=s.loading=Symbol();if(s.error)report('');
   try{const data=await api('campaigns');if(live()&&attempt===s.loading){s.data=data;repaint()}}
   catch(e){if(live()&&attempt===s.loading)report(e.message,true)}
   finally{if(attempt===s.loading)s.loading=0}
 };
 const save=async(data)=>{
  if(!live()||s.busy)return;
  s.busy=true;el.setAttribute('aria-busy','true');el.querySelectorAll('input,button').forEach(b=>b.disabled=true);
  try{
    await api('campaigns',data);if(!live())return;
    if(data.action==='save'){s.draft=newPlanDraft();s.tab='mine'}
    if(s.draft.id&&data.id===s.draft.id)s.draft=newPlanDraft();
    report(({save:'Rascunho salvo.',submit:'Proposta enviada para análise.',cancel:'Proposta arquivada.',approve:'Proposta aprovada. Pagamento pendente.',decline:'Revisão solicitada.'})[data.action]);
    s.data=null;await reload();
  }catch(e){if(live())report(e.message,true)}
  finally{s.busy=false;if(live())repaint()}
 };
 let places=null,quoteKey='',timer,error='';
 const update=()=>{
   const task=d.kind!=='ad',cents=campaignInput(d.budget),minutes=+d.minutes;
   const field=el.querySelector('input[name="minutes"]');
   field.closest('label').hidden=!task;field.disabled=!task;
   const key=[d.kind,cents,minutes].join('/');
   if(key!==quoteKey){
    quoteKey=key;clearTimeout(timer);places=null;error='';
    if(task){
      if(!Number.isSafeInteger(cents)||cents<5||cents>100000000||!Number.isInteger(minutes)||minutes<1||minutes>120){
        error='Revise o tempo por pessoa, a verba e as vagas da proposta.';
      }else timer=setTimeout(async()=>{
        if(!live()||!el.isConnected||key!==quoteKey)return;
        try{
          const value=await api('campaigns',{action:'estimate',kind:d.kind,cents,minutes});
          if(!live()||!el.isConnected||key!==quoteKey)return;
          if(!Number.isSafeInteger(value.places)||value.places<0)throw Error(t('Atualize para tentar de novo.'));
          places=value.places;
        }catch(e){
          if(!live()||!el.isConnected||key!==quoteKey)return;
          error=e.message;
        }
        update();
      },430);
    }
   }
   const slots=+d.slots;
   const valid=Number.isSafeInteger(cents)&&cents>=5&&cents<=100000000&&Number.isInteger(slots)&&slots>=1&&slots<=1000000&&(!task||places>=slots);
   el.querySelector('#cpValues').innerHTML=planPreview(d,places,error);
   el.querySelector('#cpMini').innerHTML=task?(error?esc(t(error)):places>0?`<span>${t('Vagas recomendadas')} · <b>${num(places)}</b></span>${deskButton('apply','Usar recomendação')}`:t(places===0?'Aumente a verba para cobrir pelo menos uma vaga.':'Calculando vagas…')):'';
   el.querySelector('#cpRateLabel').textContent=d.rate+'%';
   el.querySelector('#cpCount').textContent=valid?num(Math.floor(slots*d.rate/100))+' / '+num(slots)+' '+t('vagas'):'';
   el.querySelector('button[type="submit"]').disabled=!valid;
 };
 if(s.tab==='plan'&&s.data&&$('#cpForm')){
  update();
  el.addEventListener('input',e=>{
    if(Object.hasOwn(d,e.target.name)&&!['revision','id'].includes(e.target.name)){
      d[e.target.name]=e.target.value;
      if(!['title','brand','days'].includes(e.target.name))update();
    }
  });
  $('#cpForm').addEventListener('submit',e=>{
   e.preventDefault();if(s.busy||el.querySelector('button[type="submit"]').disabled)return;
   const cents=campaignInput(d.budget),slots=+d.slots;
   save({action:'save',id:d.id,revision:d.revision,brand:d.brand.trim(),title:d.title.trim(),kind:d.kind,cents,slots,days:+d.days,minutes:d.kind==='ad'?0:+d.minutes});
  });
 }
 const pay=p=>{
  if(!p||s.offline||!s.data?.checkout)return;
  const text=p.sku?p.name+' · '+t('Válido por 30 dias. Sem renovação automática.'):p.title+' · '+num(p.slots)+' '+t('vagas');
  confirmBox('Continuar para o pagamento?',text+' · '+reais(p.cents),async()=>{
    if(!live()||s.busy||!el.isConnected)return;
    s.busy=true;el.setAttribute('aria-busy','true');
    try{
      const result=await api('order',{sku:p.sku||'campaign:'+p.id,cost:p.cents});
      if(!result.url?.startsWith('https://checkout.stripe.com/'))throw Error(t('Checkout indisponível.'));
      if(live())location.assign(result.url);
    }catch(e){if(live())report(e.message,true)}
    finally{s.busy=false;el.setAttribute('aria-busy','false')}
  });
 };
 el.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-cp]');if(!btn||s.busy||!live())return;
  const {cp:a,key}=btn.dataset;
  report('');
  if(a==='apply'&&places>0){d.slots=places;el.querySelector('[name=slots]').value=places;update();return}
  if(a==='subscribe'){pay(s.data?.offers.find(q=>q.sku===key));return}
  if(a==='reload'){reload();return}
  if(a==='tab'){s.tab=key;if(key==='review')s.data=null;repaint();return}
  if(a==='clear'||a==='new'){s.tab='plan';s.draft=newPlanDraft();repaint();return}
  const p=(s.tab==='review'?s.data?.queue:s.data?.mine)?.find(r=>r.id===key);
  if(!p)return;
  if(a==='pay'){pay(p);return}
  if(a==='edit'){
   s.draft={id:p.id,revision:p.revision,brand:p.brand,title:p.title,kind:p.kind,slots:p.slots,budget:(p.cents/100).toFixed(2).replace('.',','),days:p.days,minutes:p.minutes||5,rate:100};
   s.tab='plan';repaint();return
  }
  if(!['submit','cancel','approve','decline'].includes(a))return;
  const question={submit:'Enviar esta proposta para análise?',cancel:'Arquivar esta proposta?',approve:'Aprovar a proposta sem liberar pagamento?',decline:'Devolver a proposta para revisão?'}[a];
  confirmBox(question,p.brand+' · '+p.title+' · '+reais(p.cents),()=>save({action:a,id:p.id,revision:p.revision}));
 });
 if(!s.data&&!s.error&&!s.busy&&!s.loading)reload();
}
function walletEnrollment(s,tab){
 const tasks=tab!=='ad';
 if(!s.primary&&!s.enrolled)return '<p>'+t('Use o navegador principal para gerenciar convites.')+'</p>';
 const active=s.enrolled&&(!tasks||s.tasks);
 return `<details class="cpInvites"><summary>${t('Preferências de convites')}</summary>
 <p>${t('A participação é opcional. Os convites valem para um navegador por conta. Uma vaga depende da seleção da campanha.')}</p>
 ${active?`<p>${t('Inscrição válida até')} ${esc(new Date(s.enrolled).toLocaleDateString(state.lang,{timeZone:'America/Sao_Paulo'}))}</p>`:''}
 ${!active&&s.primary?(tasks&&!s.verifiedTasks?'<p>'+t('A confirmação de identidade e cartão ainda está indisponível.')+'</p>':
 actionBtn('campaignOptIn',tasks?'Incluir missões e pesquisas por 30 dias':'Receber convites de anúncios por 30 dias','',tasks?'tasks':'ad','btn')):''}
 ${s.enrolled?actionBtn('campaignOptOut','Parar todos os novos convites','','','btn'):''}</details>`;
}
function pendingInvites(s,tab){
 const items=(s.invitations||[]).filter(x=>x.kind===tab),pending=(s.waiting||[]).filter(x=>x.kind===tab);
 return items.map(p=>`<article class="cpInvites"><small data-raw>${esc(p.brand)}</small><b data-raw>${esc(p.title)}</b>
 ${p.minutes?`<p>${t('Tempo estimado')} · ${num(p.minutes)} min</p>`:''}
 <div class="cpLine">${t('Recompensa por conclusão')}${coinTag(p.amount)}</div>
 <p>${t('Até')} ${esc(new Date(p.ends).toLocaleString(state.lang,{timeZone:'America/Sao_Paulo'}))} · ${t('Horário de Brasília')}</p>
 <p>${t('Aceitar não gera crédito. A atividade precisa ser confirmada pelo patrocinador. Recusar não altera a cota.')}</p>
 <div class="cpActions">${actionBtn('campaignAccept','Aceitar convite','',p.id,'primary')}${actionBtn('campaignSkip','Recusar','',p.id)}</div></article>`).join('')+
 pending.map(p=>`<div class="cpInvites"><b data-raw>${esc(p.title)}</b><p>${t('Aguardando a confirmação da atividade pelo patrocinador.')}</p></div>`).join('');
}
async function replyCampaign(a,v){
 if(shopBusy||!session.signed)return;
 const owner=session.vaultId;
 const action={campaignOptIn:'optIn',campaignOptOut:'optOut',campaignAccept:'accept',campaignSkip:'skip'}[a];
 if(!action)return;
 if(action==='skip'&&!window.confirm(t('Recusar este convite?')))return;
 shopBusy=true;
 try{
  await api('campaigns',action==='optIn'?{action,tasks:v==='tasks'}:action==='optOut'?{action}:{action,id:v});
  if(session.signed&&session.vaultId===owner)toast(t('Preferências e convites atualizados.'));
 }catch(e){if(session.vaultId===owner)toast(e.message,true)}
 finally{shopBusy=false;if(session.signed&&session.vaultId===owner)await refreshStore()}
}

// Campaign copy
Object.assign(translations,{
 "Planejar campanha": [
  "Plan a campaign",
  "Planificar campaña"
 ],
 "Analisar campanhas": [
  "Review campaigns",
  "Revisar campañas"
 ],
 "Rascunho": [
  "Draft",
  "Borrador"
 ],
 "Em análise": [
  "Under review",
  "En revisión"
 ],
 "Aguardando pagamento": [
  "Awaiting payment",
  "Pago pendiente"
 ],
 "Revisar proposta": [
  "Needs revision",
  "Revisar propuesta"
 ],
 "Arquivada": [
  "Archived",
  "Archivada"
 ],
 "Financiada": [
  "Funded",
  "Financiada"
 ],
 "Anúncio": [
  "Ad",
  "Anuncio"
 ],
 "Missão": [
  "Mission",
  "Misión"
 ],
 "Pesquisa": [
  "Survey",
  "Encuesta"
 ],
 "Tipo de campanha": [
  "Campaign type",
  "Tipo de campaña"
 ],
 "Marca": [
  "Brand",
  "Marca"
 ],
 "Nome da empresa": [
  "Company name",
  "Nombre de la empresa"
 ],
 "Nome da campanha": [
  "Campaign name",
  "Nombre de la campaña"
 ],
 "Título para os participantes": [
  "Title for participants",
  "Título para los participantes"
 ],
 "Verba total (R$)": [
  "Total budget (R$)",
  "Presupuesto total (R$)"
 ],
 "Vagas": [
  "Slots",
  "Plazas"
 ],
 "vagas": [
  "slots",
  "plazas"
 ],
 "Duração em dias": [
  "Duration in days",
  "Duración en días"
 ],
 "Idade mínima": [
  "Minimum age",
  "Edad mínima"
 ],
 "Use apenas nomes públicos, sem contatos, documentos ou links.": [
  "Only use public names. Omit contact details, documents and links.",
  "Usa solo nombres públicos, sin contactos, documentos ni enlaces."
 ],
 "Salvar rascunho": [
  "Save draft",
  "Guardar borrador"
 ],
 "Novo rascunho": [
  "New draft",
  "Nuevo borrador"
 ],
 "Salvar não cobra nem publica. Para enviar à análise, use a conta de um adulto com e-mail, telefone e autenticação em duas etapas confirmados no navegador principal.": [
  "Saving is free and private. Submission requires an adult account with verified email, phone and two-factor authentication on the primary browser.",
  "Guardar es gratis y privado. El envío requiere una cuenta adulta con correo, teléfono y autenticación en dos pasos en el navegador principal."
 ],
 "Simulação": [
  "Simulation",
  "Simulación"
 ],
 "Conclusões previstas": [
  "Expected completion rate",
  "Porcentaje de finalización"
 ],
 "Aprovar proposta": [
  "Approve proposal",
  "Aprobar propuesta"
 ],
 "Solicitar revisão": [
  "Request changes",
  "Solicitar revisión"
 ],
 "Enviar para análise": [
  "Submit for review",
  "Enviar a revisión"
 ],
 "Arquivar": [
  "Archive",
  "Archivar"
 ],
 "Convites": [
  "Invitations",
  "Invitaciones"
 ],
 "Resgates": [
  "Claims",
  "Canjes"
 ],
 "O envio exige 18 anos, contatos confirmados e autenticação em duas etapas no navegador principal.": [
  "Submission requires age 18+, verified contacts and two-factor authentication on the primary browser.",
  "Para enviar se requieren 18 años, contactos verificados y autenticación en dos pasos en el navegador principal."
 ],
 "Planejar": [
  "Plan",
  "Planificar"
 ],
 "Minhas propostas": [
  "My proposals",
  "Mis propuestas"
 ],
 "Análise": [
  "Review",
  "Revisión"
 ],
 "Carregando propostas…": [
  "Loading proposals…",
  "Cargando propuestas…"
 ],
 "Confirme o acesso no Portal da equipe e atualize esta página.": [
  "Verify access in the team portal and refresh this page.",
  "Confirma el acceso en el portal del equipo y actualiza la página."
 ],
 "A aprovação não libera verba. As propostas são exibidas por ordem de envio.": [
  "Approval does not release funds. Proposals are shown in submission order.",
  "La aprobación no libera fondos. Las propuestas aparecen en orden de envío."
 ],
 "Nova proposta": [
  "New proposal",
  "Nueva propuesta"
 ],
 "Nenhuma proposta aguardando análise.": [
  "No pending reviews.",
  "No hay propuestas pendientes."
 ],
 "Nenhuma proposta salva.": [
  "No saved proposals.",
  "No hay propuestas guardadas."
 ],
 "Rascunho salvo.": [
  "Draft saved.",
  "Borrador guardado."
 ],
 "Proposta enviada para análise.": [
  "Proposal submitted for review.",
  "Propuesta enviada a revisión."
 ],
 "Proposta arquivada.": [
  "Proposal archived.",
  "Propuesta archivada."
 ],
 "Proposta aprovada. Pagamento pendente.": [
  "Proposal approved. Awaiting payment.",
  "Propuesta aprobada. Pago pendiente."
 ],
 "Revisão solicitada.": [
  "Changes requested.",
  "Revisión solicitada."
 ],
 "Confira a verba e o número de vagas.": [
  "Check budget and slot count.",
  "Comprueba el presupuesto y las plazas."
 ],
 "Enviar esta proposta para análise?": [
  "Submit for review?",
  "¿Enviar la propuesta a revisión?"
 ],
 "Arquivar esta proposta?": [
  "Archive this proposal?",
  "¿Archivar esta propuesta?"
 ],
 "Aprovar a proposta sem liberar pagamento?": [
  "Approve without releasing funds?",
  "¿Aprobar sin liberar fondos?"
 ],
 "Devolver a proposta para revisão?": [
  "Return for changes?",
  "¿Devolver para revisión?"
 ],
 "Use o navegador principal para gerenciar convites.": [
  "Manage invitations on your primary browser.",
  "Gestiona invitaciones en el navegador principal."
 ],
 "Preferências de convites": [
  "Invitation preferences",
  "Preferencias de invitaciones"
 ],
 "A participação é opcional. Os convites valem para um navegador por conta. Uma vaga depende da seleção da campanha.": [
  "Joining is optional. One browser per account. Selection depends on available slots.",
  "Participar es opcional. Un navegador por cuenta. Las plazas dependen de la selección de la campaña."
 ],
 "Inscrição válida até": [
  "Enrolled until",
  "Inscripción válida hasta"
 ],
 "A confirmação de identidade e cartão ainda está indisponível.": [
  "Identity and card verification is unavailable.",
  "La verificación de identidad y tarjeta aún no está disponible."
 ],
 "Incluir missões e pesquisas por 30 dias": [
  "Include missions and surveys for 30 days",
  "Incluir misiones y encuestas por 30 días"
 ],
 "Receber convites de anúncios por 30 dias": [
  "Get ad invitations for 30 days",
  "Recibir invitaciones a anuncios por 30 días"
 ],
 "Parar todos os novos convites": [
  "Stop all new invitations",
  "Detener nuevas invitaciones"
 ],
 "Recompensa por conclusão": [
  "Completion reward",
  "Recompensa por completar"
 ],
 "Horário de Brasília": [
  "Brasília time",
  "Hora de Brasilia"
 ],
 "Aceitar não gera crédito. A atividade precisa ser confirmada pelo patrocinador. Recusar não altera a cota.": [
  "The sponsor must confirm completion before credit is available. Declining leaves your quota unchanged.",
  "El patrocinador debe confirmar la actividad antes del abono. Rechazar no cambia tu cuota."
 ],
 "Aceitar convite": [
  "Accept invitation",
  "Aceptar invitación"
 ],
 "Recusar": [
  "Decline",
  "Rechazar"
 ],
 "Aguardando a confirmação da atividade pelo patrocinador.": [
  "Waiting for sponsor confirmation.",
  "En espera de confirmación del patrocinador."
 ],
 "Recusar este convite?": [
  "Decline invitation?",
  "¿Rechazar esta invitación?"
 ],
 "Preferências e convites atualizados.": [
  "Preferences and invitations updated.",
  "Preferencias e invitaciones actualizadas."
 ]
});

Object.assign(translations,{
 "Use suas moedas apenas na Alvynera. Não é possível sacar ou trocar por dinheiro.": [
  "Use your coins only on Alvynera. You cannot withdraw them or exchange them for money.",
  "Usa tus monedas solo en Alvynera. No puedes retirarlas ni cambiarlas por dinero."
 ],
 "Como funcionam as recompensas?": [
  "How do rewards work?",
  "¿Cómo funcionan las recompensas?"
 ],
 "Veja a recompensa no convite. As moedas ficam disponíveis após a conclusão confirmada.": [
  "Check the reward in the invitation. Coins become available once completion is confirmed.",
  "Consulta la recompensa en la invitación. Las monedas estarán disponibles al confirmar la actividad."
 ],
 "Vagas recomendadas": [
  "Recommended places",
  "Plazas recomendadas"
 ],
 "Vagas planejadas": [
  "Planned places",
  "Plazas previstas"
 ],
 "Tempo estimado": [
  "Estimated time",
  "Tiempo estimado"
 ],
 "Verba total": [
  "Total budget",
  "Presupuesto total"
 ],
 "Alcance estimado": [
  "Estimated reach",
  "Alcance estimado"
 ],
 "Usar recomendação": [
  "Use recommendation",
  "Usar recomendación"
 ],
 "Revise o tempo por pessoa, a verba e as vagas da proposta.": [
  "Check the time per person, budget and number of places.",
  "Revisa el tiempo por persona, el presupuesto y las plazas."
 ],
 "Reduza as vagas ou aumente a verba para manter a recompensa mínima.": [
  "Reduce places or increase the budget to meet the minimum reward.",
  "Reduce las plazas o aumenta el presupuesto para mantener la recompensa mínima."
 ],
 "Calculando vagas…": [
  "Calculating places…",
  "Calculando plazas…"
 ],
 "Minutos por pessoa": [
  "Minutes per person",
  "Minutos por persona"
 ],
 "Aumente a verba para cobrir pelo menos uma vaga.": [
  "Increase the budget to cover at least one place.",
  "Aumenta el presupuesto para cubrir al menos una plaza."
 ],
 "O cálculo considera a verba e o tempo por pessoa. A seleção depende do público elegível e não garante respostas.": [
  "The estimate uses your budget and time per person. Selection depends on the eligible audience. Responses are not guaranteed.",
  "El cálculo considera el presupuesto y el tiempo por persona. La selección depende del público elegible y no garantiza respuestas."
 ],
 "A quantidade de convites depende do público elegível.": [
  "Invitations depend on the eligible audience.",
  "Las invitaciones dependen del público elegible."
 ],
 "Business ativo": [
  "Business active",
  "Business activo"
 ],
 "Válido até": [
  "Valid until",
  "Válido hasta"
 ],
 "A verba de cada campanha é cobrada separadamente.": [
  "Each campaign budget is billed separately.",
  "El presupuesto de cada campaña se cobra por separado."
 ],
 "Missões e pesquisas exigem Business": [
  "Missions and surveys require Business",
  "Las misiones y encuestas requieren Business"
 ],
 "Missões e pesquisas exigem uma assinatura Business ativa.": [
  "Missions and surveys require an active Business subscription.",
  "Las misiones y encuestas requieren una suscripción Business activa."
 ],
 "A assinatura é de quem contrata. Participar por convite é gratuito.": [
  "The sponsor needs a subscription. Invited participants join for free.",
  "Quien contrata necesita una suscripción. Participar por invitación es gratis."
 ],
 "A cobrança de campanhas está indisponível. Salvar ou enviar para análise é gratuito.": [
  "Campaign billing is unavailable. Saving and submitting for review are free.",
  "El cobro de campañas no está disponible. Guardar y enviar a revisión es gratis."
 ],
 "Pagar campanha": [
  "Pay for campaign",
  "Pagar campaña"
 ],
 "Retomar pagamento": [
  "Resume payment",
  "Reanudar pago"
 ],
 "Continuar para o pagamento?": [
  "Continue to payment?",
  "¿Continuar al pago?"
 ],
 "Checkout indisponível.": [
  "Checkout unavailable.",
  "Pago no disponible."
 ],
 "Atualize para tentar de novo.": [
  "Refresh to try again.",
  "Actualiza para volver a intentarlo."
 ],
 "Expirado": [
  "Expired",
  "Caducado"
 ],
 "Ainda não há participantes elegíveis suficientes para essas vagas. Nenhuma cobrança foi iniciada.": [
  "There are not enough eligible participants for these places yet. No payment was started.",
  "Aún no hay suficientes participantes que cumplan los requisitos. No se inició el cobro."
 ]
});
Object.assign(translations,{
 "Confira o pedido em Financeiro antes de arquivar a campanha.":["Check your order in Billing before archiving the campaign.","Consulta el pedido en Finanzas antes de archivar la campaña."],
 "Checkout em preparação.":["Preparing checkout.","Preparando el pago."],
 "Pedido em conciliação. Não faça outro pagamento.":["Payment under review. Do not pay again.","Pago en revisión. No vuelvas a pagar."],
 "Pagamentos de campanhas indisponíveis.":["Campaign payments unavailable.","Pagos de campañas no disponibles."]
});
