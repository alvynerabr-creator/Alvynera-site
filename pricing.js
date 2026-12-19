'use strict';
// Price units are demo coins. 100 coins are the display equivalent of one real.
const plans=[
  ['Grátis',0,60,'UserRound','Chat, arquivos e biblioteca pessoal'],
  ['Bronze',5000,150,'Star','Oficina de histórias'],
  ['Prata',10000,300,'Moon','Todos os pacotes de prompts'],
  ['Ouro',50000,600,'Crown','Pacotes e ilustrações'],
  ['Platina',90000,1200,'Gem','Pacotes, ilustrações e Ilha suspensa'],
  ['Diamante',230000,2400,'Sparkles','Catálogo padrão completo']
].map(([title,price,limit,icon,bonus])=>({title,price,limit,icon,bonus}));
const itemRules={
  island:[1490,4],dunes:[390,3],studio:[690,2],gems:[990,5],moon:[0,0],story:[490,1],
  mentor:[150,0,true],mapa:[250,0,true],review:[290,2],pitch:[350,0,true]
};
const missions=[
  {id:'daily',name:'Visitar a carteira',amount:100,icon:'CalendarDays'},
  {id:'prompt',name:'Salvar um prompt pessoal',amount:40,icon:'BookMarked'},
  {id:'context',name:'Aplicar contexto no chat',amount:40,icon:'Layers'}
];
const dayKey=(ms=Date.now())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(ms);
const offerKinds=['Prompts','Modelos 3D','Ilustrações','Outros'];
const extensions=['obj','glb','gltf','fbx','stl','blend','png','webp','jpg','jpeg','pdf','txt','md','zip'];
const fileLimit=5*1024*1024;
const period=30*86400000;
function upgrade(from,until,target,ms){
  const credit=until>ms&&from?Math.floor(Math.min(1,(until-ms)/period)*plans[from].price):0;
  return Math.max(0,plans[target].price-credit);
}
