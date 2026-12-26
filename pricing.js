'use strict';
// Price units are demo coins. 100 coins are the display equivalent of one real.
const guestQuota=5;
const plans=[
  ['Grátis',0,60,'UserRound','Chat, arquivos e biblioteca pessoal'],
  ['Bronze',5000,150,'Star','Oficina de histórias'],
  ['Prata',10000,300,'Moon','Todos os pacotes de prompts'],
  ['Ouro',50000,600,'Crown','Pacotes e ilustrações'],
  ['Platina',90000,1200,'Gem','Pacotes, ilustrações e Ilha suspensa'],
  ['Diamante',230000,2400,'Sparkles','Catálogo padrão completo']
].map(([title,price,limit,icon,bonus])=>({title,price,limit,icon,bonus}));
// Labs, chat and the server share exactly the same model entitlements.
const minimumTier=[0,1,2];
const allowsModel=(tier,index)=>Number.isInteger(tier)&&!!plans[tier]&&Number.isInteger(index)&&tier>=minimumTier[index];
const itemRules={
  island:[1490,4],dunes:[390,3],studio:[690,2],gems:[990,5],moon:[0,0],story:[490,1],
  mentor:[150,0,true],mapa:[250,0,true],review:[290,2],pitch:[350,0,true]
};
const weeklyVisit={min:5,max:15,required:5};
const missions=[
  {id:'daily',name:'Visitar a carteira',amount:weeklyVisit.min,icon:'CalendarDays'},
  {id:'prompt',name:'Salvar um prompt pessoal',amount:10,icon:'BookMarked'},
  {id:'context',name:'Aplicar contexto no chat',amount:10,icon:'Layers'}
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

const ageBands={child:'Até 12 anos',teen:'13 a 16 anos',seventeen:'17 anos',adult:'18 anos ou mais'};
const quotaGoods={
  boost:{name:'Cota extra',info:'Mais 100 pontos para usar em até 30 dias.',units:100,price:490,icon:'Zap'},
  raise:{name:'Aumentar cota',info:'Mais 50 pontos por dia durante 30 dias.',units:50,price:2490,icon:'Gauge'},
  reset:{name:'Redefinir cota',info:'Recupere os pontos diários já usados. Uma vez por dia.',units:0,price:290,icon:'RotateCcw'}
};
const pulseGoal=500000;
const supportChoices=[1000,2500,5000,10000];
function rateLimit({text='',context='',history='',files=[],model=0,think=0}){
  const bytes=s=>new TextEncoder().encode(s).length;
  const textCost=Math.ceil((bytes(text)+bytes(context)+bytes(history))/1400);
  const fileCost=files.reduce((sum,f)=>sum+Math.ceil(Math.max(1,f.size)/(f.type==='text/plain'?4500:262144)),0);
  const factor=[1,1.25,1.75][model]||1, depth=[1,1,1.5,2,3][think]||1;
  return Math.ceil(Math.max(1,textCost+fileCost)*factor*depth)
}
function quotaSnapshot(rows,tier,now,base=plans[tier].limit){
  let limit=base,used=0,extra=0,demoChat=0,reset=false;
  for(const r of rows){
    if(r.expires<=now)continue;
    if(r.kind==='raise')limit+=r.units;
    if(r.kind==='boost')extra+=r.units;
    if(r.day===dayKey(now)){
      if(r.kind==='chat_demo')demoChat=1;
      if(r.kind==='debit')used+=r.units;
      if(r.kind==='reset'){used-=r.units;reset=true}
    }
  }
  return {limit,extra,demoChat,used:Math.max(0,used),left:Math.max(0,limit-Math.max(0,used))+extra,reset};
}
function resetCost(q){return Math.max(1,Math.ceil(Math.min(q.used,q.limit)*quotaGoods.reset.price/60))}

const itemNames={island:'Ilha suspensa',dunes:'Dunas de Vênus',studio:'Laboratório de código',gems:'Cristais de Órion',moon:'Serra lunar',story:'Oficina de histórias',mentor:'Professor particular',mapa:'Arquiteto de mundos',review:'Revisor de redação',pitch:'Do jogo ao protótipo'};

// O canal define a unidade do preço. Um plano concede a moldura do próprio nível.
const frameCatalog=[
 ['mare','Maré de Pérola','coins',350],
 ['sakura','Cerejeira','coins',600],
 ['orbita','Órbita Lilás','coins',950],
 ['fenix','Fênix Solar','cash',690],
 ['dragao','Dragão das Marés','cash',990],
 ['rosa','Rosa da Meia-noite','cash',1290],
 ['asas','Asas Celestes','cash',1490],
 ['bronze','Louros de Bronze','plan',0,1],
 ['prata','Lua de Prata','plan',0,2],
 ['ouro','Coroa de Ouro','plan',0,3],
 ['platina','Prisma de Platina','plan',0,4],
 ['diamante','Asas de Diamante','plan',0,5]
].map(([key,name,channel,price,tier=0],index)=>({key:'ring-'+key,name,channel,price,tier,index}));
const findFrame=key=>frameCatalog.find(f=>f.key===key);
function hasFrame(w,f,at=Date.now()){
 if(!f||!w)return false;
 return f.channel==='plan'?w.plan===f.tier&&w.expires>at:w.items.includes(f.key);
}

const economy={week:25,month:100,invite:25,visits:5,maxInvites:3,fee:10,coupon:100,uses:100};
const sellerAmount=(price,pct)=>price-Math.floor(price*pct/100);
const forumKinds={question:'Perguntas',idea:'Sugestões',issue:'Reclamações',bug:'Erros',guide:'Dicas'};
const visibilityKeys=['hide_profile','hide_topics','hide_replies','hide_rank','hide_badges'];
const forumPictureMax=1024*1024;
