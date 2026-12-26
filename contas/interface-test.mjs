// Simulate public and private origins separately, without OAuth credentials.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const source=[...read('index.html').matchAll(/<script src="([^?"]+)/g)].map(m=>read(m[1])).join('\n');
const host='https://accounts.invalid';
const pages='https://alvynerabr-creator.github.io/Alvynera-site/';
const noop=()=>{};
async function openPage(url,storage=new Map()){
  const nodes=new Map(),events={},requests=[],changes=[];
  function get(key){
    if(!nodes.has(key))nodes.set(key,{
      value:'',innerHTML:'',dataset:{},style:{removeProperty:noop},classList:{toggle:noop,remove:noop,add:noop},
      setAttribute:noop,addEventListener:noop,querySelectorAll:()=>[],matches:()=>false,focus:noop,
      replaceChildren(){this.innerHTML=''},close(){this.open=false},showModal(){this.open=true}
    });
    return nodes.get(key);
  }
  const document={documentElement:{dataset:{}},querySelector:get,querySelectorAll:()=>[],addEventListener:(key,fn)=>{events[key]=fn}};
  const location=Object.assign(new URL(url),{replace:v=>changes.push(v),assign:v=>changes.push(v),reload:()=>changes.push('reload')});
  const history={replaceState(a,b,v){location.hash=v.startsWith('#')?v:''}};
  const mock={me:{signed:false}};
  const fetch=async(path,opts)=>{
    const key=new URL(path,location).pathname.slice(5);
    requests.push(key);
    if(key==='me')assert.equal(opts.credentials,'same-origin');
    if(key==='me'&&mock.me instanceof Error)throw mock.me;
    const result={config:{host,access:true},me:mock.me,pulse:{total:0,ranking:[]},catalog:{products:[]}}[key];
    return result?Response.json(result):Response.json({error:'unauthorized'},{status:401});
  };
  const ctx=vm.createContext({document,location,history,fetch,URL,URLSearchParams,structuredClone,crypto,TextEncoder,TextDecoder,FormData,
    setTimeout:noop,setInterval:noop,clearTimeout:noop,requestAnimationFrame:noop,matchMedia:()=>({matches:false}),
    window:{matchMedia:()=>({matches:false}),addEventListener:noop},innerWidth:360,
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
  const run=js=>vm.runInContext(js,ctx);
  const click=(action,value='')=>events.click({target:{closest:()=>({dataset:{do:action,v:value}})}});
  await run(source);
  await new Promise(resolve=>setImmediate(resolve));
  return {run,get,changes,requests,mock,click};
}
const storage=new Map();
const entry=await openPage(pages,storage);
assert.deepEqual(entry.changes,[]);
assert(entry.get('#starts').hidden);
assert.equal(entry.get('#starts').innerHTML,'');
assert.equal(entry.run('activeQuota().left'),5);
assert.equal(entry.run('activeQuota().limit'),5);
assert.doesNotMatch(entry.get('#top').innerHTML,/data-do="(explore|backChat)"/);
await entry.click('login');
assert.equal(entry.changes.at(-1),host+'/#entrar');
assert.deepEqual([...storage.entries()],[['alv-use-account','1']]);
const returning=await openPage(pages,storage);
assert.equal(returning.changes.at(-1),host+'/');
assert(!returning.requests.includes('me'));
const account=await openPage(host+'/#entrar');
assert.match(account.get('#market').innerHTML,/rememberMe/);
assert.doesNotMatch(account.get('#market').innerHTML,/data-do="microsoft"/);
account.run('config.microsoft=true;shopView()');
const panel=account.get('#market').innerHTML;
assert.doesNotMatch(account.get('#top').innerHTML,/data-do="(explore|login)"|<nav/);
assert.match(account.get('#top').innerHTML,/data-do="backChat"/);
assert.match(panel,/data-do="google"[^>]*><svg[^>]+aria-hidden="true"[^>]*><path fill="#4285F4"/);
assert.match(panel,/data-do="microsoft"[^>]*><svg[^>]+aria-hidden="true"[^>]*><path fill="#f25022"/);
assert(panel.includes('href="'+host+'/auth/entrar"'));
account.get('#rememberMe').checked=true;
await account.click('microsoft');
assert.equal(account.changes.pop(),host+'/auth/microsoft?remember=1');
await account.click('google');
assert.equal(account.changes.pop(),host+'/auth/google?remember=1');
account.get('#rememberMe').checked=false;
await account.click('google');
assert.equal(account.changes.pop(),host+'/auth/google');
await account.click('microsoft');
assert.equal(account.changes.pop(),host+'/auth/microsoft');
const member={signed:true,vaultId:'a',expires:Date.now()+3600000,profile:{band:'adult',characters:true,requests:[]},
 wallet:{items:[],ledger:[],plan:5,expires:Date.now()+60000,quota:{limit:2400,left:2399,extra:0}}};
const {run,get,click,mock,changes}=account;
mock.me=member;
await run('refreshStore()');
assert.equal(changes.pop(),'reload');
await run("bindVault().then(()=>{state.history=true;state.model=2;state.store={};start()})");
await new Promise(resolve=>setImmediate(resolve));
assert.equal(run('shopTab'),'');
assert.equal(run('state.model'),0);
assert(!get('#starts').hidden);
assert.match(get('#starts').innerHTML,/data-do="start"/);
assert.match(get('#top').innerHTML,/ALV Pulse 0\.0/);
assert.doesNotMatch(get('#top').innerHTML,/Dawn|Zenith|quota/);
assert.match(get('#side').innerHTML,/Procurar chat[\s\S]*Biblioteca[\s\S]*Explorar[\s\S]*id="quota"/);
assert.doesNotMatch(get('#side').innerHTML,/data-do="(finance|forum|pulse|market|characters)"/);
await click('explore');
for(const action of ['forum','pulse','finance','market','characters','frames'])assert(get('#market').innerHTML.includes('data-do="'+action+'"'));
await click('profile');
assert.match(get('#market').innerHTML,/Editar perfil/);
assert.doesNotMatch(get('#market').innerHTML,/Comprar|Pagamento|R\$|data-do="(market|finance|wallet|plans|buyFrame)"/);
get('#msg').value='texto em edição';
await click('hub','prefs');
for(const id of ['#stage','#top','#side'])assert(get(id).hidden);
await click('backChat');
for(const id of ['#stage','#top','#side'])assert(!get(id).hidden);
assert.equal(get('#msg').value,'texto em edição');
run('current={messages:[{model:2,think:0,text:"histórico",files:[]}]};renderTurns()');
assert.match(get('#thread').innerHTML,/histórico/);
assert.doesNotMatch(get('#thread').innerHTML,/Zenith/);
for(const reply of [member,Error('offline'),{}]){
  mock.me=reply;
  await assert.rejects(run("api('denied')"),/unauthorized/);
  assert(run('session.signed'));
  assert.deepEqual(changes,[]);
}
mock.me={signed:false};
await assert.rejects(run("api('denied')"),/unauthorized/);
assert.equal(run('session.signed'),false);
assert.match(changes.pop(),/^\/\?out=/);
console.log('OK: navigation, profile, drafts, old model IDs, Google opt-in, first-party session recovery and revocation.');
