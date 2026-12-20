'use strict';
// Redirects trigger a server-side lookup for the signed-in account. Drop all provider query parameters.
const ageReturn=(()=>{
 if(!onSite)return '';
 const event=new URLSearchParams(location.search).get('age');
 if(!['return','cancel'].includes(event))return '';
 history.replaceState(null,'',location.pathname+'#conta');
 return event;
})();
const ageOutcomes={
 verified:'Faixa confirmada',idle:'Idade não verificada',pending:'Verificação em andamento',opening:'Preparando verificação',
 expired:'O prazo da verificação terminou.',cancelled:'Verificação encerrada.',declined:'Idade não confirmada.',
 inconclusive:'Resultado inconclusivo.',mismatch:'Resultado incompatível com esta tentativa.',unavailable:'Falha ao abrir a verificação.'
};
let ageBusy=false,ageRun=0,ageReturned=0;
function agePanel(){
 const check=session.ageCheck||{phase:'idle'},current=check.phase;
 const done=!!profile(),pending=current==='pending'&&check.expires>Date.now(),opening=current==='opening'&&check.expires>Date.now();
 const info=done?ageLabel[profile().ageClass]||ageBands[band()]:ageOutcomes[!opening&&!pending&&['opening','pending'].includes(current)?'expired':current]||ageOutcomes.idle;
 return `<section class="surface avsCard">
 <div class="flex">${icon('ShieldCheck','mint')}<h3>Verificação de idade</h3></div>
 <div class="avsStatus ${done?'valid':''}"><span>${esc(t(info))}</span>${done?'<b>Verificada</b>':''}</div>
 ${done?'<p>O site usa a faixa confirmada para aplicar as regras da sua conta.</p>':
 pending||opening?`<p>${pending?'Terminou na Yoti? Confira o resultado aqui.':'Estamos preparando sua sessão. Atualize em instantes.'}</p>
 <small>Prazo local · ${new Date(check.expires).toLocaleTimeString(state.lang,{hour:'2-digit',minute:'2-digit'})}</small>
 <div class="avsActions">${pending?actionBtn('ageCheck','Conferir resultado','RotateCcw','','primary'):actionBtn('sync','Atualizar','RotateCcw')}${actionBtn('ageCancel','Encerrar tentativa','','','link')}</div>`:
 `<p>Confirme sua faixa para acessar os recursos permitidos, como o fórum e a loja.</p>
 ${session.age&&!session.restriction?`<button class="primary provider" data-do="ageStart">${icon('ScanText')}Verificar com a Yoti</button>`:
 `<div class="avsWait">${session.restriction?'Conta suspensa. Consulte a central de atendimento.':check.paused?'Novas verificações estão pausadas.':'A verificação pela Yoti ainda não está ativa.'}</div>`}
 ${staffCan('lab')||staffCan('ages')?`<div class="avsActions">${actionBtn('openAgeLab','Abrir simulador da equipe','Gauge','','link')}</div>`:''}`}
 <details><summary>Como funciona</summary>
 <p>Você usa a câmera na página da Yoti para conferir o documento e a selfie. A Alvynera usa a idade recebida para definir a faixa e não guarda imagens, data de nascimento nem a idade exata.</p>
 <p>As tentativas têm limites de segurança. Nunca envie fotos de documentos pelo chat ou fórum.</p></details>
 <details><summary>Regras por idade</summary><p>Sem verificação ou até 12 anos, o fórum e a loja ficam bloqueados. Dos 13 aos 17, as compras em moedas exigem aprovação do responsável. Pagamentos em reais e anúncios exigem 18 anos.</p></details>
 </section>`;
}
function confirmAgeStart(){
 if(!session.age||ageBusy||profile())return;
 form('Verificar com a Yoti',`<p>Você vai sair da Alvynera e terá até 15 minutos para concluir a verificação.</p>
 <ol class="avsSteps"><li>Na página da Yoti, leia as condições e confira se aceita o uso da câmera.</li>
 <li>Use seu próprio documento e tire uma selfie conforme as instruções.</li>
 <li>Volte à sua conta. A Alvynera vai conferir a resposta diretamente com a Yoti.</li></ol>
 <p>Se você tem menos de 18 anos, peça a ajuda de um responsável antes de continuar.</p>
 <small>A Alvynera guarda a faixa e registros técnicos da tentativa. Você pode cancelar e continuar no chat protegido.</small>`,
 'Continuar na Yoti',()=>ageOperation('start'));
}
async function ageOperation(action,automatic=false){
 if(ageBusy||!session.signed||profile())return;
 ageBusy=true;const run=++ageRun,account=session.vaultId;
 const valid=()=>session.signed&&account===session.vaultId&&run===ageRun;
 try{
   for(const el of document.querySelectorAll('[data-do="ageCheck"],[data-do="ageCancel"],[data-do="ageStart"]'))el.disabled=true;
   const result=await api('age',{action});
   if(!valid())return;
   if(action==='start'){
     const next=new URL(result.url);
     if(next.origin!=='https://age.yoti.com'||next.username||next.password||next.pathname!=='/'||!next.searchParams.has('sessionId'))throw Error('Link indisponível.');
     location.assign(next.href);return;
   }
   if(automatic&&result.phase==='pending'&&ageReturned<3){
     ageReturned++;
     setTimeout(()=>{if(valid()&&shopTab==='account'&&!profile())ageOperation('finish',true)},5200);
     return;
   }
   await refreshStore();
   if(valid())toast(ageOutcomes[result.phase]||'Atualize sua conta.',!['verified','pending','cancelled'].includes(result.phase));
 }catch(e){
   if(valid()){
     if(action==='start')modal.close();
     await refreshStore();toast(e.message,true);
   }
 }finally{
   ageBusy=false;
   for(const el of document.querySelectorAll('[data-do="ageCheck"],[data-do="ageCancel"],[data-do="ageStart"]'))el.disabled=false;
 }
}
function resumeAgeCheck(){
 if(!ageReturn||ageReturned)return;
 ageReturned=1;
 if(!session.signed){toast('Entre novamente para conferir a verificação.',true);return}
 if(session.pendingAge)ageOperation('finish',true);
}
function simulatedAge(years,outcome,guardian){
 const group=outcome==='verified'?ageGroup(years):'NV',adult=group==='A18';
 const teen=group==='T13'||group==='T16',community=adult||teen;
 return {group,rows:[
  ['Chat protegido','Disponível'],
  ['Ler o fórum e consultar a loja',community?'Permitido':'Bloqueado'],
  ['Publicar no fórum',adult?'Permitido':teen?guardian?'Com autorização':'Precisa de responsável':'Bloqueado'],
  ['ALV Love',adult?'Quando disponível':teen?guardian?'Proteção juvenil':'Precisa de responsável':'Bloqueado'],
  ['Comprar com moedas',adult?'Permitido':teen?guardian?'Aprovação por compra':'Precisa de responsável':'Bloqueado'],
  ['Pagamento em reais e anúncios',adult?'Quando disponíveis':'Bloqueado']
 ]};
}
function ageLab(){
 return `<section class="surface avsLab"><span class="staffKicker">TESTE LOCAL</span>
 <h2>Simulador de idade</h2>
 <p>Teste uma conta fictícia. A simulação não usa câmera, documentos ou créditos e não altera seu perfil.</p>
 <div class="avsFields">
 <label>Resultado da verificação<select id="ageOutcome">${[['verified','Confirmada'],['idle','Sem verificação'],['pending','Em andamento'],['declined','Recusada'],['inconclusive','Inconclusiva'],['expired','Expirada'],['cancelled','Cancelada'],['mismatch','Sessão incompatível'],['unavailable','Provedor indisponível']].map(([k,label])=>`<option value="${k}">${label}</option>`).join('')}</select></label>
 <label>Idade fictícia<input id="ageYears" inputmode="numeric" type="number" min="0" max="125" value="14" step="1" required></label></div>
 <div class="avsPresets" aria-label="Idades para teste">${[12,13,15,16,17,18].map(n=>`<button type="button" data-years="${n}">${n} anos</button>`).join('')}</div>
 <label class="avsGuardian"><input id="ageGuardian" type="checkbox">Responsável vinculado com permissões de publicação e personagens</label>
 <div id="agePreview" aria-live="polite"></div>
 <small>Somente regras de idade. Cotas, plano, disponibilidade e moderação continuam valendo.</small></section>`;
}
function staffAges(data){
 const totals=data.activityAge||{},sum=(...keys)=>keys.reduce((s,k)=>s+(totals[k]||0),0);
 const setup=data.setup;
 return `${staffCan('ages')?`<section class="surface avsMonitor"><div class="staffLine"><div>
 <span class="staffKicker">YOTI · VERIFICAÇÃO REAL</span><h2>${!data.provider?'Configuração pendente':data.paused?'Novas sessões pausadas':'Verificação habilitada'}</h2>
 <p>${data.pending} em andamento. A equipe não pode aprovar idades manualmente.</p></div>
 ${setup&&data.provider?`<button class="btn" id="agePause">${data.paused?'Retomar verificações':'Pausar verificações'}</button>`:''}</div>
 ${setup?`<details><summary>Configuração do servidor</summary>
 <div class="avsCheck">${[['Cadastro do site',setup.origin],['SDK ID da Yoti',setup.sdk],['Chave privada da Yoti',setup.key],['Limite de sessões por 24 h',setup.limit],['Ativação autorizada',setup.enabled]].map(([l,v])=>`<div><span>${l}</span><b>${v?(typeof v==='number'?v:'Configurado'):'Pendente'}</b></div>`).join('')}</div>
 <p>Estes indicadores mostram a configuração local. A primeira consulta real depende da liberação do modo AGE pela Yoti.</p>
 <a class="link" target="_blank" rel="noopener noreferrer" href="https://github.com/alvynerabr-creator/Alvynera-site/blob/main/contas/IDADE.md">Guia de ativação ↗</a></details>`:''}</section>`:''}
 ${ageLab()}
 ${staffCan('ages')?`<section class="surface"><h3>Verificações nas últimas 24 horas</h3><div class="staffStats">
 ${staffStat(sum(...Object.keys(totals)),'Tentativas')+staffStat(sum('verified'),'Confirmadas')+staffStat(sum('declined','inconclusive'),'Sem confirmação')+staffStat(sum('cancelled','expired'),'Canceladas ou expiradas')+staffStat(sum('unavailable'),'Falhas de serviço')+staffStat(sum('mismatch'),'Sessões incompatíveis')}</div>
 <h3>Contas com verificação</h3><div class="staffStats">${['K12','T13','T16','A18','13–16'].map(k=>staffStat(data.ages.find(r=>r.band===k)?.n||0,ageLabel[k])).join('')}</div></section>`:''}`;
}
function bindAgeLab(body,data){
 const result=body.querySelector('#ageOutcome'),years=body.querySelector('#ageYears'),guardian=body.querySelector('#ageGuardian');
 const update=()=>{
   const n=years.valueAsNumber,mode=result.value;
   const {group,rows}=simulatedAge(n,mode,guardian.checked);
   years.disabled=mode!=='verified';guardian.disabled=!['T13','T16'].includes(group);
   body.querySelectorAll('[data-years]').forEach(b=>b.setAttribute('aria-pressed',String(!years.disabled&&Number(b.dataset.years)===n)));
   const name=mode==='verified'?group==='NV'?'Informe uma idade inteira de 0 a 125 anos.':ageLabel[group]:ageOutcomes[mode];
   html(body.querySelector('#agePreview'),`<div class="avsResult"><strong>${group}</strong><span>${esc(name)}</span></div>
   <div class="avsCheck">${rows.map(([label,status])=>`<div><span>${label}</span><b class="${status==='Bloqueado'?'off':''}">${status}</b></div>`).join('')}</div>`);
 };
 result.onchange=years.oninput=guardian.onchange=update;
 body.querySelectorAll('[data-years]').forEach(b=>b.onclick=()=>{result.value='verified';years.value=b.dataset.years;update()});
 update();
 const pause=body.querySelector('#agePause');
 if(pause&&session.founder)pause.onclick=()=>confirmBox(data.paused?'Retomar verificações?':'Pausar verificações?',
  data.paused?'As próximas verificações poderão gerar custos no provedor.':'Novas tentativas serão interrompidas. As consultas já iniciadas podem terminar.',
  ()=>manage('agePause',{enabled:!data.paused}));
}

Object.assign(translations,{
 'Verificação de idade':['Age verification','Verificación de edad'],
 'Idade não verificada':['Unverified age','Edad sin verificar'],
 'Faixa confirmada':['Age range confirmed','Franja de edad confirmada'],
 'Verificada':['Verified','Verificada'],
 '13 a 15 anos':['Ages 13–15','De 13 a 15 años'],
 '16 e 17 anos':['Ages 16–17','De 16 a 17 años'],
 'O site usa a faixa confirmada para aplicar as regras da sua conta.':['The site uses your confirmed age range to apply account rules.','El sitio usa tu franja de edad confirmada para aplicar las reglas de tu cuenta.'],
 'A verificação pela Yoti ainda não está ativa.':['Yoti verification is not active yet.','La verificación con Yoti aún no está activa.'],
 'Confirme sua faixa para acessar os recursos permitidos, como o fórum e a loja.':['Confirm your age range to use eligible features such as the forum and store.','Confirma tu franja de edad para usar las funciones permitidas, como el foro y la tienda.'],
 'Verificar com a Yoti':['Verify with Yoti','Verificar con Yoti'],
 'Abrir simulador da equipe':['Open staff simulator','Abrir simulador del equipo'],
 'Preparando verificação':['Preparing verification','Preparando la verificación'],
 'Verificação em andamento':['Verification in progress','Verificación en curso'],
 'Terminou na Yoti? Confira o resultado aqui.':['Finished with Yoti? Check the result here.','¿Terminaste en Yoti? Consulta aquí el resultado.'],
 'Conferir resultado':['Check result','Consultar resultado'],
 'Encerrar tentativa':['End attempt','Finalizar intento'],
 'Encerrar verificação?':['End verification?','¿Finalizar la verificación?'],
 'O resultado desta tentativa não será usado. Você poderá iniciar outra depois.':['This result will be discarded. You can try again later.','Se descartará el resultado de este intento. Puedes volver a intentarlo más tarde.'],
 'O prazo da verificação terminou.':['Verification expired.','La verificación ha caducado.'],
 'Verificação encerrada.':['Verification ended.','Verificación finalizada.'],
 'Idade não confirmada.':['Age not confirmed.','Edad no confirmada.'],
 'Resultado inconclusivo.':['Inconclusive result.','Resultado no concluyente.'],
 'Resultado incompatível com esta tentativa.':['The result does not match this attempt.','El resultado no corresponde a este intento.'],
 'Falha ao abrir a verificação.':['Could not start verification.','No se pudo iniciar la verificación.'],
 'Novas verificações estão pausadas.':['New checks are paused.','Las verificaciones nuevas están en pausa.'],
 'Como funciona':['How it works','Cómo funciona'],
 'Você usa a câmera na página da Yoti para conferir o documento e a selfie. A Alvynera usa a idade recebida para definir a faixa e não guarda imagens, data de nascimento nem a idade exata.':['Use the camera on Yoti’s page to check your document and selfie. Alvynera uses the returned age to determine your age range. It does not store images, your birth date or your exact age.','Usa la cámara en la página de Yoti para comprobar tu documento y tu selfie. Alvynera calcula la franja de edad sin guardar imágenes, fecha de nacimiento ni edad exacta.'],
 'As tentativas têm limites de segurança. Nunca envie fotos de documentos pelo chat ou fórum.':['Security limits apply to attempts. Never post ID photos in the chat or forum.','Los intentos tienen límites de seguridad. Nunca envíes fotos de documentos por el chat o el foro.'],
 'Regras por idade':['Age rules','Reglas por edad'],
 'Sem verificação ou até 12 anos, o fórum e a loja ficam bloqueados. Dos 13 aos 17, as compras em moedas exigem aprovação do responsável. Pagamentos em reais e anúncios exigem 18 anos.':['The forum and store require verified users aged 13 or older. Coin purchases at 13–17 require guardian approval. Ads and cash payments require age 18 or older.','El foro y la tienda requieren una edad verificada de al menos 13 años. De 13 a 17 años, las compras con monedas requieren aprobación del responsable. Los anuncios y los pagos en dinero requieren 18 años.'],
 'Você vai sair da Alvynera e terá até 15 minutos para concluir a verificação.':['You will leave Alvynera and have up to 15 minutes to complete verification.','Saldrás de Alvynera y tendrás hasta 15 minutos para completar la verificación.'],
 'Na página da Yoti, leia as condições e confira se aceita o uso da câmera.':['Read the terms on the Yoti page and decide whether to allow camera access.','Lee las condiciones en la página de Yoti y decide si permites el uso de la cámara.'],
 'Use seu próprio documento e tire uma selfie conforme as instruções.':['Use your own ID and follow the selfie instructions.','Usa tu propio documento y sigue las instrucciones para tomar una selfie.'],
 'Volte à sua conta. A Alvynera vai conferir a resposta diretamente com a Yoti.':['Return to your account. Alvynera will check the result directly with Yoti.','Vuelve a tu cuenta. Alvynera consultará el resultado directamente con Yoti.'],
 'Se você tem menos de 18 anos, peça a ajuda de um responsável antes de continuar.':['If you are under 18, ask a guardian for help before continuing.','Si tienes menos de 18 años, pide ayuda a tu responsable antes de continuar.'],
 'A Alvynera guarda a faixa e registros técnicos da tentativa. Você pode cancelar e continuar no chat protegido.':['Alvynera stores the age range and technical records of the attempt. You can cancel and continue with protected chat.','Alvynera guarda la franja de edad y los registros técnicos del intento. Puedes cancelar y continuar con el chat protegido.'],
 'Continuar na Yoti':['Continue to Yoti','Continuar en Yoti'],
 'Simulador de idade':['Age simulator','Simulador de edad'],
 'Teste uma conta fictícia. A simulação não usa câmera, documentos ou créditos e não altera seu perfil.':['Test a fictional account. The simulation does not use your camera, documents or credits, or change your profile.','Prueba una cuenta ficticia. La simulación no usa cámara, documentos ni créditos y no cambia tu perfil.'],
 'Idade fictícia':['Test age','Edad ficticia'],
 'Resultado da verificação':['Verification result','Resultado de la verificación'],
 'Confirmada':['Confirmed','Confirmada'],
 'Sem verificação':['Not verified','Sin verificar'],
 'Aprovação por compra':['Approval per purchase','Aprobación por compra'],
 'Com autorização':['With permission','Con autorización'],
 'Precisa de responsável':['Guardian required','Requiere responsable'],
 'Bloqueado':['Blocked','Bloqueado'],
 'Permitido':['Allowed','Permitido'],
 'Chat protegido':['Protected chat','Chat protegido'],
 'Ler o fórum e consultar a loja':['Read the forum and browse the store','Leer el foro y consultar la tienda'],
 'Publicar no fórum':['Post on the forum','Publicar en el foro'],
 'Comprar com moedas':['Buy with coins','Comprar con monedas'],
 'Pagamento em reais e anúncios':['Cash payments and ads','Pagos en dinero y anuncios'],
 'Somente regras de idade. Cotas, plano, disponibilidade e moderação continuam valendo.':['Age rules only. Quotas, plan, availability and moderation still apply.','Solo reglas de edad. Las cuotas, el plan, la disponibilidad y la moderación siguen vigentes.']
});
