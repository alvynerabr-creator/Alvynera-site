'use strict';
const staffCan=k=>!!session.staff?.modules?.includes(k);
const staffDate=n=>new Date(n).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
const ageLabel={NV:'Idade não verificada',K12:'Até 12 anos',T13:'13 a 15 anos',T16:'16 e 17 anos',A18:'18 anos ou mais','13–16':'13 a 16 anos · cadastro anterior'};
async function teamCode(){
 try{
  const r=await api('staff',{action:'pair'});
  show('Identificar minha conta',`<div class="content"><p>Compartilhe este código em particular com o fundador. Ele identifica sua conta para um convite e vence às ${staffDate(r.expires).split(' ').pop()}.</p>
  <input data-raw readonly aria-label="Código de equipe" value="${esc(r.code)}"><small>Uso único. Gerar outro código cancela este.</small></div>`);
  modal.querySelector('input').select();
 }catch(e){toast(e.message,true)}
}
function staffTabs(){
 return Object.entries({summary:'Visão geral',owner:session.founder&&'Fundador',financeOps:session.founder&&'Economia',team:session.founder&&'Equipe',ops:(session.founder||staffCan('reports')||staffCan('market')||staffCan('forum'))&&'Administração',
  dev:(staffCan('lab')||staffCan('health'))&&'Desenvolvimento',age:(staffCan('ages')||staffCan('lab'))&&'Idade',safety:staffCan('incidents')&&'Anti-Raid',log:session.founder&&'Auditoria'}).filter(([,v])=>v);
}
function staffPortal(){
 const st=session.staff;
 if(!st?.job)return '<div class="notice">Acesso restrito à equipe.</div>';
 return `<div class="staffPortal">
 <div class="marketTitle"><div><span class="staffKicker">ALVYNERA · ${esc(st.role)} / ${st.level}</span><h1>Portal da equipe</h1>
 <p data-raw>${esc([st.job,st.division,st.seniority].filter(Boolean).join(' · '))}${st.expires?' · Até '+staffDate(st.expires):''}</p></div>
 <button data-do="sync" class="btn">Atualizar</button></div>
 ${st.modules.some(x=>['market','forum','reports'].includes(x))||session.founder?`<aside class="staffGuard">
 <div><b>${session.access?.staffUntil>Date.now()?'Alterações liberadas até '+new Date(session.access.staffUntil).toLocaleTimeString('pt-BR'):'Painel em modo de consulta'}</b>
 <small>${!session.access?.primary?'Use o navegador principal para realizar alterações.':session.access.factors?.totp?'Confirmação da equipe válida por cinco minutos.':'Ative o autenticador para confirmar alterações de equipe.'}</small></div>
 <a href="/auth/protecao?staff=1" class="btn">${session.access?.factors?.totp?'Confirmar acesso':'Configurar autenticador'}</a></aside>`:''}
 <nav id="staffTabs"  aria-label="Seções da equipe">${staffTabs().map(([id,label])=>`<button type="button" data-pane="${id}" aria-pressed="${id==='summary'}">${label}</button>`).join('')}</nav>
 <div id="staffBody" aria-live="polite" class="staffSections"></div></div>`;
}
const staffStat=(value,label)=>`<div class="staffStat"><strong>${esc(String(value))}</strong><span>${esc(label)}</span></div>`;
function staffSummary(data){
 const st=session.staff;
 return `<section class="surface staffWelcome"><div><span class="staffKicker">${st.environment==='test'?'SOMENTE TESTE':'ACESSO INTERNO'}</span>
 <h2>${alvClasses[st.role][0]}</h2><p>${session.founder?'Gerencie a equipe, teste os planos e acompanhe a atividade da plataforma.':'As ferramentas disponíveis dependem da sua divisão e das autorizações da sua conta.'}</p></div>
 <div class="staffStamp">${st.role}</div></section>
 <div class="staffStats">${session.founder?staffStat(data.people.filter(p=>p.enabled&&p.expires>Date.now()).length,'Acessos ativos por convite'):''}
 ${data.activity?staffStat(data.activity.risk+' / 5','Risco no fórum'):''}
 ${data.calls?staffStat(data.calls.reduce((v,r)=>v+r.n,0),'Reservas de IA na última hora'):''}
 ${data.ages?staffStat(data.pending,'Verificações pendentes'):''}</div>
 <section class="surface"><h3>Ferramentas liberadas</h3><div class="staffChips">${st.modules.map(k=>`<span>${alvModules[k]}</span>`).join('')||'Nenhuma ferramenta liberada nesta sessão.'}</div>
 ${!communityAccess()?'<p>O fórum e a loja exigem idade verificada de 13 anos ou mais, inclusive para a equipe.</p>':''}</section>
 ${session.founder?`<section class="surface"><h3>Plano de trabalho</h3>${[['01','Segurança e permissões','Em andamento · Acesso por ferramenta e prazo. Consulte a integração da Yoti em Idade. Operações internas exigem nova confirmação com senha e autenticador.'],['02','Administração','Aprimorar suporte, assinaturas, cotas e recursos do fórum.'],['03','Desenvolvimento','Ampliar o laboratório e integrar os provedores de IA com limites de gastos.'],['04','Loja e pagamentos','Validar compras, anúncios e estornos antes de ativar cobranças.'],['05','Proteção adaptativa','Calibrar os alertas por setor e revisar falsos positivos.']].map(([n,t,d])=>`<div class="staffLine"><b class="mint">${n}</b><div><b>${t}</b><small>${d}</small></div></div>`).join('')}
 <a class="link" href="https://github.com/alvynerabr-creator/Alvynera-site/blob/main/contas/PLANO.md" target="_blank" rel="noopener noreferrer">Abrir plano completo ↗</a></section>`:''}`;
}
function staffTeam(data){
 return `<section class="surface"><div class="staffLine"><div><h3>Integrantes</h3><p>Peça o código em Minha conta → Convite para a equipe. Para alterar acessos, confirme sua identidade no topo do portal.</p></div>
 <button class="primary" data-hire>Novo acesso</button></div>
 ${data.people.map((r,i)=>`<div class="staffLine"><div data-raw><b>${esc(r.job)} · ${r.class}</b>
 <small>${esc([r.department,r.division,r.seniority].join(' · '))} · ${r.environment==='test'?'Teste':'Produção'} · #${r.ref.slice(-8)}</small>
 <small>${r.modules.map(k=>alvModules[k]).join(' · ')||'Sem ferramentas'}</small>
 <small>${!r.enabled?'Suspenso':r.expires<=Date.now()?'Vencido':'Até '+staffDate(r.expires)}</small></div>
 <div class="staffButtons"><button class="btn" data-edit="${i}">${r.enabled&&r.expires>Date.now()?'Editar':'Renovar'}</button>${r.enabled&&r.expires>Date.now()?`<button class="link" data-revoke="${i}">Suspender</button>`:''}</div></div>`).join('')||'<p>Nenhum convite ativo. O acesso do fundador é configurado separadamente.</p>'}</section>`;
}
function staffLog(data){
 return `<section class="surface"><h3>Histórico administrativo</h3>${(session.panel?.audit||[]).map(x=>line(adminActionName[x.action]||x.action,staffDate(x.at)+' · '+x.target)).join('')||emptyNote('Nenhuma ação.')}</section>
 <section class="surface"><h3>Histórico de acessos</h3>${data.history.map(r=>`<div class="staffLine"><div data-raw><b>${({grant:'Inclusão',edit:'Alteração',revoke:'Suspensão'})[r.event]} · #${r.ref.slice(-8)}</b>
 <small>${staffDate(r.at)} · ${esc(r.details)}</small><p>${esc(r.reason)}</p></div></div>`).join('')||'<p>Ainda não houve alterações na equipe.</p>'}</section>`;
}
function staffOperations(data){
 return `<section class="staffStats">
 ${data.queue?staffStat(data.queue.review,'Publicações em análise')+staffStat(data.queue.flagged,'Tópicos denunciados')+staffStat(data.queue.received,'Sugestões recebidas'):''}
 ${staffCan('market')?staffStat(session.pending.length,'Produtos para revisar'):''}
 ${session.panel?staffStat(session.panel.requests.length,'Solicitações na fila'):''}</section>${staffCan('forum')?`<section class="surface staffLine"><div><h3>Fórum</h3><p>Revise imagens e denúncias.</p></div>${actionBtn('forumMode','Moderação','MessageSquare','review')}</section>`:''}
 ${staffCan('market')?`<section class="surface"><h3>Produtos em análise</h3>${session.pending.map(p=>offerEntry(p,true)).join('')||'<p>Nenhum produto em análise.</p>'}</section>`:''}
 ${adminTools()}`;
}
function staffTech(data){
 return `${data.system?`<section class="surface"><span class="staffKicker">DESENVOLVIMENTO</span><h2>Serviços e modelos</h2>
 <div class="staffStats">${staffStat(data.states.database?'Respondeu':'Sem resposta','Consulta ao banco')+staffStat(data.states.storage?'Vinculado':'Sem vínculo','Armazenamento')+staffStat(data.states.access?'Configurado':'Pendente','Servidor de contas')}</div>
 ${data.system.map(x=>`<div class="staffLine"><div><b>ALV ${esc(x.model)}</b><small>Disponível a partir de ${esc(plans[x.tier].title)} quando o modelo estiver ativo.</small></div>
 <b>${x.until?'Pausa até '+staffDate(x.until):x.connected?'Provedor configurado':'Sem provedor'}</b></div>`).join('')}
 <p>Os vínculos mostram a configuração atual. Esta tela não faz chamadas pagas.</p></section>`:''}${staffCan('lab')?`<section class="surface staffLine"><div><h3>Laboratório de planos</h3><p>Compare os seis planos sem cobrar, trocar a assinatura ou gastar cota.</p></div>${actionBtn('testPlans','Abrir simulador','Gauge')}</section>`:''}
 ${data.calls?`<section class="surface"><h3>Reservas de IA · última hora</h3>${data.calls.map(r=>`<p>${esc(String(r.model))} · ${r.n} reservas · ${r.points} pontos</p>`).join('')||'<p>Sem reservas registradas. Os modelos estão offline.</p>'}</section>`:''}`;
}
function staffSafety({activity:a}){
 return `<section class="surface"><span class="staffKicker">FÓRUM · ÚLTIMA LEITURA</span><h2>${a.risk} / 5 · ${riskNames[a.risk]}</h2>
 <div class="staffStats">${[['second','No último segundo'],['minute','No último minuto'],['hour','Na última hora'],['actors','Autores no minuto'],['peak','Máximo por autor']].map(([k,l])=>staffStat(a[k],l)).join('')}</div>
 <p>${a.similarity}% de textos semelhantes entre autores em uma amostra de ${a.sample} textos. O indicador orienta a revisão e não aplica punições.</p></section>
 <section class="surface"><h3>Simular atividade do fórum</h3>
 <div class="riskInputs">${[['active','Usuários ativos',100,1,10000000],['posts','Posts por minuto',1000,0,10000000],['similar','Similaridade (%)',0,0,100],['peak','Máximo por conta',10,0,10000000]].map(([k,l,v,min,max])=>`<label>${l}<input name="${k}" type="number" min="${min}" max="${max}" value="${v}"></label>`).join('')}</div>
 <output id="riskResult"></output><p>Simulação isolada. Nenhuma alteração nas defesas do site.</p></section>`;
}
let lastStaffSection='summary';
function bindStaffPortal(){
 const body=$('#staffBody'),nav=$('#staffTabs');if(!body||!nav)return;
 const views={summary:staffSummary,owner:ownerPanel,financeOps:founderEconomy,team:staffTeam,ops:staffOperations,dev:staffTech,age:staffAges,safety:staffSafety,log:staffLog};
 let selected=staffTabs().some(([k])=>k===lastStaffSection)?lastStaffSection:'summary';
 function renderPane(data){
  if(body!==$('#staffBody'))return;
  nav.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',String(selected===b.dataset.pane));b.onclick=()=>{selected=lastStaffSection=b.dataset.pane;renderPane(data)}});
  html(body,views[selected](data));
  if(selected==='owner'){
   body.querySelectorAll('[data-hold]').forEach(b=>b.onclick=()=>holdDialog(data,b.dataset.hold));
  }
  if(selected==='ops'){
   const filter=body.querySelector('#caseFilter');
   if(filter)filter.onchange=()=>body.querySelectorAll('[data-kind]').forEach(row=>row.hidden=!!filter.value&&filter.value!==row.dataset.kind);
  }
  if(selected==='team'){
   body.querySelector('[data-hire]').onclick=()=>accessForm(null,loadData);
   body.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>accessForm(data.people[b.dataset.edit],loadData));
   body.querySelectorAll('[data-revoke]').forEach(b=>b.onclick=()=>accessForm(data.people[b.dataset.revoke],loadData,true));
  }
  if(selected==='age')bindAgeLab(body,data);
  if(selected==='safety'){
   const update=()=>{
     const inputs=[...body.querySelectorAll('input')], [active,posts,similar,peak]=inputs.map(n=>n.valueAsNumber);
     if(inputs.some(n=>!n.checkValidity()||!n.value)||peak>posts){$('#riskResult').textContent='Revise os valores. O máximo por conta não pode superar o total.';return}
     const score=forumRisk(active,posts,similar,Math.max(peak,Math.ceil(posts/active)));
     $('#riskResult').textContent=score+' / 5 · '+riskNames[score]+' · '+(posts/active).toLocaleString('pt-BR',{maximumFractionDigits:3})+' posts por usuário/min';
   };
   body.querySelectorAll('input').forEach(n=>n.oninput=update);update();
  }
 }
 async function loadData(){
  body.textContent='Consultando permissões…';
  try{const data=await api('staff');if(body!==$('#staffBody'))return;if(JSON.stringify(data.scope)!==JSON.stringify(session.staff.modules)){await refreshStore();return}renderPane(data)}
  catch(e){body.textContent=e.message}
 }
 loadData();
}
function accessForm(row,reload,revoke=false){
 const reason='<label>Motivo para a auditoria<input name="reason" required minlength="5" maxlength="160" placeholder="Descreva a finalidade do acesso"></label>';
 const opt=(values,val)=>values.map(k=>`<option ${k===val?'selected':''} value="${esc(k)}">${esc(k)}</option>`).join('');
 const inputs=revoke?`<p data-raw>Suspender ${esc(row.job)} · #${row.ref.slice(-8)}? O acesso termina na próxima consulta ao servidor.</p>`:
 `${row?'':'<label>Código do integrante<input required name="code" pattern="[a-f0-9]{32}" autocomplete="off"></label>'}
 <label>Cargo profissional<input name="job" list="jobOptions" required minlength="3" maxlength="68" placeholder="Engenheiro de IA" value="${esc(row?.job||'')}"></label>
 <datalist id="jobOptions">${opt(staffJobs,'')}</datalist>
 <label>Senioridade<input name="seniority" required maxlength="36" placeholder="D4 · Pleno" value="${esc(row?.seniority||'')}"></label>
 <label>Classe<select name="role">${Object.entries(alvClasses).filter(([k])=>k!=='FND').map(([k,[title]])=>`<option value="${k}" ${(row?.class||'USR')===k?'selected':''}>${k} · ${title}</option>`).join('')}</select></label>
 <label>Departamento<select name="department">${opt(Object.keys(alvDivisions),row?.department)}</select></label>
 <label>Divisão<select name="division"></select></label>
 <label>Ambiente<select name="environment"><option value="test">Teste</option><option value="live" ${row?.environment==='live'?'selected':''}>Produção</option></select></label>
 <fieldset id="toolList"></fieldset>
 <label>Validade em dias<input type="number" required name="days" value="${row?Math.max(1,Math.ceil((row.expires-Date.now())/86400000)):7}" min="1" max="90"></label>`;
 form(revoke?'Suspender acesso':row?'Editar acesso':'Novo acesso',inputs+reason,revoke?'Suspender':'Salvar acesso',async d=>{
  try{
   await api('staff',{...Object.fromEntries(d),modules:d.getAll('modules'),days:Number(d.get('days')),ref:row?.ref,revision:row?.revision,action:revoke?'revoke':row?'edit':'grant'});
   modal.close();toast('Alteração registrada.');await reload();
  }catch(e){toast(e.message,true)}
 });
 if(revoke)return;
 const controls=modal.querySelector('form').elements;
 const draw=(init=false)=>{
   const list=eligibleTools(controls.role.value,controls.department.value,controls.division.value,controls.environment.value);
   $('#toolList').innerHTML='<legend>Ferramentas autorizadas</legend>'+(list.map(k=>`<label><input name="modules" type="checkbox" value="${k}" ${init&&row?.modules.includes(k)?'checked':''}>${alvModules[k]}</label>`).join('')||'<small>Essa combinação não libera ferramentas.</small>');
 };
 const divisions=initial=>{controls.division.innerHTML=opt(alvDivisions[controls.department.value],initial?row?.division:null);draw(initial)};
 controls.department.onchange=()=>divisions(false);
 for(const key of ['division','environment','role'])controls[key].onchange=()=>draw();
 divisions(true);
}

// Suggestions only. A job name never selects a class or grants a tool.
const staffJobs=Array.from(new Set([
 'Engenheiro-chefe de IA|Engenheiro de IA|Arquiteto de inteligência artificial|Pesquisador sênior de IA|Pesquisador de IA|Engenheiro de machine learning|Engenheiro de deep learning|Engenheiro de treinamento de modelos|Engenheiro de inferência|Engenheiro de linguagem natural|Engenheiro de segurança de IA|Especialista em prompts|Especialista em memória artificial|Cientista de dados|Analista de desempenho de IA|Avaliador de modelos|Treinador de modelos|Estagiário de pesquisa',
 'Arquiteto-chefe de software|Engenheiro principal|Líder técnico|Engenheiro de software sênior|Engenheiro de software pleno|Engenheiro de software júnior|Desenvolvedor full-stack|Desenvolvedor front-end|Desenvolvedor back-end|Desenvolvedor Android|Desenvolvedor iOS|Desenvolvedor desktop|Engenheiro de integrações|Engenheiro de automação|Engenheiro de banco de dados|Programador estagiário',
 'Arquiteto de infraestrutura|Engenheiro de nuvem|Engenheiro DevOps|Engenheiro de confiabilidade — SRE|Engenheiro de redes|Administrador de sistemas|Administrador de banco de dados|Especialista em armazenamento|Analista de infraestrutura|Técnico de infraestrutura',
 'Arquiteto de segurança|Engenheiro de segurança|Especialista Anti-Hack|Especialista Anti-DDoS|Especialista Anti-Bypass|Analista de vulnerabilidades|Auditor técnico|Investigador de incidentes|Analista de segurança|Especialista Anti-Raid',
 'Gerente-geral administrativo|Gerente de operações|Coordenador de operações|Coordenador administrativo|Supervisor administrativo|Administrador sênior|Administrador pleno|Administrador júnior|Analista administrativo|Assistente administrativo',
 'Gerente de comunidade|Gerente de moderação|Coordenador de comunidade|Coordenador de moderação|Supervisor de moderação|Investigador de comunidade|Administrador do fórum|Administrador de personagens|Moderador-chefe|Moderador sênior|Moderador pleno|Moderador júnior|Moderador de fórum|Moderador de personagens|Moderador de marketplace|Moderador em treinamento',
 'Gerente financeiro|Gerente de economia virtual|Coordenador financeiro|Supervisor financeiro|Economista da plataforma|Analista financeiro|Analista de transações|Investigador de fraudes|Administrador de moedas|Administrador de assinaturas|Especialista em pagamentos|Auditor financeiro',
 'Gerente de segurança de usuários|Coordenador de proteção de menores|Supervisor de verificações|Analista de verificação de idade|Investigador de abuso|Analista de denúncias|Especialista em privacidade|Analista de recursos',
 'Gerente de produtos|Coordenador de projetos|Supervisor de qualidade|Designer de interface|Designer de experiência|Designer gráfico|Designer de animações|Pesquisador de experiência do usuário|Testador de software|Engenheiro de qualidade',
 'Gerente comercial|Gerente de publicidade|Gerente de marketplace|Coordenador de campanhas|Supervisor comercial|Administrador de marketplace|Analista de publicidade|Especialista em parcerias|Criador de conteúdo|Analista de marketing',
 'Gerente de atendimento|Coordenador de atendimento|Supervisor de atendimento|Especialista de suporte técnico|Analista de suporte avançado|Agente de atendimento sênior|Agente de atendimento|Assistente de atendimento',
 'Diretor administrativo|Subdiretor administrativo|Administrador-chefe|Administrador em treinamento|Diretor técnico|Subdiretor técnico|Desenvolvedor-chefe|Desenvolvedor sênior|Desenvolvedor pleno|Desenvolvedor júnior|Desenvolvedor em treinamento|Diretor de inteligência artificial|Diretor de engenharia|Diretor de infraestrutura|Diretor de cibersegurança|Diretor de comunidade|Diretor de confiança e segurança|Diretor de produtos'
].flatMap(group=>group.split('|')))).sort((a,b)=>a.localeCompare(b,'pt-BR'));

const serviceLabels={forum:'Publicações e respostas no fórum',market:'Envios de produtos',purchases:'Compras e alterações de planos',rewards:'Recompensas e cupons',Pulse:'ALV Pulse',Dawn:'ALV Dawn',Zenith:'ALV Zenith'};
function ownerPanel(data){
 if(!session.founder||!session.panel)return '';
 const h=data.loginHealth,p=session.panel;
 const lock=p.limits.maintenance;
 const f=session.access?.factors||{};
 return `<section class="surface"><span class="staffKicker">FUNDADOR · CONTAS</span><h2>Acesso e autenticação</h2>
 ${h?`<div class="staffStats">${staffStat(h.accounts,'Cadastros concluídos')+staffStat(h.sessions,'Sessões válidas')+staffStat(h.authenticators,'Com autenticador')+staffStat(h.files,'Com arquivo ativo')+staffStat(h.emails,'Com código por e-mail')+staffStat(h.rejected,'Recusas registradas em 24 h')+staffStat(h.deliveryErrors,'Falhas de e-mail em 24 h')+staffStat(data.alarm,'Ações internas tentadas em 1 h')}</div>`:'<p>Entre pelo navegador principal para consultar as estatísticas de login.</p>'}
 <div class="staffLine"><div><b>Envio de códigos por e-mail</b><small>${f.mailer?'Configuração presente. Acompanhe as falhas acima.':'Faltam o remetente verificado e a chave de envio no servidor de contas.'}</small></div>
 <a class="link" target="_blank" rel="noopener noreferrer" href="https://github.com/alvynerabr-creator/Alvynera-site/blob/main/contas/ACESSO.md">Guia de configuração ↗</a></div>
 <div class="staffLine"><b>Login Microsoft</b><span>${f.microsoft?'Configurado':'Aguardando configuração'}</span></div></section>
 <section class="surface"><span class="staffKicker">RESPOSTA A INCIDENTES</span><h2>Pausas por serviço</h2>
 <p>Interrompa novas operações de um setor por até uma hora. O histórico, as denúncias e a conciliação de pagamentos já iniciados continuam disponíveis. Pausar um modelo afeta a API, sem interromper o chat local.</p>
 ${Object.entries(serviceLabels).map(([key,label])=>{
    const until=data.toggles.find(x=>x.service===key)?.until_ms||0,paused=until>Date.now();
    return `<div class="staffLine"><div><b>${label}</b><small>${paused?'Pausa até '+staffDate(until):'Sem pausa de segurança'}</small></div><button class="btn" data-hold="${key}">${paused?'Retomar':'Pausar'}</button></div>`;
 }).join('')}
 <div class="staffLine"><div><b>Modo manutenção</b><small>Pausa geral da loja e das operações comerciais.</small></div>${toolsBtn('maintenance',lock?'Desativar':'Ativar','Settings')}</div></section>
 <section class="surface"><h3>Registro de intervenções</h3>
 ${data.interventions.map(x=>`<div class="staffLine"><div><b>${esc(serviceLabels[x.service])} · ${x.until_ms?'Pausa':'Retomada'}</b><small>${staffDate(x.at)}${x.until_ms?' até '+staffDate(x.until_ms):''}</small><p data-raw>${esc(x.reason)}</p></div></div>`).join('')||emptyNote('Nenhuma intervenção registrada.')}</section>`;
}
function holdDialog(data,key){
 if(!session.founder||!Object.hasOwn(serviceLabels,key))return;
 const row=data.toggles.find(x=>x.service===key),paused=row?.until_ms>Date.now();
 if(!(session.access?.staffUntil>Date.now()))return toast('Confirme o acesso no topo do portal antes de alterar serviços.',true);
 form(paused?'Retomar serviço':'Pausar serviço',`<p>${serviceLabels[key]}</p>${paused?'':`<label>Duração<select name="minutes"><option value="15">15 minutos</option><option value="30">30 minutos</option><option value="60">1 hora</option></select></label>`}
 <label>Motivo para a auditoria<textarea name="reason" required minlength="6" maxlength="160"></textarea></label>`,paused?'Confirmar retomada':'Confirmar pausa',
 d=>manage('service',{service:key,minutes:paused?0:Number(d.get('minutes')),reason:d.get('reason'),revision:row?.revision||0}));
}
