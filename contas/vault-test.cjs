const assert=require('node:assert/strict'),vm=require('node:vm');
let stored;
const storage={open(){
 const req={result:{transaction(){
  const tx={abort(){tx.onabort()},objectStore(){return {
    get(){const read={result:stored};queueMicrotask(()=>read.onsuccess());return read},
    put(v){stored=v;queueMicrotask(()=>tx.oncomplete())}
  }}};
  return tx;
 }}};
 queueMicrotask(()=>req.onsuccess());return req;
}};
const create=()=>vm.runInNewContext(require('node:fs').readFileSync('vault.js','utf8')+'\nVault',{indexedDB:storage,TextEncoder,TextDecoder,structuredClone,crypto:require('node:crypto').webcrypto});
(async()=>{
 let v=create(),data={name:'teste',messages:['hello','estudo']};
 assert.equal(await v.open(),null);
 await v.save(data);assert.equal(stored.plain.name,'teste');
 const another=create();await another.open();
 await v.save(data,'temporary-example-123');
 assert(!stored.plain);assert(stored.cipher);await assert.rejects(another.save(data));
 v=create();assert.equal(await v.open(),'locked');
 await assert.rejects(v.open('incorrect'));assert.deepEqual(JSON.stringify(await v.open('temporary-example-123')),JSON.stringify(data));
 await v.verify('temporary-example-123');await assert.rejects(v.verify('incorrect'));
 await v.save(data,'next-example-456');
 await assert.rejects(create().open('temporary-example-123'));
 assert.equal((await create().open('next-example-456')).name,data.name);
 await v.save(data,'');assert.equal((await create().open()).name,data.name);
 console.log('Vault OK: create, encrypt, protect against stale tab, lock, verify, change password, decrypt');
})()
