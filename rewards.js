'use strict';
// Shared catalog. Goals are cumulative counts, except support amounts in BRL cents.
const achievementTracks=[
 {id:'prompts',name:'Oficina de prompts',icon:'Feather',local:true,goals:[1,3,5,10,20,35,50],hint:'Guarde prompts pessoais na sua biblioteca.',rewards:{1:'author',7:'weaver'}},
 {id:'stars',name:'Céu estrelado',icon:'Star',local:true,goals:[1,3,10,25,50,100,200],hint:'Marque mensagens como favoritas em conversas salvas.',rewards:{3:'stargazer'}},
 {id:'capsules',name:'Cápsulas de contexto',icon:'Layers',local:true,goals:[1,2,4,6,10,15,20],hint:'Crie cápsulas para reutilizar instruções entre conversas.'},
 {id:'coins',name:'Moedas acumuladas',icon:'Coins',goals:[100,500,1000,2500,5000,10000,25000],hint:'Acumule moedas em recompensas e vendas. Gastar não reduz o total.',rewards:{2:'miner',7:'alchemist'}},
 {id:'tasks',name:'Missões concluídas',icon:'ClipboardCheck',goals:[1,5,15,30,60,150,300],hint:'Conclua missões financiadas. O progresso anterior foi mantido.',rewards:{4:'pioneer'}},
 {id:'days',name:'Dias de presença',icon:'CalendarDays',goals:[1,3,7,15,30,90,180],hint:'Participações patrocinadas em dias diferentes contam junto com as visitas anteriores.',rewards:{5:'lunar'}},
 {id:'invites',name:'Convites aceitos',icon:'Gift',goals:[1,2,3,5,10,15,25],hint:'Convites anteriores continuam registrados. Novos convites não geram moedas.'},
 {id:'products',name:'Criações na loja',icon:'Store',goals:[1,2,5,10,20,35,50],hint:'Tenha produtos aprovados e disponíveis na loja.',rewards:{1:'maker',6:'vision'}},
 {id:'support',name:'Apoio ao ALV Pulse',icon:'Heart',goals:[1000,2500,5000,10000,20000,35000,50000],hint:'Somente apoios confirmados em reais, inclusive anônimos. Estornos deixam de contar.',rewards:{1:'spark'}}
];
const pulsePlaces=[
 {lo:1,hi:1,key:'polar',place:'1º lugar'},
 {lo:2,hi:3,key:'nova',place:'2º e 3º lugares'},
 {lo:4,hi:10,key:'orbit',place:'4º ao 10º lugar'},
 {lo:11,hi:20,key:'ally',place:'11º ao 20º lugar'}
];
const titleList=[
 ['voyager','Viajante','Rocket'],['sky','Entre Estrelas','Stars'],
 ['author','Pena de Luz','Feather'],['weaver','Tecelão de Mundos','Globe'],
 ['stargazer','Astrônomo','Star'],['miner','Garimpeiro','Coins'],
 ['alchemist','Alquimista','Sparkles'],['pioneer','Desbravador','Mountain'],
 ['lunar','Guardião da Lua','Moon'],['maker','Artista da Casa','Brush'],
 ['vision','Visionário','Eye'],['spark','Faísca do Pulse','Zap'],
 ['polar','Estrela Polar','Crown'],['nova','Supernova','Sun'],
 ['orbit','Órbita de Honra','Orbit'],['ally','Aliado do Pulse','Heart']
].map(([key,name,icon])=>{
 const track=achievementTracks.find(a=>Object.values(a.rewards||{}).includes(key));
 const level=track?Number(Object.keys(track.rewards).find(n=>track.rewards[n]===key)):0;
 const rank=pulsePlaces.find(p=>p.key===key);
 return {key,name,icon,track,level,rank,starter:['voyager','sky'].includes(key),special:!!rank||['weaver','alchemist','vision','spark'].includes(key)};
});
const getHonor=key=>titleList.find(a=>a.key===key);
const placeHonor=place=>pulsePlaces.find(p=>place>=p.lo&&place<=p.hi)?.key||'';
const milestoneLevel=(track,stats)=>track.goals.filter(goal=>(stats[track.id]||0)>=goal).length;
function earnedHonor(title,stats){
 if(!title)return false;
 if(title.starter)return true;
 if(title.rank)return placeHonor(stats.place)===title.key;
 return !!title.track&&milestoneLevel(title.track,stats)>=title.level;
}

// Edition 1 is immutable. Add a separate edition for future sets of challenges.
const constellationOne={prompts:50,stars:200,capsules:20,coins:25000,tasks:300,days:180,invites:25,products:50,support:50000};
const badgeList=[
 {id:'atlas-01',name:'Atlas de Alvynera',slot:0,hint:'Chegue ao nível VII nas 9 trilhas da primeira edição, incluindo R$ 500 em apoio confirmado ao ALV Pulse.',target:9},
 {id:'treasure-01',name:'Tesouro de Jade',slot:1,hint:'Acumule 500 moedas em ganhos e vendas.',track:'coins',target:500},
 {id:'quill-01',name:'Pena de Ametista',slot:2,hint:'Guarde 5 prompts pessoais e sincronize a contagem.',track:'prompts',target:5},
 {id:'night-01',name:'Sete Luas',slot:3,hint:'Complete atividades patrocinadas em 7 dias diferentes. Visitas anteriores contam.',track:'days',target:7}
];
function badgeCount(b,stats){
 const n=b.track?stats[b.track]:Object.entries(constellationOne).filter(([k,goal])=>stats[k]>=goal).length;
 return Math.min(n||0,b.target);
}
