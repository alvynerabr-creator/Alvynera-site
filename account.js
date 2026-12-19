'use strict';
let pulse={total:0,ranking:[]},pulseError=false,adTimer;
const profile=()=>session.profile;
const band=()=>profile()?.band;
const independence=()=>['adult','seventeen'].includes(band());
const supervised=()=>session.signed&&(!profile()||(!independence()&&!profile().guardian));
const usable=()=>session.signed&&profile()&&!supervised()&&band()!=='child';
const hasChar=()=>profile()?.characters&&state.characters!==false;
const groupPrice=(label,coins,body)=>`<div class="row"><div><b>${label}</b><small>${body}</small></div>${priceBlock({price:coins})}</div>`;
const actionBtn=(a,l,i,v='',css='btn')=>`<button type="button" class="${css}" data-do="${a}" data-v="${esc(v)}">${i?icon(i):''}${esc(t(l))}</button>`;
const openAccount=()=>actionBtn('account',session.signed?'Minha conta':'Entrar','UserRound','','btn');
const gateMessage=()=>!session.signed?'Entre em uma conta para comprar ou resgatar moedas.':!profile()?'Escolha sua faixa etária para continuar.':band()==='child'?'Compras e vendas ficam desativadas para esta faixa etária.':'Vincule uma conta responsável para continuar.';
function gate(){
  if(usable())return true;
  show('Minha conta',`<div class="content"><p>${gateMessage()}</p><div class="foot">${actionBtn('account',session.signed?'Idade e família':'Ver opções de login','UserRound','','primary')}</div></div>`);
  return false;
}
function loginPanel(){
  const link=onSite?loginLink('#conta'):external('#conta','Abrir conta online');
  return `<div class="surface providerPanel">
   <h3>Entrar na Alvynera</h3><p>Entre para usar a carteira, comprar e acompanhar seus produtos.</p>
   ${link}
   <div class="line"></div>
   ${['Google','Apple','Microsoft','Discord'].map(name=>`<button class="btn provider" disabled><b>${name}</b><small>Em breve</small></button>`).join('')}
   <small>Os logins em preparação não coletam senhas. Conversas e anexos continuam neste navegador.</small>
  </div>`;
}
function identityPage(){
  const me=profile();
  return `<div class="marketTitle"><div><h1>Minha conta</h1><p>Login, segurança e controles de família</p></div>
    ${session.signed?'<a href="/signout-with-chatgpt?return_to=%2F" class="btn" target="_top">Sair</a>':''}</div>
    <div class="accountGrid">
      <div>${!session.signed?loginPanel():!me?`<div class="surface"><h3>Qual é a sua faixa etária?</h3><p>Usamos apenas a faixa para definir permissões. Essa declaração não comprova idade. A faixa fica vinculada à conta e não pode ser trocada pelo navegador.</p>
       ${Object.entries(ageBands).map(([k,n])=>actionBtn('chooseAge',n,'ChevronRight',k,'btn provider')).join('')}</div>`:
      `<div class="surface"><div class="flex">${icon('ShieldCheck','mint')}<b>Conta conectada</b></div>
       <div class="row"><span>Faixa informada</span><b>${t(ageBands[me.band])}</b></div>
       <div class="row"><span>Assinatura</span><b>${t(planNow().title)}</b></div>
       <p>${({child:'Chat supervisionado. Sem personagens, anúncios, compras ou vendas.',teen:'Proteção reforçada. Personagens e publicação dependem de autorização. Cada compra precisa de aprovação.',seventeen:'Uso independente e personagens com proteção juvenil. Compras com moedas sem autorização familiar.',adult:'Uso independente. Controle as permissões da família e as preferências dos personagens.'})[band()]}</p>
       ${me.characters?`<div class="row"><span>Mostrar personagens</span>${actionBtn('toggleCharacters',state.characters===false?'Ativar':'Ocultar','')}</div>`:''}
       ${session.admin?actionBtn('admin','Painel administrativo','ShieldCheck','','btn provider'):''}
       </div>${familyPanel(me)}${orderList()}`}
      </div>
      <div><div class="surface"><h3>Preferências</h3>
      ${actionBtn('privacyPanel','Segurança local','ShieldCheck','','btn provider')}
      ${actionBtn('connectors','Conectores','Unlink','','btn provider')}
      ${actionBtn('limits','Cota de uso','Gauge','','btn provider')}
      ${hasChar()?actionBtn('characters','Personagens','MessageCircle','','btn provider'):''}
      ${actionBtn('pulse','Apoiar o ALV Pulse','Heart','','btn provider')}
      </div>
      ${independence()?referralPanel():''}
      <div class="surface"><h3>Idade e privacidade</h3><p>Até 12 anos, a conta é supervisionada e não tem personagens. Dos 13 aos 16, o responsável controla ações sensíveis. Aos 17, o uso é independente com proteção juvenil. Os controles são de teste e ainda dependem de verificação de idade.</p></div>
      </div>
    </div>`;
}
function familyPanel(me){
  if(band()==='seventeen')return '';
  const adult=band()==='adult';
  const children=(me.kids||[]).map(k=>`<div class="familyCard"><b>${t(ageBands[k.band])} · ${esc(k.code.slice(-6))}</b>
    ${k.waiting?`<p>Confirme o vínculo apenas se reconhecer a conta.</p><div class="foot">${actionBtn('pairNo','Recusar','',k.code)}${actionBtn('pairYes','Aceitar','',k.code,'primary')}</div>`:k.band==='teen'?`<div class="row">Personagens ${actionBtn('childAccess',k.allow_char?'Bloquear':'Permitir','',k.code+':char:'+Number(!k.allow_char))}</div>
    <div class="row">Publicação ${actionBtn('childAccess',k.allow_publish?'Bloquear':'Permitir','',k.code+':publish:'+Number(!k.allow_publish))}</div>`:'<small>Supervisão ativa</small>'}</div>`).join('');
  return `<div class="surface"><h3>Família</h3>
    ${adult?`<p>Compartilhe o código apenas com quem está sob sua responsabilidade. Vale por 15 minutos e pode ser usado uma vez.</p>${me.invite?`<code class="invite">${esc(me.invite)}</code>`:''}
    ${actionBtn('makeCode','Gerar código de família','ShieldCheck','','btn provider')}${children}`:
    `<p>${me.guardian?'Conta responsável vinculada.':me.requested?'Aguardando confirmação do responsável.':'Peça ao responsável que gere o código em Minha conta → Família.'}</p>
    <small>Identificação do perfil · ${esc(me.code.slice(-6))}</small>
    ${me.guardian?'':actionBtn('pair','Vincular responsável','ShieldCheck','','btn provider')}`}
    ${me.requests.map(r=>`<div class="familyCard"><b data-raw>${esc(r.title)}</b> ${coinTag(r.cost)}
    ${r.state==='approved'?'<p>Aprovado. Volte ao item para confirmar.</p>':adult?`<div class="foot">${actionBtn('deny','Recusar','',r.id)}${actionBtn('allow','Autorizar uma vez','',r.id,'primary')}</div>`:'<p>Aguardando aprovação.</p>'}</div>`).join('')}
    ${actionBtn('sync','Atualizar','RotateCcw','','link')}
    </div>`;
}
function referralPanel(){
  const code=profile().code;
  return `<div class="surface"><h3>Indicar amigos</h3><p>Convide uma nova conta independente. Cada um recebe 100 moedas de teste quando a pessoa resgatar uma missão de prompt ou contexto. Até 10 indicações premiadas por dia.</p>
  <code class="invite">${esc(code)}</code>${actionBtn('copyInvite','Copiar link de convite','Copy','','btn provider')}
  ${!profile().referred?actionBtn('useInvite','Usar convite nos primeiros 7 dias','Ticket','','btn provider'):'<p>Convite registrado.</p>'}</div>`;
}
function orderList(){
  return !session.receipts?.length?'':`<div class="surface"><h3>Pedidos em reais</h3>${session.receipts.map(x=>`<div class="row"><span data-raw>${esc(x.title)}<small>${reais(x.cents)}</small></span>${x.state==='paid'?'Confirmado':actionBtn('verify','Conferir','',x.id)}</div>`).join('')}</div>`;
}
function connectorPanel(){
  show('Conectores',`<div class="content"><p>Você decide o que anexar a cada conversa.</p>
    <div class="row"><span>Arquivos do dispositivo<small>Disponível · escolha manual</small></span>${actionBtn('localFile','Selecionar','Paperclip')}</div>
    <div class="row"><span>Outras conversas<small>Escolha trechos salvos</small></span>${actionBtn('myClips','Escolher','Layers')}</div>
    ${['Google Drive','GitHub','OneDrive','Dropbox','Discord'].map(k=>`<div class="row"><span>${k}</span><small>Em breve</small></div>`).join('')}</div>`)
}


function costPreview(){
  const history=(current?.messages||[]).slice(-8).map(x=>x.text).join('\n');
  return rateLimit({text:msg.value,context:contextText(contextNow()),history,files,model:state.model,think:state.think})
}
function meter(){
  const el=$('#usageMeter');if(!el||!state.store)return;
  const visible=!!(msg.value.trim()||files.length);
  el.hidden=!visible;if(!visible)return;
  const amount=costPreview();
  el.classList.toggle('over',amount>remaining());
  el.textContent=t('Estimativa')+' · '+num(amount)+' '+t(amount===1?'ponto':'pontos')+' · '+t('Offline, sem desconto');
}
const activeQuota=()=>session.wallet?.quota||{limit:60,used:0,left:60,extra:0,reset:false};
function limitPage(){
  const q=activeQuota();
  return `<div class="marketTitle"><div><h1>Cota de uso</h1><p>Pontos por dia · renovação à meia-noite de Brasília</p></div></div>
    <div class="balance"><div><span>Disponíveis hoje</span><h2>${num(q.left)} / ${num(q.limit+q.extra)} ${t('pontos')}</h2></div><span>${num(q.extra)} ${t('pontos extras')}</span></div>
    <div class="notice">${icon('Info')}<span>A IA está offline. A estimativa não desconta pontos. Com a cota cheia, a redefinição fica bloqueada.</span></div>
    <div class="plansGrid extras">${Object.entries(quotaGoods).map(([k,p])=>{
      const unavailable=k==='reset'&&(!q.used||q.reset)||k==='raise'&&q.limit>=planNow().limit+250;
      return `<article class="planBox"><div class="flex">${icon(p.icon)}<h3>${p.name}</h3></div>
      <p>${p.info}</p><div class="spacer"></div>${k==='reset'&&unavailable?'<small>Preço de referência para 60 pontos</small>':''}
      ${priceBlock({price:k==='reset'&&!unavailable?resetCost(q):p.price})}
      ${unavailable?`<button class="btn" disabled>${k==='reset'?(q.reset?'Já redefinida':'Cota cheia'):'Limite atingido'}</button>`:actionBtn('quotaBuy','Escolher pagamento','ShoppingBag',k,'primary')}</article>`
    }).join('')}</div>
    <div class="surface explain"><h3>Como calculamos</h3>
    <p>Uma pergunta curta no Pulse pode custar 1 ponto. O cálculo soma o texto, o contexto, as últimas oito mensagens e o tamanho dos anexos. A cada 1.400 bytes de texto, conte mais um bloco. O modelo e o raciocínio multiplicam a estimativa.</p>
    <div class="row"><span>Pulse ×1 · Dawn ×1,25 · Zenith ×1,75</span></div><div class="row"><span>Automático e Faísca ×1 · Raio ×1,5 · Aurora ×2 · Eclipse ×3</span></div>
    <small>Exemplo com 7.000 bytes de texto, sem anexos ou histórico. Pulse com Faísca custa 5 pontos. Zenith com Eclipse custa 27 pontos.</small></div>`;
}
function pulsePage(){
  const pct=Math.min(100,100*pulse.total/pulseGoal);
  return `<div class="marketTitle"><div><h1>ALV Pulse <em>0.1</em></h1><p>Primeira meta para pesquisar e testar um modelo próprio da Alvynera.</p></div></div>
   <div class="surface progressPulse"><div class="row"><b>${reais(pulse.total)} de ${reais(pulseGoal)}</b><b class="mint">${pct.toLocaleString('pt-BR',{maximumFractionDigits:2})}%</b></div>
    <progress value="${Math.min(pulse.total,pulseGoal)}" max="${pulseGoal}"></progress>
    <small>Somente apoios confirmados em reais entram na meta e no ranking. As moedas ficam de fora.</small>
    <div class="foot">${supportChoices.map(v=>actionBtn('contribute',reais(v),'Heart',v)).join('')}</div>
    ${!session.payments?'<small>Pagamentos em reais ainda indisponíveis.</small>':''}
   </div>
   <div class="surface"><h3>Ranking de apoiadores</h3>
     <table class="ranking"><thead><tr><th>Posição</th><th>Apoiador</th><th>Apoio em reais</th></tr></thead>
      <tbody>${pulse.ranking.map((row,i)=>`<tr><td>${i+1}º</td><td data-raw>${esc(row.alias)}</td><td>${reais(row.cents)}</td></tr>`).join('')||`<tr><td colspan="3">${pulseError?'Não foi possível atualizar os dados.':'Ainda não há apoios públicos confirmados.'}</td></tr>`}</tbody></table>
    <small>O nome só aparece com autorização. Apoios anônimos contam para a meta.</small>
   </div>`;
}
function payChoice({sku,title,cost,only=false,creator=false,credit=0}){
  if(!gate())return;
  const help=profile().requests.find(r=>r.sku===sku&&r.cost===cost),support=sku.startsWith('support:');
  const need=band()==='teen'&&cost>0;
  const enough=wallet().balance>=cost,ask=need&&help?.state!=='approved';
  const cash=session.payments&&band()==='adult'&&!creator;
  const brlReason=creator?'Repasses para criadores ainda não estão conectados.':band()!=='adult'?'Pagamento real restrito a adultos.':'Aguardando conexão do provedor de pagamentos.';
  show('Forma de pagamento',`<div class="content">
    <h3 data-raw>${esc(title)}</h3>
    ${credit?`<div class="row"><span>Crédito pelo tempo restante</span>${coinTag(credit)}</div>`:''}
    ${sku.startsWith('plan:')?'<small>Válido por 30 dias. Sem renovação automática.</small>':''}
    ${!only&&cost?`<div class="payChoice"><div><b>Dinheiro · ${reais(cost)}</b><small>${cash?'Pagamento único em página segura.':brlReason}</small></div>
      <button class="btn" id="payCash" ${cash?'':'disabled'}>${cash?'Pagar em reais':'Indisponível'}</button></div>`:''}
    ${support?'<label>Apelido público opcional<input id="publicAlias" maxlength="24" placeholder="Deixe vazio para apoiar anonimamente"></label>':
    `<div class="payChoice"><div><b>${cost?coinTag(cost):t('Grátis')}</b><small>Saldo · ${num(wallet().balance)} ${t('moedas')}</small>
      ${!enough?`<small>Faltam ${num(cost-wallet().balance)} moedas.</small>`:ask?'<small>Autorização familiar necessária para esta compra.</small>':'<small>Sem cobrança em reais.</small>'}</div>
      ${!enough?actionBtn('wallet','Ganhar moedas','Coins'):`<button class="primary" id="payCoins" ${ask&&help?'disabled':''}>${ask?(help?'Aguardando':'Pedir autorização'):(cost?'Usar moedas':'Obter')}</button>`}</div>`}
      </div>`);
  if($('#payCash'))$('#payCash').onclick=()=>confirmPayment('cash');
  if($('#payCoins'))$('#payCoins').onclick=()=>confirmPayment(ask?'request':'coins');
  function confirmPayment(mode){
    const alias=$('#publicAlias')?.value.trim()||'';
    const cashMode=mode==='cash',req=mode==='request';
    form(req?'Pedir autorização':'Confirmar compra',`<div class="row"><b data-raw>${esc(title)}</b>${cashMode?reais(cost):coinTag(cost)}</div>
       <p>${req?'Seu responsável poderá aprovar uma vez dentro de 24 horas. Nenhuma moeda será descontada agora.':cashMode?'Você vai para o checkout em reais. A compra só será liberada após confirmação.':'Somente o saldo de moedas será usado.'}</p>
       ${alias?`<p>Apelido no ranking · <span data-raw>${esc(alias)}</span></p>`:''}`,req?'Solicitar':'Confirmar',async()=>{
      try{
        const result=await api(req?'request':cashMode?'order':'event',{sku,cost,public:!!alias,alias});
        if(cashMode){if(result.url?.startsWith('https://checkout.stripe.com/'))location.assign(result.url);return}
        modal.close();previewQuota=null;
        await refreshStore();render();toast(req?'Pedido enviado ao responsável.':'Compra confirmada.');
        if(!req&&sku.startsWith('buy:'))detailsOf(product(sku.slice(4)));
      }catch(err){toast(err.message,true)}
    });
  }
}
function adPanel(){
  if(!gate()||band()!=='adult')return;
  const done=wallet().ledger.some(x=>x.ref==='ad:'+dayKey());
  show('Anúncio recompensado',`<div class="content">
   <div class="houseAd">${logo}<h2>Conheça o ALV Pulse</h2><p id="adLine">Campanha interna da Alvynera · 30 segundos</p></div>
   <progress id="adTime" value="0" max="30"></progress><small>Campanha de teste sem receita publicitária. Até 15 moedas por dia. A contagem pausa ao sair da aba.</small>
   <div class="foot"><button id="adPlay" class="primary" ${done?'disabled':''}>${done?'Recebido':'Assistir por 30 s'}</button></div></div>`);
  const b=$('#adPlay');
  b.onclick=async()=>{
    b.disabled=true;
    try{
      const {ticket}=await api('ad',{start:true});
      let n=0;clearInterval(adTimer);
      adTimer=setInterval(async()=>{
        if(!modal.open||!b.isConnected){clearInterval(adTimer);return}
        if(document.hidden)return;
        n++;$('#adTime').value=n;b.textContent=(30-n)+' s';
        $('#adLine').textContent=['O primeiro projeto independente da Alvynera.','A meta inicial financia pesquisa e testes.','Acompanhe o progresso em Apoiar o ALV Pulse.'][Math.min(2,Math.floor(n/10))];
        if(n>=30){
          clearInterval(adTimer);try{await api('ad',{ticket});modal.close();await refreshStore();toast('15 moedas recebidas.')}catch(err){toast(err.message,true)}
        }
      },1000);
    }catch(e){b.disabled=false;toast(e.message,true)}
  };
}


async function mutateProfile(path,payload){
  try{await api(path,payload);modal.close();await refreshStore();render();toast('Conta atualizada.')}catch(e){toast(e.message,true)}
}
function extrasAction(a,v){
  switch(a){
    case 'account':case 'limits':case 'pulse':enterShop(a);break;
    case 'privacyPanel':settingsPage(1);break;
    case 'characters':if(hasChar())show('Personagens',`<div class="content"><p>ALV Love está em preparação.</p><div class="row"><span>Proteção</span><b>${band()==='teen'?'Reforçada':band()==='seventeen'?'Juvenil':'Padrão'}</b></div></div>`);break;
    case 'toggleCharacters':state.characters=state.characters===false;save();render();break;
    case 'connectors':connectorPanel();break;
    case 'localFile':modal.close();exitShop();app.classList.remove('open');choose(false);break;
    case 'myClips':exitShop();app.classList.remove('open');contextEditor();break;
    case 'internalAd':adPanel();break;
    case 'quotaBuy':{const q=quotaGoods[v];payChoice({sku:'quota:'+v,title:q.name,cost:v==='reset'?resetCost(activeQuota()):q.price});break}
    case 'contribute':payChoice({sku:'support:'+v,title:'Apoio ao ALV Pulse',cost:Number(v)});break;
    case 'verify':mutateProfile('verify',{id:v});break;
    case 'chooseAge':form('Confirmar faixa etária',`<h3>${t(ageBands[v])}</h3><p>Você não poderá alterar a faixa pelo navegador. Confirme que selecionou a opção correta.</p>`,'Confirmar',()=>mutateProfile('age',{band:v}));break;
    case 'makeCode':mutateProfile('family',{action:'invite'});break;
    case 'pair':case 'useInvite':{
      const family=a==='pair',ref=new URLSearchParams(location.search).get('ref')||localStorage.getItem('alvynera-invite')||'';
      form(family?'Vincular responsável':'Usar convite',`<label>${family?'Código do responsável':'Código de indicação'}<input type="text" autofocus required name="code" maxlength="16" minlength="16" value="${family?'':esc(ref.slice(0,16))}"></label>`,'Confirmar',d=>mutateProfile(family?'family':'refer',{action:'pair',code:d.get('code').trim()}));break
    }
    case 'pairNo':case 'pairYes':mutateProfile('family',{action:'pairDecision',decision:a==='pairYes',code:v});break;
    case 'childAccess':{const [code,access,val]=v.split(':');mutateProfile('family',{action:'access',code,access,decision:val==='1'});break}
    case 'allow':case 'deny':mutateProfile('family',{action:'authorize',code:v,decision:a==='allow'});break;
    case 'copyInvite':{
      const link=siteOrigin+'/?ref='+profile().code+'#conta';
      const fallback=()=>show('Indicar amigos',`<div class="content"><textarea readonly>${esc(link)}</textarea></div>`);
      if(!navigator.clipboard)fallback();else navigator.clipboard.writeText(link).then(()=>toast('Convite copiado.'),fallback);break
    }
    default:return false
  }
  return true
}
function initReferral(){
  const params=new URLSearchParams(location.search),ref=params.get('ref'),receipt=params.get('receipt');
  if(ref&&/^[a-f0-9]{16}$/.test(ref))try{localStorage.setItem('alvynera-invite',ref)}catch{}
  if(onSite&&receipt&&/^[a-f0-9]{32}$/.test(receipt)){
    history.replaceState(null,'','/#conta');
    mutateProfile('verify',{id:receipt});
  }
}

