'use strict';
const ageOutcomes={
 verified:'Faixa confirmada',idle:'Idade não verificada',pending:'Verificação em andamento',opening:'Preparando verificação',
 expired:'O prazo da verificação terminou.',cancelled:'Verificação encerrada.',declined:'Idade não confirmada.',
 inconclusive:'Resultado inconclusivo.',mismatch:'Resultado incompatível com esta tentativa.',unavailable:'Falha ao abrir a verificação.'
};
function agePanel(){
 const done=!!profile(),info=done?ageLabel[profile().ageClass]||ageBands[band()]:ageOutcomes.idle;
 return `<section class="surface avsCard">
 <div class="flex">${icon('ShieldCheck','mint')}<h3>Verificação de idade</h3></div>
 <div class="avsStatus ${done?'valid':''}"><span>${esc(t(info))}</span>${done?'<b>Verificada</b>':''}</div>
 <p>${t(done?'O site usa a faixa confirmada para aplicar as regras da sua conta.':'Novas verificações estão indisponíveis. Você pode aumentar a cota grátis sem verificar a idade.')}</p>
 <details><summary>Regras por idade</summary><p>Sem verificação ou até 12 anos, o fórum e a loja ficam bloqueados. Dos 13 aos 17, as compras em moedas exigem aprovação do responsável. Anúncios opcionais exigem 16 anos e contatos confirmados. Pagamentos em reais, missões e pesquisas exigem 18 anos.</p></details>
 </section>`;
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
  ['Pagamento em reais',adult?'Quando disponíveis':'Bloqueado'],
  ['Anúncios opcionais',adult||group==='T16'?'Exige contatos confirmados':'Bloqueado']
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
 return `${ageLab()}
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
}

Object.assign(translations,{
 'Novas verificações estão indisponíveis. Você pode aumentar a cota grátis sem verificar a idade.':['New age checks are unavailable. You can increase your free quota without verifying your age.','No hay nuevas verificaciones disponibles. Puedes aumentar tu cuota gratuita sin verificar tu edad.'],
 'Verificação de idade':['Age verification','Verificación de edad'],
 'Idade não verificada':['Unverified age','Edad sin verificar'],
 'Faixa confirmada':['Age range confirmed','Franja de edad confirmada'],
 'Verificada':['Verified','Verificada'],
 '13 a 15 anos':['Ages 13–15','De 13 a 15 años'],
 '16 e 17 anos':['Ages 16–17','De 16 a 17 años'],
 'O site usa a faixa confirmada para aplicar as regras da sua conta.':['The site uses your confirmed age range to apply account rules.','El sitio usa tu franja de edad confirmada para aplicar las reglas de tu cuenta.'],
 'Regras por idade':['Age rules','Reglas por edad'],
 'Sem verificação ou até 12 anos, o fórum e a loja ficam bloqueados. Dos 13 aos 17, as compras em moedas exigem aprovação do responsável. Anúncios opcionais exigem 16 anos e contatos confirmados. Pagamentos em reais, missões e pesquisas exigem 18 anos.':['The forum and store require verified users aged 13 or older. Coin purchases at 13–17 require guardian approval. Optional ads require age 16+ and confirmed contacts. Cash payments, missions and surveys require age 18+.','El foro y la tienda requieren una edad verificada de al menos 13 años. De 13 a 17 años, las compras con monedas requieren aprobación del responsable. Los anuncios opcionales requieren 16 años y contactos confirmados. Los pagos en dinero, las misiones y las encuestas requieren 18 años.'],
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
