'use strict';
// Display levels never decide access. The server evaluates this same allowlist for each request.
const alvClasses={FND:['Fundador',7],DEV:['Desenvolvedor',6],MGR:['Gerente',5],CRD:['Coordenador',4],SUP:['Supervisor',3],ADM:['Administrador',2],MOD:['Moderador',1],USR:['Usuário',0]};
const alvModules={lab:'Laboratório de planos',health:'Indicadores técnicos',forum:'Moderação do fórum',market:'Revisão de produtos',reports:'Denúncias da loja',incidents:'Monitor de atividade',ages:'Verificações em números'};
const alvDivisions={
 'Desenvolvimento':['Inteligência artificial','Front-end','Back-end','Cibersegurança','Infraestrutura','Dados','Pesquisa','Qualidade','Integrações'],
 'Administração':['Segurança administrativa','Economia','Comunidade','Comercial','Atendimento','Confiança e segurança','Auditoria']
};
function eligibleTools(role,department,division,environment){
 if(!Object.hasOwn(alvDivisions,department)||!alvDivisions[department].includes(division))return [];
 if(department==='Desenvolvimento'){
   if(role!=='DEV')return [];
   const list=['lab'];
   if(environment==='live'&&division!=='Qualidade'){
     list.push('health');
     if(['Cibersegurança','Infraestrutura'].includes(division))list.push('incidents');
   }
   return list;
 }
 if(environment!=='live'||!['MOD','ADM','SUP','CRD','MGR'].includes(role))return [];
 if(division==='Comunidade')return role==='MOD'?['forum']:['forum','incidents'];
 if(division==='Comercial')return role==='MOD'?['reports']:['reports','market'];
 if(role==='MOD')return [];
 if(division==='Confiança e segurança')return ['ages'];
 if(['Segurança administrativa','Auditoria'].includes(division))return ['incidents'];
 return [];
}
function forumRisk(active,posts,similarity,peak=0,baseline=0){
 const rate=posts/Math.max(1,active);
 const level=rate>=40?5:rate>=20?4:rate>=8?3:rate>=4?2:rate>=2?1:0;
 const repetition=posts<5?0:similarity>=90?4:similarity>=70?3:similarity>=50?2:0;
 const burst=baseline>0&&posts>=15&&posts>baseline*6?2:0;
 const concentrated=peak>=40?5:peak>=12?4:peak>=6?2:0;
 return Math.min(5,Math.max(level,concentrated,burst,repetition)+(repetition&&level>=2?1:0));
}
const riskNames=['Normal','Observação','Defesa','Contenção','Bloqueio parcial','Emergência'];
const ideaStages={received:'Recebida',review:'Em análise',approved:'Aprovada',planned:'Planejada',building:'Em desenvolvimento',shipped:'Implementada',rejected:'Rejeitada'};

function ageGroup(years){
 if(!Number.isInteger(years)||years<0||years>125)return 'NV';
 return years<13?'K12':years<16?'T13':years<18?'T16':'A18';
}
