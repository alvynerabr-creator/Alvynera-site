'use strict';
// All supplied models use the same geometry for the illustration and the OBJ download.
const meshCache=new Map();
function mesh(key){
  if(meshCache.has(key))return meshCache.get(key);
  const points=[],faces=[];
  function rings(x,z,sides,layers,colors,start=0){
    let last;
    layers.forEach(([y,r],j)=>{
      const next=[];
      for(let i=0;i<(r?sides:1);i++){
        const a=i*2*Math.PI/sides+start;
        next.push(points.push([x+r*Math.cos(a),y,z+r*Math.sin(a)])-1);
      }
      if(last){
        for(let i=0;i<sides;i++){
          const k=(i+1)%sides;
          const ids=[last[i%last.length],next[i%next.length],next[k%next.length],last[k%last.length]];
          faces.push({ids:[...new Set(ids)],color:colors[j-1]});
        }
      }
      last=next;
    });
  }
  if(key==='island'){
    rings(0,0,9,[[-1.45,0],[-.63,1.18],[-.15,1.56],[.04,1.5],[.04,0]],['435183','61689b','57c597','89edb1']);
    for(const [x,z,h] of [[-.82,.04,1],[.06,-.47,1.6],[.8,.1,.95],[-.13,.59,.63]]){
      rings(x,z,7,[[.04,0],[.04,.075],[.5,.075],[.5,0]],['6e4f53','b9785e','a66c55']);
      for(let j=0;j<3;j++){
        const y=.15+h*j*.22;
        rings(x,z,7,[[y,0],[y,h*(.32-.055*j)],[y+h*.58,0]],['155459',['1c7972','25a287','3fd6a0'][j]],j*.3);
      }
    }
    for(const [x,z] of [[.59,.84],[-.83,.8],[.98,-.53]])rings(x,z,5,[[.04,0],[.08,.16],[.24,.06],[.24,0]],['8897bd','d3dcf5','e2effb']);
  }else{
    for(const [x,z,y,h,r,c] of [[0,-.23,-1.23,3.07,.65,'a699ff'],[-.87,.02,-1.01,1.98,.41,'65dcff'],[.83,.23,-.95,1.65,.51,'db95ff'],[-.17,.68,-1.04,1.32,.51,'8de9f2']]){
      rings(x,z,6,[[y,0],[y+h*.16,r],[y+h*.76,r],[y+h,0]],['6653a5',c,'e8d6ff'],x);
    }
  }
  const m={points,faces};meshCache.set(key,m);return m;
}
function objFile(key){
  const {points,faces}=mesh(key);
  return ['# Alvynera | '+key,'o '+key,...points.map(p=>'v '+p.map(n=>n.toFixed(5)).join(' ')),...faces.map(f=>'f '+f.ids.map(i=>i+1).join(' '))].join('\n')+'\n';
}
function modelSVG(key,theta=.6){
  const {points,faces}=mesh(key);
  const cos=Math.cos(theta),sin=Math.sin(theta),tilt=.31;
  const projection=points.map(([x,y,z])=>{
    const front=x*sin+z*cos;
    return [210+(x*cos-z*sin)*68,139-68*(y*Math.cos(tilt)-front*Math.sin(tilt)),front*Math.cos(tilt)+y*Math.sin(tilt)];
  });
  const polygons=faces.map(({ids,color})=>{
    const group=ids.map(i=>projection[i]);
    const [a,b,c]=group;
    const dx=b.map((v,i)=>v-a[i]),dy=c.map((v,i)=>v-a[i]);
    const [nx,ny,nz]=dx.map((_,i)=>dx[(i+1)%3]*dy[(i+2)%3]-dy[(i+1)%3]*dx[(i+2)%3]);
    const light=.78+(.52*nx+.76*ny-.35*nz)/Math.hypot(nx,ny,nz)*.4;
    const fill='rgb('+color.match(/../g).map(s=>Math.min(255,Math.round(parseInt(s,16)*light))).join(',')+')';
    return {z:group.reduce((a,p)=>a+p[2],0)/group.length,svg:`<polygon points="${group.map(p=>p.slice(0,2).map(n=>n.toFixed(2)).join(',')).join(' ')}" fill="${fill}" stroke="${fill}" stroke-width=".55"/>`};
  });
  return `<svg viewBox="0 0 420 270" class="art" aria-hidden="true"><ellipse cx="210" cy="243" rx="74" ry="9" fill="#05091e" opacity=".25"/>${polygons.sort((a,b)=>a.z-b.z).map(p=>p.svg).join('')}</svg>`
}
function poster(key,uid=key){
  const warm=key==='dunes', code=key==='studio';
  const colors=warm?['#493165','#d36081','#ffb677','#ffefb3','#c15967','#823c64','#3b234b']:code?['#142b4a','#316795','#55cda9','#d8ffdc','#27687e','#204365','#0c203d']:['#17204a','#6765bb','#e09ee6','#fff7cc','#7c61ab','#443c84','#181943'];
  const [a,b,c,s,d,e,f]=colors;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="art" viewBox="0 0 420 270" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="p${uid}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset=".8" stop-color="${c}"/></linearGradient></defs>
    <path fill="url(#p${uid})" d="M0 0H420V270H0Z"/>
    ${Array.from({length:58},(_,i)=>`<circle fill="white" opacity=".7" cx="${(i*391+7)%420}" cy="${(i*i*73+6)%140}" r="${.25+i%5*.19}"/>`).join('')}
    <circle cx="${warm?265:168}" cy="118" r="54" opacity=".12" fill="${s}"/><circle cx="${warm?265:168}" cy="118" r="44" fill="${s}"/>
    ${warm?`<path d="M0 163Q85 125 200 159T420 134V270H0" fill="${d}"/><path d="M0 138Q100 153 217 200T420 158V270H0" fill="${e}"/><path d="M0 227Q100 254 234 196T420 187V270H0" fill="${f}"/><path d="M33 244Q137 232 211 209" fill="none" stroke="${d}"/>`:
    `<path fill="${d}" d="M0 86L78 159L123 120L142 139L154 136L208 178L296 91L316 121L338 110L420 177V270H0"/><path fill="${e}" d="M0 109L96 178L140 163L204 194L249 163L271 165L365 90L420 123V270H0"/><path fill="${f}" d="M0 153L81 187L176 211L245 196L420 139V270H0"/>
    ${Array.from({length:29},(_,i)=>{const x=i<15?i*8:420-(i-15)*9,y=i<15?162+x*.4:148+(420-x)*.35;return `<path fill="${f}" transform="translate(${x} ${y}) scale(${.35+(i*17%9)/10})" d="M0 -50L-7 -31H-4L-11 -17H-7L-15 1H15L7 -17H11L4 -31H7Z"/>`}).join('')}`}
    </svg>`;
}
const catalog=[
  {key:'island',name:'Ilha suspensa',kind:'Modelos 3D',price:80,format:'OBJ',info:'Uma ilha flutuante com pinheiros e rochas. A prévia usa cores ilustrativas. O OBJ inclui a geometria sem materiais.'},
  {key:'dunes',name:'Dunas de Vênus',kind:'Ilustrações',price:35,format:'SVG',info:'Papel de parede vetorial em tons de pôr do sol. Baixe ou use como fundo do chat.'},
  {key:'studio',name:'Laboratório de código',kind:'Prompts',price:45,format:'3 prompts',info:'Três prompts para planejar, testar e revisar um projeto de programação.',prompts:[
    ['Planejar um programa','Planeje um programa em {linguagem} para {objetivo}. Divida em módulos e comece pela menor versão que funcione.'],
    ['Testar código','Crie testes de casos comuns e extremos para {função}. Mostre entradas, saídas esperadas e como executar.'],
    ['Revisar um script','Analise este código em {linguagem}. Explique os erros e mostre uma correção mínima.\n\n{código}']]},
  {key:'gems',name:'Cristais de Órion',kind:'Modelos 3D',price:65,format:'OBJ',info:'Quatro cristais facetados para cenários e jogos. A prévia usa cores ilustrativas. O OBJ inclui a geometria sem materiais.'},
  {key:'moon',name:'Serra lunar',kind:'Ilustrações',price:0,format:'SVG',info:'Uma paisagem vetorial sob a lua. Baixe ou use como fundo do chat.'},
  {key:'story',name:'Oficina de histórias',kind:'Prompts',price:30,format:'3 prompts',info:'Três prompts para criar um universo, desenvolver personagens e estruturar cenas.',prompts:[
    ['Criar um universo','Crie um mundo com base em {ideia}. Defina as regras, os conflitos e os limites.'],
    ['Construir um personagem','Crie uma ficha para {personagem} com objetivo, contradição e uma decisão difícil.'],
    ['Roteirizar uma cena','Transforme {situação} em uma cena de {gênero}. Faça o diálogo revelar um segredo.']]}
];


catalog.push(
 {key:'mentor',name:'Professor particular',kind:'Prompts',format:'1 prompt',info:'Estude um assunto por vez, com pistas e correção depois da sua resposta.',prompts:[['Professor particular','Quero estudar {assunto} no nível {nível}. Explique o conceito com um exemplo e faça uma pergunta por vez. Aguarde minha tentativa e dê uma pista antes de revelar a solução.']]},
 {key:'mapa',name:'Arquiteto de mundos',kind:'Prompts',format:'1 prompt',info:'Planeje o mapa de um jogo com regiões, pontos de interesse e rotas.',prompts:[['Arquiteto de mundos','Crie um mapa para {gênero} com a temática {tema}. Organize regiões, rotas e objetivos. Dê escala, coordenadas e uma sequência de construção começando por uma área jogável.']]},
 {key:'review',name:'Revisor de redação',kind:'Prompts',format:'1 prompt',info:'Revise argumentos e clareza com exemplos tirados da própria redação.',prompts:[['Revisor de redação','Leia minha redação sobre {tema}. Indique onde a argumentação perde clareza. Selecione três trechos para melhorar e justifique cada sugestão sem reescrever o texto inteiro.\n\n{redação}']]},
 {key:'pitch',name:'Do jogo ao protótipo',kind:'Prompts',format:'1 prompt',info:'Transforme uma ideia em um plano de testes para o primeiro protótipo.',prompts:[['Do jogo ao protótipo','Quero fazer um jogo sobre {ideia} em {engine}. Defina uma mecânica central, o menor cenário para testá-la e três critérios observáveis para melhorar o protótipo.']]}
);
for(const p of catalog){
 [p.price,p.minPlan,p.coinsOnly=false]=itemRules[p.key];
}

