'use strict';
const ticketKinds={device:'Vínculo de cota',appeal:'Recurso',report:'Denúncia',refund:'Reembolso'};
const ticketStates={open:'Em análise',processing:'Processando',resolved:'Resolvido',denied:'Recusado',refunded:'Reembolsado'};
const adminActionName={servicePause:'Pausa de serviço',serviceResume:'Retomada de serviço',agePause:'Pausa da verificação de idade',reassign:'Vínculo corrigido','forum-approve':'Tópico aprovado','forum-hide':'Publicação ocultada',expense:'Despesa',budget:'Orçamento',coupon:'Cupom',stopCoupon:'Cupom encerrado',maintenance:'Manutenção',publish:'Aprovado',reject:'Recusado',hide:'Ocultado',restore:'Restaurado',suspend:'Suspensão',ban:'Banimento',deny:'Recusa',refund:'Estorno'};
const noConnection='Aguarda configuração do login.';
function extraSecurity(){
 const auth=session.access,connected=auth?.method&&auth.method!=='legacy',f=auth?.factors||{};
 const row=(label,n,active,available=true)=>`<a class="accessRow" href="/auth/protecao?open=${n}"><span>${label}</span><b>${active?'Ativado':available?'Configurar':'Indisponível'}</b></a>`;
 return `<div class="surface"><div class="flex">${icon('ShieldCheck','mint')}<h3>Proteção da conta</h3></div>
 ${connected?`<p>${auth.primary?'Navegador principal':'Use o navegador principal para configurar a proteção.'}</p>
 ${row('Aplicativo autenticador','totp',f.totp,auth.primary)}
 ${row('Código por e-mail','mail',f.mail,f.mailer&&auth.primary)}
 ${row('Códigos em arquivo','file',f.file,auth.primary)}
 <a class="btn provider" href="/auth/protecao">Senha e navegador principal</a>
 ${auth.method==='password'?'<small>O portal da equipe exige login pelo Google.</small>':''}`:'<p>Confirme o nome de perfil e a senha pelo provedor original.</p><a class="btn provider" href="/auth/entrar">Concluir cadastro</a>'}
 </div>
 <div class="surface"><div class="flex">${icon('Monitor','mint')}<h3>Atividade e sessões</h3></div>
 ${connected&&session.sessionStart?(session.renewable?
   '<p class="mint">Login automático ativo neste navegador. A sessão se renova com o uso.</p>':
   '<p>Esta sessão tem prazo fixo. Para renovar o login automaticamente, entre com a opção de manter o login marcada.</p><a class="btn provider" href="/auth/entrar?reauth=1">Ativar login automático</a>'):''}
 ${!session.renewable&&Number.isFinite(session.expires)?`<p><span>Sessão válida até</span> ${new Date(session.expires).toLocaleString(state.lang)}</p>`:''}
 ${connected?'<a class="btn provider" href="/auth/protecao?open=events">Eventos de segurança</a>':''}
 ${session.signed?toolsBtn('devices','Sessões e navegadores','Monitor','','btn provider')+toolsBtn('erase','Excluir conta','Trash2','','btn provider danger'):`<small>${noConnection}</small>`}</div>`
}
async function devices(drop=''){
 try{
   const {entries}=await api('devices',drop?{id:drop}:null);
   const active=entries.filter(e=>e.active),ended=entries.filter(e=>!e.active);
   const sessionRow=e=>line(e.device,new Date(e.created).toLocaleString(state.lang)+' · '+t(e.current?'Neste navegador':e.active?'Conectado':'Encerrado')+
     (e.mainBrowser?' · '+t('Navegador principal'):''),e.active&&!e.current?toolsBtn('dropDevice','Encerrar','Unlink',e.id):'');
   show('Sessões e navegadores',`<div class="content">
    <p>${t('Cada navegador mantém uma sessão separada, mesmo no mesmo celular. Encerre qualquer acesso que não reconhecer.')}</p>
    <h3>${t('Sessões ativas')} · ${active.length}</h3>${active.map(sessionRow).join('')}
    ${ended.length?'<details><summary>'+t('Sessões encerradas')+' · '+ended.length+'</summary>'+ended.map(sessionRow).join('')+'</details>':''}
    ${toolsBtn('logoutAll','Sair de todas as sessões','Unlink')}</div>`);
 }catch(e){toast(e.message,true)}
}
async function checkDevice(){
 if(!session.signed||!session.sessionStart||unlocking)return;
 try{
  const {entries}=await api('devices');
  const last=state.deviceCheck||0;
  const others=entries.filter(x=>!x.current&&x.created>last);
  if(!others.length)return;
  const active=others.some(x=>x.active);
  const note=active?'Há outra sessão ativa. Confira os navegadores em Segurança.':'Foi registrado outro acesso que já terminou. Confira o histórico em Segurança.';
  logAlert(note);toast(note,active);
  state.deviceCheck=Math.max(...others.map(x=>x.created));await save();
 }catch{toast('Não foi possível consultar o histórico de acessos. Tente novamente em Configurações da conta → Segurança.',true)}
}
function eraseAccount(){
 form('Excluir conta',`<p>Entre novamente nos últimos 5 minutos. Você perderá acesso à conta, ao saldo, aos históricos desta conta neste aparelho e à cópia online. Registros financeiros desvinculados, controles antifraude e arquivos vendidos podem ser mantidos. Cópias em outros aparelhos ficam nesses aparelhos.</p>
 <label>Digite EXCLUIR<input required name="confirm" autocomplete="off" pattern="EXCLUIR"></label>`,'Excluir definitivamente',async d=>{
  if(d.get('confirm')!=='EXCLUIR')return;
  try{await api('erase',{confirm:'EXCLUIR'});await Vault.erase();forgetSession()}catch(e){toast(e.message,true)}
 },'red')
}
function casePanel(){
 const r=session.restriction;
 return `${r?`<div class="surface"><h3>Conta suspensa</h3><p data-raw>${esc(r.reason)}</p>${r.until_ms<8640000000000000?dateString(r.until_ms):'Permanente'}
 ${toolsBtn('ticket','Recorrer','FileText','appeal:account')}</div>`:''}
 ${session.cases?.length?card('Minhas solicitações',session.cases.map(x=>line(ticketKinds[x.kind]+' · '+t(ticketStates[x.status]),x.response||x.detail)).join(''),'ClipboardList'):''}
 ${state.blocked.length?card('Produtos bloqueados',state.blocked.map(k=>line(product(k)?.name||'Item da loja','',toolsBtn('unhide','Desbloquear','Eye',k))).join(''),'EyeOff'):''}`
}
function storeProtection(p){
 return `<div class="toolActions">${toolsBtn('ticket','Denunciar produto','CircleAlert','report:'+p.key)}
 ${toolsBtn('hideProduct','Ocultar produto','EyeOff',p.key)}</div>`
}
function bonusPanel(){
 const b=session.calendar||{days:[],today:dayKey(),bonuses:[]};
 const [year,month]=b.today.split('-').map(Number),n=new Date(year,month,0).getDate(),prefix=b.today.slice(0,8);
 const reward=(type,heading,start,min,amount)=>{
  const count=b.days.filter(d=>d>=start&&d<=b.today).length;
  return line(heading,Math.min(count,min)+' / '+min+' '+t('dias')+' · +'+amount+' '+t('moedas'),b.bonuses.includes(type)?icon('Check','mint'):count>=min?toolsBtn('bonus','Resgatar','Gift',type):'')
 };
 return `<div class="hubGrid">
 ${card('Calendário de recompensas',`<p>Resgate a visita diária para marcar o dia. A semana começa na segunda.</p>
 <div class="calendar">${Array.from({length:n},(_,i)=>{
  const day=prefix+String(i+1).padStart(2,'0');return `<span class="${b.days.includes(day)?'claimed':''} ${b.today===day?'today':''}">${i+1}</span>`
 }).join('')}</div>`,'CalendarDays')}
 ${card('Bônus de frequência',reward('week','Missão semanal',b.week,weeklyVisit.required,economy.week)+reward('month','Missão mensal',prefix+'01',20,economy.month)+line('Cupom promocional','Válido uma vez por conta.',toolsBtn('promo','Usar cupom','Ticket')),'Gift')}</div>`
}
function adminTools(){
 const p=session.panel;if(!session.admin||!p)return '';
 const cases=p.requests||[];
 return `<section class="surface"><div class="staffLine"><div><h3>${session.founder?'Solicitações e recursos':'Denúncias da loja'}</h3><p>${cases.length} na fila disponível para sua função.</p></div>
 <label>Filtrar<select id="caseFilter"><option value="">Todos os tipos</option>${[...new Set(cases.map(x=>x.kind))].map(k=>`<option value="${esc(k)}">${esc(ticketKinds[k])}</option>`).join('')}</select></label></div>
 ${cases.map(x=>`<article data-kind="${esc(x.kind)}" class="staffLine"><div><b data-raw>${esc(ticketKinds[x.kind])} · ${esc(x.product||x.target.slice(-8))}</b><small>${staffDate(x.at)}</small><p data-raw>${esc(x.detail)}</p></div>${toolsBtn('decision','Analisar','',x.id)}</article>`).join('')||emptyNote('Nada pendente.')}</section>`;
}
function founderEconomy(){
 const p=session.panel;if(!session.founder||!p)return '';
 const sum=(session.overview?.sales||[]).reduce((a,x)=>a+x.cents,0);
 return `<div class="hubGrid"><div>
 ${session.overview?adminTotals(session.overview):''}
 ${card('Resultado financeiro',line('Recebimentos confirmados',reais(sum))+line('Despesas registradas',reais(p.total))+line('Resultado após despesas',reais(sum-p.total))+'<small>Acumulado da plataforma, incluindo apoios. Lance tarifas e tributos como despesas.</small><div class="toolActions">'+toolsBtn('expense','Registrar despesa','Plus')+'</div>','WalletCards')}
 </div><div>${card('Limite diário de IA',line('Todos os modelos',reais(p.todaySpend||0)+' / '+reais(p.limits['all-daily']||0),toolsBtn('budget','Definir limite','Gauge','all-daily'))+'<small>O limite diário soma os três modelos. Zero pausa novos gastos. Renova à meia-noite de Brasília.</small>','ShieldCheck')}
 ${card('Orçamento mensal de API',['Pulse','Dawn','Zenith'].map(n=>line('ALV '+n,reais(p.spending.find(s=>s.category===n)?.cents||0)+' / '+reais(p.limits[n]||0),toolsBtn('budget','Definir limite','Gauge',n))).join('')+'<small>APIs offline. Limite zero bloqueia novas reservas de custo.</small>')}
 ${card('Últimas despesas',p.expenses.map(e=>line(e.category+' · '+e.note,dateString(e.at),reais(e.cents))).join('')||emptyNote('Nenhuma despesa.'))}
 ${card('Cupons',toolsBtn('coupon','Novo cupom','Plus')+p.coupons.map(x=>line(x.code,x.reward+' moedas · '+x.used+'/'+x.cap,toolsBtn('stopCoupon','Encerrar','X',x.code))).join(''))}
 </div></div>`;
}
function reviewCase(key){
 const x=session.panel?.requests.find(s=>s.id===key);if(!x)return;
 const actions=!session.founder?(x.kind==='report'&&x.product?['hide']:[]):x.kind==='device'?['reassign']:x.kind==='refund'?['refund']:x.kind==='appeal'?['restore']:x.product?['hide','suspend','ban']:[];
 if(x.status==='open')actions.push('deny');
 const labels={reassign:'Transferir a cota grátis para quem solicitou',refund:x.status==='processing'?'Conferir estorno':'Estornar valor integral',restore:'Retirar suspensão',hide:'Ocultar produto',suspend:'Ocultar e suspender por 7 dias',ban:'Ocultar e suspender permanentemente',deny:'Recusar pedido'};
 form('Analisar solicitação',`<p data-raw>${esc(x.detail)}</p><small data-raw>${esc(x.kind==='device'?t('Essa decisão muda a conta que usa a cota grátis neste navegador.'):x.product||x.target)}</small><label>Decisão<select name="action" required><option value="">Escolha uma ação</option>${actions.map(a=>`<option value="${a}">${labels[a]}</option>`).join('')}</select></label>
 <label>Resposta<textarea name="reply" required maxlength="240"></textarea></label>`,'Revisar',d=>confirmBox('Confirmar decisão?',labels[d.get('action')]+' · '+(x.kind==='device'?t('Revisão de navegador'):x.target),()=>manage(d.get('action'),{id:key,response:d.get('reply')})));
}
async function manage(action,data={}){
 if(!session.admin)return;
 try{await api('manage',{action,...data});modal.close();await refreshStore();toast('Alteração registrada.')}
 catch(e){toast(e.message,true)}
}
function controlAction(a,v){
 switch(a){
 case 'devices':devices();break;
 case 'dropDevice':devices(v);break;
 case 'erase':eraseAccount();break;
 case 'hideProduct':if(!state.blocked.includes(v))state.blocked.push(v);hubSave('Produto ocultado.');break;
 case 'unhide':state.blocked=state.blocked.filter(k=>k!==v);hubSave();break;
 case 'ticket':{
  const [action,target]=v.split(':');
  if(!session.signed){gate();break}
  form(ticketKinds[action],`<label>Explique o motivo<textarea name="detail" minlength="5" maxlength="500" required></textarea></label><small>Não inclua dados pessoais ou bancários.</small>`,'Enviar',d=>mutateProfile('community',{action,target,detail:d.get('detail')}));break
 }
 case 'promo':if(gate())form('Usar cupom','<label>Código<input name="code" minlength="5" maxlength="24" required></label>','Resgatar',d=>mutateProfile('community',{action:'promo',code:d.get('code').trim().toUpperCase()}));break;
 case 'bonus':if(gate())mutateProfile('community',{action:'bonus',period:v});break;
 case 'decision':if(session.admin)reviewCase(v);break;
 case 'maintenance':confirmBox('Alterar manutenção?','Isso altera o acesso à loja para todos os usuários.',()=>manage('maintenance',{enabled:!session.panel?.limits.maintenance}));break;
 case 'stopCoupon':confirmBox('Encerrar cupom?',v,()=>manage('stopCoupon',{code:v}));break;
 case 'coupon':form('Criar cupom',`<label>Código<input required name="code" minlength="5" maxlength="24"></label>
 ${[['reward','Moedas',economy.coupon],['cap','Resgates',economy.uses],['days','Dias',365]].map(([k,title,max])=>`<label>${title}<input type="number" required name="${k}" min="1" max="${max}"></label>`).join('')}`,'Criar',d=>manage('coupon',{code:d.get('code').trim().toUpperCase(),reward:+d.get('reward'),cap:+d.get('cap'),days:+d.get('days')}));break;
 case 'expense':case 'budget':{
  const expense=a==='expense';
  form(expense?'Registrar despesa':v==='all-daily'?'Limite diário de IA':'Limite mensal · '+v,`${expense?'<label>Categoria<select name="category"><option>Infraestrutura</option><option>Pulse</option><option>Dawn</option><option>Zenith</option><option>Outros</option></select></label><label>Descrição<input name="note" required maxlength="100"></label>':''}
  <label>Valor em reais<input required type="number" min="${expense?'0.01':'0'}" max="1000000" name="amount" step="0.01"></label>`,'Salvar',d=>manage(a,{cents:Math.round(+d.get('amount')*100),note:d.get('note'),category:expense?d.get('category'):v}));break
 }
 default:return false
 }
 return true
}
