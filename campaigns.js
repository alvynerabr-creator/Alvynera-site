'use strict';
const planLabels={draft:'Rascunho',pending:'Em análise',approved:'Aguardando pagamento',declined:'Revisar proposta',cancelled:'Arquivada',funded:'Financiada'};
const newPlanDraft=()=>({id:'',revision:0,brand:'',title:'',kind:'ad',budget:'10.000,00',slots:5000,days:14,rate:100});
const freshDesk=owner=>({owner,draft:newPlanDraft(),tab:'plan',data:null,loading:0,busy:false,notice:'',error:'',offline:false});
let currentDesk=null;
function deskState(){
 if(!currentDesk||currentDesk.owner!==session.vaultId)currentDesk=freshDesk(session.vaultId);
 return currentDesk;
}
const deskButton=(action,label,id='',cls='btn')=>`<button type="button" class="${cls}" data-cp="${action}" data-key="${esc(id)}">${esc(t(label))}</button>`;
const planCoin=n=>`<span class="coins">${icon('Coins')}${num(n)}</span>`;
function planPreview(d){
 const slots=Number(d.slots),total=campaignInput(d.budget),q=campaignSplit(total,slots);
 if(!q)return '<div class="cpInvalid" role="alert">'+t('Use até R$ 1 milhão, de 1 a 1 milhão de vagas e ao menos R$ 0,05 por vaga.')+'</div>';
 const count=Math.floor(slots*d.rate/100),pool=count*q.coins,share=pool*3/2;
 return `<div class="cpReward"><span>${t('Por participação confirmada')}</span>
 <strong>${planCoin(q.coins)}</strong><span>${t('Equivale na loja a')} ${reais(q.coins)}</span></div>
 <div class="cpDetails">
 <div class="cpLine"><span>${t('Valor distribuído')}</span><b>${reais(pool+share)}</b></div>
 <svg class="cpMeter" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true"><rect width="${pool*100/total}" height="1" fill="#8fefd8"/><rect x="${pool*100/total}" width="${share*100/total}" height="1" fill="#a9b7ff"/></svg>
 <div class="cpLine"><span><i></i>${t('Participantes')} · 40%</span><b>${reais(pool)}</b></div>
 <div class="cpLine"><span><i></i>Alvynera · 60%</span><b>${reais(share)}</b></div>
 <div class="cpLine"><span><i></i>${t('Sem distribuição')}</span><b>${reais(total-pool-share)}</b></div>
 <div class="cpLine"><span>${t('Total de moedas')}</span><b>${num(pool)}</b></div>
 <p>${t('Vagas sem conclusão e frações de R$ 0,05 ficam sem distribuição.')}</p>
 </div>`;
}
function planEditor(d,desk){
 const input=(key,label,hint,options)=>`<label>${t(label)}<input name="${key}" value="${esc(d[key])}" placeholder="${esc(t(hint))}" ${options}></label>`;
 const kinds=[['ad','Anúncio'],['mission','Missão'],['survey','Pesquisa']];
 return `<div class="cpLayout"><div class="cpEditor">
 <form id="cpForm" autocomplete="off">
 <fieldset><legend>${t('Tipo de campanha')}</legend><div class="cpKinds">
 ${kinds.map(([key,name])=>`<label><input type="radio" name="kind" value="${key}" ${key===d.kind?'checked':''}><span>${t(name)}</span></label>`).join('')}
 </div></fieldset>
 <div class="cpFields">
 ${input('brand','Marca','Nome da empresa','maxlength="42" minlength="2" required')}
 ${input('title','Nome da campanha','Título para os participantes','maxlength="80" minlength="3" required')}
 ${input('budget','Verba total (R$)','10.000,00','inputmode="decimal" maxlength="15" required')}
 ${input('slots','Vagas','5000','type="number" inputmode="numeric" min="1" max="1000000" step="1" required')}
 ${input('days','Duração em dias','14','type="number" inputmode="numeric" min="1" max="90" step="1" required')}
 <div class="cpAge"><span>${t('Idade mínima')}</span><b id="cpMinAge">${d.kind==='ad'?16:18}+</b></div></div>
 <div id="cpMini" class="cpLine" aria-live="polite"></div>
 <p>${t('Use apenas nomes públicos, sem contatos, documentos ou links.')}</p>
 <div class="cpActions"><button class="primary" type="submit">${t(d.id?'Salvar alterações':'Salvar rascunho')}</button>
 ${deskButton('clear','Novo rascunho','','link')}</div>
 </form>
 <p class="cpHelp">${t('Salvar não cobra nem publica. Para enviar à análise, use a conta de um adulto com e-mail, telefone e autenticação em duas etapas confirmados no navegador principal.')}</p>
 </div>
 <section class="cpEstimate"><h2>${t('Simulação')}</h2><div id="cpValues" aria-live="polite">${planPreview(d)}</div>
 <label class="cpRate"><span class="cpLine">${t('Conclusões previstas')}<output id="cpRateLabel">${d.rate}%</output></span>
 <input type="range" name="rate" min="0" max="100" step="1" value="${d.rate}"></label>
 <p id="cpCount"></p></section></div>`;
}
function planRow(p,review,canSubmit){
 const q=campaignSplit(p.cents,p.slots);
 const btn=(a,l,cls)=>deskButton(a,l,p.id,cls);
 const actions=review?btn('approve','Aprovar proposta','primary')+btn('decline','Solicitar revisão'):
   (['declined','draft'].includes(p.status)?btn('edit','Editar'):'')+
   (p.status==='draft'&&canSubmit?btn('submit','Enviar para análise','primary'):'')+
   (['draft','pending','approved','declined'].includes(p.status)?btn('cancel','Arquivar','link'):'');
 return `<article class="cpRow"><div class="cpLine"><b data-raw>${esc(p.brand)}</b><span class="cpBadge">${t(planLabels[p.status])}</span></div>
 <h3 data-raw>${esc(p.title)}</h3><p>${t(rewardLabels[p.kind])} · ${num(p.days)} ${t('dias')} · ${reais(p.cents)} · ${num(p.slots)} ${t('vagas')}</p>
 <div class="cpLine"><span>${t('Por participação confirmada')}</span>${planCoin(q.coins)}</div>
 ${p.status==='funded'?`<p>${t('Convites')} · ${num(p.invited)} &nbsp; ${t('Resgates')} · ${num(p.paid)}</p>`:''}
 ${p.status==='draft'&&!canSubmit&&!review?'<p>'+t('O envio exige 18 anos, contatos confirmados e autenticação em duas etapas no navegador principal.')+'</p>':''}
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
 <p class="cpIntro">${t(s.offline?'Demonstração offline. Os dados são fictícios e somem ao fechar a página.':'Planejamento e análise estão disponíveis. A cobrança e a veiculação de campanhas pagas aguardam integração.')}</p>
 <div id="cpNote" role="status" class="${s.error?'cpError':''}">${esc(t(s.error||s.notice))}</div>
 ${s.tab==='plan'?planEditor(s.draft,s):
  !v?(s.error?'':'<p>'+t('Carregando propostas…')+'</p>'):
  review&&!v.review?'<p>'+t('Confirme o acesso no Portal da equipe e atualize esta página.')+'</p>':
  `<div class="cpListIntro">${review?t('A aprovação não libera verba. As propostas são exibidas por ordem de envio.'):deskButton('new','Nova proposta','','primary')}</div>
  <div class="cpList">${rows.length?rows.map(p=>planRow(p,review,v.canSubmit)).join(''):'<p>'+t(review?'Nenhuma proposta aguardando análise.':'Nenhuma proposta salva.')+'</p>'}</div>`}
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
   const attempt=s.loading=Symbol();
   try{const data=await api('campaigns');if(live()&&attempt===s.loading){s.data=data;if(s.tab!=='plan')repaint()}}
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
 const update=()=>{
  const q=campaignSplit(campaignInput(d.budget),+d.slots);
  $('#cpMini').innerHTML=q?t('Por participação confirmada')+planCoin(q.coins):t('Confira a verba e o número de vagas.');
  $('#cpMinAge').textContent=d.kind==='ad'?'16+':'18+';
  $('#cpValues').innerHTML=planPreview(d);
  $('#cpRateLabel').textContent=d.rate+'%';
  $('#cpCount').textContent=q?num(Math.floor(+d.slots*d.rate/100))+' / '+num(d.slots)+' '+t('vagas'):'';
 };
 if(s.tab==='plan'&&$('#cpForm')){
  update();
  el.addEventListener('input',e=>{
   if(Object.hasOwn(d,e.target.name)&&!['revision','id'].includes(e.target.name)){d[e.target.name]=e.target.value;update()}
  });
  $('#cpForm').addEventListener('submit',e=>{
   e.preventDefault();if(s.busy)return;
   const cents=campaignInput(d.budget),slots=+d.slots;
   if(!campaignSplit(cents,slots))return report('Confira a verba e o número de vagas.',true);
   save({action:'save',id:d.id,revision:d.revision,brand:d.brand.trim(),title:d.title.trim(),kind:d.kind,cents,slots,days:+d.days});
  });
 }
 el.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-cp]');if(!btn||s.busy||!live())return;
  const {cp:a,key}=btn.dataset;
  report('');
  if(a==='reload'){if(s.tab==='plan'){update();report('Os valores da simulação foram atualizados.')}reload();return}
  if(a==='tab'){s.tab=key;if(key==='review')s.data=null;repaint();return}
  if(a==='clear'||a==='new'){s.tab='plan';s.draft=newPlanDraft();repaint();return}
  const p=(s.tab==='review'?s.data?.queue:s.data?.mine)?.find(r=>r.id===key);
  if(!p)return;
  if(a==='edit'){
   s.draft={id:p.id,revision:p.revision,brand:p.brand,title:p.title,kind:p.kind,slots:p.slots,budget:(p.cents/100).toFixed(2).replace('.',','),days:p.days,rate:100};
   s.tab='plan';repaint();return
  }
  if(!['submit','cancel','approve','decline'].includes(a))return;
  const question={submit:'Enviar esta proposta para análise?',cancel:'Arquivar esta proposta?',approve:'Aprovar a proposta sem liberar pagamento?',decline:'Devolver a proposta para revisão?'}[a];
  confirmBox(question,p.brand+' · '+p.title+' · '+reais(p.cents),()=>save({action:a,id:p.id,revision:p.revision}));
 });
 if(s.tab!=='plan'&&!s.data&&!s.error&&!s.busy&&!s.loading)reload();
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
 "Use até R$ 1 milhão, de 1 a 1 milhão de vagas e ao menos R$ 0,05 por vaga.": [
  "Use up to R$1 million, 1 to 1 million slots and at least R$0.05 per slot.",
  "Usa hasta un millón de reales, de 1 a un millón de plazas y al menos R$ 0,05 por plaza."
 ],
 "Por participação confirmada": [
  "Per confirmed activity",
  "Por participación confirmada"
 ],
 "Equivale na loja a": [
  "Store value",
  "Valor en la tienda"
 ],
 "Valor distribuído": [
  "Allocated budget",
  "Importe distribuido"
 ],
 "Participantes": [
  "Participants",
  "Participantes"
 ],
 "Sem distribuição": [
  "Unallocated",
  "Sin distribuir"
 ],
 "Total de moedas": [
  "Total coins",
  "Total de monedas"
 ],
 "Vagas sem conclusão e frações de R$ 0,05 ficam sem distribuição.": [
  "Unused slots and amounts below the R$0.05 increment remain unallocated.",
  "Las plazas no completadas y las fracciones de R$ 0,05 quedan sin distribuir."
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
 "Planejamento e análise estão disponíveis. A cobrança e a veiculação de campanhas pagas aguardam integração.": [
  "Planning and review are available. Billing and paid delivery are pending integration.",
  "La planificación y la revisión están disponibles. El cobro y la difusión de campañas pagadas esperan la integración."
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
 "Os valores da simulação foram atualizados.": [
  "Estimates updated.",
  "Simulación actualizada."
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
