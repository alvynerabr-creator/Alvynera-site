'use strict';
let vaultUser='';
const snapshotLimit=12*1024*1024;
function storagePage(){
 return `<div class="hubGrid"><div>${card('Backup protegido',`<p>Guarde uma cópia criptografada das conversas salvas, espaços, anexos, prompts, memórias e cápsulas. A cópia não inclui saldo, credenciais ou conversas temporárias.</p>
 <div class="toolActions">${toolsBtn('snapshotSave','Baixar backup','Download','','primary')}${toolsBtn('snapshotRead','Restaurar arquivo','Upload')}</div>
 <small>Limite de 12 MB por arquivo. A restauração preserva as conversas existentes.</small>`,'Archive')}
 ${card('Histórico neste navegador',`${toggle('history','Salvar novas conversas','Desative para iniciar conversas temporárias.')}
 ${line('Conversas salvas',String(state.chats.length))}
 ${line('Exportar dados','O arquivo JSON inclui os anexos e não tem senha.',toolsBtn('export','Exportar','Download'))}
 ${toolsBtn('clearChats','Excluir todo o histórico','Trash2','','btn danger')}`,'History')}</div>
 <div>${card('Sincronizar aparelhos',`<p>A sincronização é manual. Envie a cópia protegida em um aparelho e importe no outro com a mesma conta e a senha do backup.</p>
 ${session.signed?`<div class="toolActions">${toolsBtn('cloudSave','Enviar cópia','CloudUpload')}${toolsBtn('cloudRead','Importar cópia','FileDown')}</div>
 ${session.backupAt?line('Última cópia',new Date(session.backupAt).toLocaleString(state.lang),btn('cloudDrop','Trash2','Excluir cópia online','icon danger')):emptyNote('Sem cópia online.') }`:openAccount()}`,'Globe')}
 ${card('Acesso e privacidade',`<p>O histórico pertence ao perfil deste aparelho. A senha do backup não pode ser recuperada.</p>`,'LockKeyhole')}</div></div>`
}
function packWorkspace(){
 const {chats,spaces,prompts,memories,capsules}=state;
 return {version:1,chats,spaces,prompts,memories,capsules};
}
const toB64=arr=>{let s='';for(let i=0;i<arr.length;i+=16384)s+=String.fromCharCode(...arr.subarray(i,i+16384));return btoa(s)};
const fromB64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
async function createCopy(value,pass){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const raw=new TextEncoder().encode(JSON.stringify(value));
 if(raw.length>snapshotLimit*.74)throw Error('A cópia excede 12 MB.');
 const key=await Vault.derive(pass,salt);
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw);
 return JSON.stringify({version:1,salt:toB64(salt),iv:toB64(iv),cipher:toB64(new Uint8Array(cipher))});
}
async function openCopy(s,pass){
 if(typeof s!=='string'||s.length>snapshotLimit)throw Error();
 const data=JSON.parse(s),salt=fromB64(data.salt),iv=fromB64(data.iv);
 if(data.version!==1||salt.length!==16||iv.length!==12)throw Error();
 const key=await Vault.derive(pass,salt);
 const decrypted=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,fromB64(data.cipher));
 return validateCopy(JSON.parse(new TextDecoder().decode(decrypted)));
}
// Only import known data types, never executable markup, links, wallet fields or credentials.
function validateCopy(obj){
 const check=b=>{if(!b)throw Error('Arquivo inválido.')};
 const txt=(s,max=120000)=>{check(typeof s==='string'&&s.length<=max);return s};
 const ident=s=>{check(typeof s==='string'&&/^[a-zA-Z0-9_-]{1,90}$/.test(s)&&!Object.hasOwn(Object.prototype,s));return s};
 const stamp=n=>Number.isSafeInteger(n)&&n>0&&n<=8640000000000000?n:0;
 const note=ctx=>({note:txt(ctx?.note||'',220000),clips:(ctx?.clips||[]).slice(0,8).map(c=>({key:txt(c.key,140),title:txt(c.title,160),text:txt(c.text,20000)}))});
 const file=f=>{
   const data=txt(f.data,snapshotLimit);check(/^data:[\w./;+_=-]*;base64,[a-zA-Z0-9+/=]*$/.test(data));
   return {name:txt(f.name,512),type:txt(f.type,180),size:stamp(f.size),data,index:txt(f.index||'',100000)}
 };
 check(obj.version===1);
 const spaces=obj.spaces.map(x=>({id:ident(x.id),title:txt(x.title,140),initial:!!x.initial,c:[0,1,2,3,4].includes(x.c)?x.c:0}));
 const chats=obj.chats.map(c=>({id:ident(c.id),title:txt(c.title,140),at:stamp(c.at),parent:c.parent?ident(c.parent):'',space:c.space?ident(c.space):'',pin:!!c.pin,context:note(c.context),
  messages:c.messages.map(m=>{
   check([0,1,2].includes(m.model)&&[0,1,2,3,4].includes(m.think));
   const edits=m.edits?.map(s=>txt(s,20000));
   return {text:txt(m.text,20000),context:txt(m.context||'',220000),files:m.files.map(file),edits,rev:edits?.[m.rev]!==undefined&&Number.isInteger(m.rev)?m.rev:0,star:stamp(m.star),at:stamp(m.at),model:m.model,think:m.think}
  })}));
 const entries=xs=>xs.map(x=>({id:ident(x.id),name:txt(x.name,200),text:txt(x.text,24000)}));
 const memories=obj.memories.map(m=>{
   check(/^(global|(chat|space|character):[a-zA-Z0-9_-]{1,90})$/.test(m.target));
   return {id:ident(m.id),text:txt(m.text,1200),target:m.target,character:txt(m.character||'',48),enabled:false}
 });
 return {spaces,chats,memories,prompts:entries(obj.prompts),capsules:entries(obj.capsules)};
}
function mergeWorkspace(local,copy){
 const result={...local};
 for(const key of ['chats','memories','spaces','capsules','prompts']){
  const seen=new Map(local[key].map(x=>[x.id,x]));
  for(const obj of copy[key]){
   const previous=seen.get(obj.id);
   if(!previous)seen.set(obj.id,obj);
   else if(key==='chats'&&obj.at>previous.at){
    const alternative='restored-'+obj.id.slice(-36)+'-'+obj.at;
    if(!seen.has(alternative))seen.set(alternative,{...obj,id:alternative,parent:previous.id,title:obj.title.slice(0,80)+' · cópia'});
   }else if(['prompts','memories','capsules'].includes(key)&&obj.text!==previous.text&&![...seen.values()].some(x=>x.text===obj.text))seen.set('new'+seen.size,{...obj,id:id()});
  }
  result[key]=Array.from(seen.values())
 }
 return result;
}
function copyDialog(mode,source){
 const read=mode==='read',cloud=mode==='cloud',rev=session.backupRev||0;
 form(read?'Restaurar backup':cloud?'Enviar cópia':'Baixar backup',`<p>${t(read?'Os dados serão mesclados. Memórias importadas começam pausadas.':cloud?'A nova cópia substituirá a anterior na nuvem.':'Escolha uma senha exclusiva e guarde-a em um lugar seguro.')}</p>
 ${Vault.protected()&&!read?'<label>Senha local<input type="password" name="old" autocomplete="off" required></label>':''}
 <label>Senha do backup<input name="pass" type="password" minlength="12" maxlength="160" required autocomplete="off"></label>
 ${read?'':'<label>Repetir senha<input name="again" type="password" minlength="12" maxlength="160" required autocomplete="off"></label>'}`,read?'Restaurar':cloud?'Enviar cópia':'Baixar',async d=>{
   const pass=d.get('pass');
   if(!read&&(pass!==d.get('again')||pass.trim().length<12))return toast('Use a mesma senha de pelo menos 12 caracteres.',true);
   if(!read&&Vault.protected())try{await Vault.verify(d.get('old'))}catch{return toast('Senha incorreta.',true)}
   try{
    if(read){
     const copy=await openCopy(source,pass),next=mergeWorkspace(state,copy);
     if(!storageOK)throw Error();
     capturePeaks(false,next);await Vault.save(next);state=next;modal.close();render();toast('Cópia restaurada.');return;
    }
    const blob=await createCopy(packWorkspace(),pass);
    if(cloud){
      await api('backup',{action:'save',blob,rev});modal.close();await refreshStore();toast('Cópia salva.');return;
    }
    const url=URL.createObjectURL(new Blob([blob],{type:'application/json'}));
    download('alvynera-'+dayKey()+'.alv',url);setTimeout(()=>URL.revokeObjectURL(url),5000);modal.close();
   }catch(e){toast(read?'Falha ao restaurar. Confira senha, arquivo e espaço disponível.':e.message,true)}
 });
}
function dataAction(a){
 switch(a){
 case 'snapshotSave':copyDialog('save');break;
 case 'snapshotRead':{
  const input=document.createElement('input');input.type='file';input.accept='.alv,application/json';
  input.onchange=async()=>{const f=input.files[0];if(f&&f.size<=snapshotLimit)copyDialog('read',await f.text());else toast('Limite de 12 MB.',true)};
  input.click();break
 }
 case 'cloudSave':if(gate())copyDialog('cloud');break;
 case 'cloudRead':if(gate())api('backup').then(x=>copyDialog('read',x.blob)).catch(e=>toast(e.message,true));break;
 case 'cloudDrop':confirmBox('Excluir cópia online?','Os dados deste navegador serão mantidos.',()=>mutateProfile('backup',{action:'remove',rev:session.backupRev}));break;

 default:return false
 }
 return true;
}
async function bindVault(){
 if(onSite){
  try{session=await api('me')}catch{
   // A temporary network failure must not send a returning user to OAuth.
   accountError=true;
  }
 }
 if(!session.signed||!session.vaultId){
  if(session.signed)accountError=true;
  session={signed:false};vaultUser='';return;
 }
 vaultUser=session.vaultId;Vault.select(vaultUser);
 armSessionTimer();
}
function forgetSession(){
 refreshCount++;session={signed:false};app.hidden=true;modal.close();clearTimeout(draftTimer);clearTimeout(sessionTimer);location.replace(location.pathname+'?out='+Date.now());
}
