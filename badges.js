'use strict';
const myBadges=()=>session.honors?.badges||{earned:{},local:{}};
const badgeArt=b=>`<span role="img" aria-label="${esc(t(b.name))}" class="badgeArt ba${b.slot}"></span>`;
function badgeStrip(){
 if(!session.signed)return '';
 const entries=badgeList.filter(b=>myBadges().earned[b.id]);
 return entries.length?`<div class="badgeStrip">${entries.map(badgeArt).join('')}</div>`:'';
}
function badgeInput(){
 const s=profileStats();
 return Object.fromEntries(['prompts','stars','capsules'].map(k=>[k,Math.min(s[k],constellationOne[k])]));
}
function badgesPage(){
 const {earned,local}=myBadges(),stats={...session.honors?.stats,...local};
 const count=badgeList.filter(b=>earned[b.id]).length;
 const changed=Object.entries(badgeInput()).some(([k,n])=>n>(local[k]||0));
 return `<div class="marketTitle"><div><h1>Insígnias</h1><p>As insígnias da primeira edição continuam na conta quando novas conquistas chegam.</p></div>
 <b class="badgeTotal">${count} / ${badgeList.length}</b></div>
 <section class="badgeShelf">${badgeList.map(b=>{
   const date=earned[b.id],n=date?b.target:badgeCount(b,stats);
   return `<article class="badgeCard ${date?'collected':'locked'}">
     ${badgeArt(b)}<div><h3>${esc(t(b.name))}</h3><p>${esc(t(b.hint))}</p>
     ${date?`<div class="mint flex">${icon('Check')}<span>${t('Obtida em')} ${dateString(date)}</span></div>`:
       `<div class="badgeProgress"><progress aria-label="${esc(t(b.name))}" value="${n}" max="${b.target}"></progress><b>${n} / ${b.target}</b></div>`}
     </div></article>`;
 }).join('')}</section>
 <div class="surface badgeSync"><div><h3>Progresso do aparelho</h3><p>Sincronize apenas as contagens de prompts, favoritos e cápsulas. Os textos ficam no aparelho.</p></div>
 ${actionBtn('syncBadges',changed?'Sincronizar contagens':'Atualizar coleção','CloudUpload','','btn')}</div>`;
}
async function syncCollection(button){
 if(isGuest()||button.disabled)return;
 button.disabled=true;
 const before=myBadges().earned,userId=session.vaultId;
 try{
  const result=await api('badges',badgeInput());
  if(!session.signed||session.vaultId!==userId)return;
  session.honors=result.honors;
  const added=badgeList.filter(b=>!before[b.id]&&myBadges().earned[b.id]);
  toast(added.length?t('Nova insígnia')+' · '+added.map(x=>t(x.name)).join(', '):t('Coleção atualizada.'));
  if(shopTab==='badges'||shopTab==='account')shopView();
 }catch(e){toast(e.message,true)}finally{button.disabled=false}
}

function testPlans(){
 if(!staffCan('lab'))return;
 const options=rows=>rows.map((label,i)=>`<option value="${i}">${esc(t(label))}</option>`).join('');
 form('Testar assinatura',`<p>Simulação isolada. O plano, o saldo e a cota da conta ficam intactos.</p>
 <label>Assinatura<select name="tier">${options(plans.map(p=>p.title))}</select></label>
 <label>Modelo<select name="model">${options(models.map(m=>'ALV '+m[0]))}</select></label>
 <label>Raciocínio<select name="think">${options(thought.map(m=>m[0]))}</select></label>
 <label>Tamanho do pedido em bytes<input name="bytes" type="number" step="1" min="1" max="100000" required value="2800"></label>
 <div id="labResult" aria-live="polite"></div>`,'Simular',async d=>{
   const out=$('#labResult');
   try{
    const v=await api('simulate',Object.fromEntries(['tier','model','think','bytes'].map(k=>[k,Number(d.get(k))])));
    if(!staffCan('lab')||$('#labResult')!==out)return;
    const p=plans[v.tier],f=findFrame(v.frame);
    html(out,`<div class="labHeader">${f?frameArt(f):logo}<div><h3>${esc(t(p.title))} · ${reais(p.price)}</h3>${coinTag(p.price)}
     <p>${esc(t(p.bonus))}</p>${f?`<small>${esc(t(f.name))}</small>`:''}</div></div>
     <div class="row"><span>Cota diária</span><b>${v.limit}</b></div>
     ${v.included===false?'':`<div class="row"><span>Custo estimado</span><b>${v.cost}</b></div>`}
     <p class="planModels">${planModels(v.tier)}</p>
     ${v.included===false?'<p>'+t('Modelo indisponível neste plano.')+' '+tierLabel(Number(d.get('model')))+'.</p>':v.allowed?`<div class="row"><span>Cota restante</span><b>${v.left}</b></div>`:'<p>O pedido ultrapassa a cota do plano.</p>'}
     <p>${v.items.map(k=>esc(t(product(k)?.name||k))).join(' · ')}</p>`);
    out.scrollIntoView?.({block:'nearest'});
   }catch(e){toast(e.message,true)}
 });
}
