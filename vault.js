// One atomic, optionally encrypted snapshot per browser. No credentials or API keys.
const Vault = (() => {
  let db;
  const connect = () => db ??= new Promise((resolve,reject)=>{
    const req=indexedDB.open("alvynera-browser",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("local");
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
  let slot="state",key=null, salt=null, revision=0, queue=Promise.resolve();
  const enc=new TextEncoder();
  const get=async()=>{
    const conn=await connect();
    return new Promise((resolve,reject)=>{
      const read=conn.transaction("local").objectStore("local").get(slot);
      read.onsuccess=()=>resolve(read.result);
      read.onerror=()=>reject(read.error);
    });
  };
  const put=async data=>{
    const conn=await connect();
    return new Promise((resolve,reject)=>{
      const tx=conn.transaction("local","readwrite"), store=tx.objectStore("local");
      const old=store.get(slot);
      old.onsuccess=()=>{
        if((old.result?.revision||0)!==revision){tx.abort();return}
        store.put({...data,revision:revision+1},slot);
      };
      tx.oncomplete=()=>{revision++;resolve()};
      tx.onabort=()=>reject(tx.error||Error('conflict'));
    });
  };
  async function derive(pass,s){
    const material=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},material,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  async function open(pass){
    const saved=await get();
    revision=saved?.revision||0;
    if(!saved?.salt)return saved?.plain??null;
    if(!pass)return 'locked';
    const candidate=await derive(pass,saved.salt);
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:saved.iv},candidate,saved.cipher);
    key=candidate;salt=saved.salt;
    return JSON.parse(new TextDecoder().decode(raw));
  }
  function save(state,newPass){
    const snapshot=structuredClone(state);
    const task=queue.then(async()=>{
      let nextKey=key,nextSalt=salt;
      if(newPass!==undefined){
        nextSalt=newPass?crypto.getRandomValues(new Uint8Array(16)):null;
        nextKey=newPass?await derive(newPass,nextSalt):null;
      }
      if(nextKey){
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},nextKey,enc.encode(JSON.stringify(snapshot)));
        await put({salt:nextSalt,iv,cipher});
      }else await put({plain:snapshot});
      key=nextKey;salt=nextSalt;
    });
    queue=task.catch(()=>{});
    return task;
  }
  async function verify(pass){
    const saved=await get();
    if(saved.revision!==revision)throw Error('conflict');
    const trial=await derive(pass,saved.salt);
    await crypto.subtle.decrypt({name:'AES-GCM',iv:saved.iv},trial,saved.cipher);
  }
  async function erase(){
    await queue;
    const conn=await connect();
    await new Promise((resolve,reject)=>{
      const tx=conn.transaction('local','readwrite');
      tx.objectStore('local').delete(slot);
      tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
    });
  }
  function select(uid){slot=uid?'profile:'+uid:'state';key=null;salt=null;revision=0}
  return {select,derive,erase,open,verify,save,protected:()=>!!key,ready:()=>queue};
})();
