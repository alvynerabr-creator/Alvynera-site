// Local provider simulation only. No credentials or remote calls.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import gateway from './gateway.mjs';
import {generateKeyPairSync,sign,createHash} from 'node:crypto';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const origin='https://auth.invalid',env={ALV_ACCOUNT_ORIGIN:origin,GOOGLE_CLIENT_ID:'fixture.invalid',GOOGLE_CLIENT_SECRET:crypto.randomUUID(),ALV_GATEWAY_SECRET:crypto.randomUUID()+crypto.randomUUID(),
 AUTH:{prepare(q){return {bind(...v){const s=db.prepare(q);return {run:()=>s.run(...v),first:()=>s.get(...v),all:()=>({results:s.all(...v)})}}}},batch:stmts=>stmts.map(s=>s.run())}};
const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...publicKey.export({format:'jwk'}),use:'sig',kid:'test',alg:'RS256'};
const target=(p,cookie='',other={})=>gateway.fetch(new Request(origin+p,{headers:{cookie,origin,'x-alvynera':'1','content-type':'application/json',...other},method:p.includes('logout')||other.body?'POST':'GET',body:other.body}),env);
const body=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
const originalFetch=globalThis.fetch;
let params,claims={},apiCalls=[];
globalThis.fetch=async(url,opts)=>{
 assert.equal(opts.redirect,'manual');
 if(String(url)==='https://www.googleapis.com/oauth2/v3/certs')return Response.json({keys:[jwk]});
 if(String(url)==='https://oauth2.googleapis.com/token'){
   assert.equal(createHash('sha256').update(opts.body.get('code_verifier')).digest('base64url'),params.get('code_challenge'));
   const iat=Math.floor(Date.now()/1000);
   const signed=body({kid:'test',alg:'RS256'})+'.'+body({iss:'https://accounts.google.com',sub:'fixture',aud:env.GOOGLE_CLIENT_ID,iat,exp:iat+600,nonce:params.get('nonce'),email_verified:true,email:'test@example.invalid',...claims});
   return Response.json({id_token:signed+'.'+sign('sha256',Buffer.from(signed),privateKey).toString('base64url')});
 }
 if(url.pathname==='/')return new Response('Alvynera');
 if(url.pathname==='/api/config')return Response.redirect('https://other.invalid/',307);
 assert.equal(url.pathname,'/api/me');assert(!opts.headers.has('cookie'));
 apiCalls.push(opts.headers);return Response.json({ok:true});
};
function cookies(r){return r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ')}
async function login(remember=true,patch={},previous=''){
 claims=patch;
 const begin=await target('/auth/google?remember='+(remember?'1':'0'));
 assert.equal(begin.status,303);
 params=new URL(begin.headers.get('location')).searchParams;
 assert.equal(params.get('scope'),'openid email');
 assert.equal(params.get('redirect_uri'),origin+'/auth/google/return');
 const path='/auth/google/return?code=fixture&state='+params.get('state');
 assert.match((await target(path)).headers.get('location'),/failed/);
 assert.match((await target(path+'&code=ambiguous',cookies(begin))).headers.get('location'),/failed/);
 const back=await target(path,cookies(begin)+(previous?'; '+previous:''),{'sec-fetch-site':'cross-site'});
 assert.match((await target(path,cookies(begin))).headers.get('location'),/failed/);
 if(Object.keys(patch).length){assert.match(back.headers.get('location'),/failed/);return}
 assert.equal(back.headers.get('location'),'/#conta');
 const cookie=back.headers.getSetCookie().find(s=>s.startsWith('__Host-alv-session='));
 assert.match(cookie,/; Secure; HttpOnly; SameSite=Lax/);
 assert.equal(cookie.includes('Max-Age=2592000'),remember);
 const browser=back.headers.getSetCookie().find(s=>s.startsWith('__Host-alv-browser='));
 assert.match(browser,/; Secure; HttpOnly; SameSite=Lax; Max-Age=15552000/);
 return cookie.split(';')[0]+'; '+browser.split(';')[0];
}
try{
 const setup=async (path,settings)=>gateway.fetch(new Request(origin+path),settings);
 const pending={...env,GOOGLE_CLIENT_SECRET:undefined};
 assert.deepEqual(await (await setup('/auth/ready',pending)).json(),{ready:false});
 assert.deepEqual(await (await setup('/auth/ready',env)).json(),{ready:true});
 assert.equal(await (await target('/')).text(),'Alvynera');
 const refused=await target('/api/config');
 assert.equal(refused.status,503);
 assert.equal(refused.headers.has('location'),false);
 assert.equal((await setup('/auth/google/return',pending)).status,503);
 assert.equal((await setup('/auth/google',pending)).headers.has('location'),false);
 assert.equal((await setup('/auth/ready',{...env,AUTH:null})).status,503);
 await login(true,{aud:'invalid'});await login(true,{email_verified:false});await login(true,{nonce:'wrong'});await login(true,{exp:1});
 const a=await login(),b=await login(false);
 const read=async token=>{
   await target('/api/me',token,{'x-alv-sub':'untrusted','x-alv-gateway':'untrusted'});return apiCalls.at(-1).get('x-alv-sub')
 };
 assert.equal(await read(''),null);assert.equal(await read(a),'fixture');
 assert.equal(await read(a),'fixture');assert.equal(await read(b),'fixture');
 assert.equal((await target('/api/logout',a,{origin:'https://other.invalid'})).status,403);
 assert.equal((await target('/api/logout-all',a,{'sec-fetch-site':'cross-site'})).status,403);
 assert.equal((await target('/api/devices',a,{'sec-fetch-site':'same-site'})).status,403);
 assert.equal((await target('/api/devices',a,{body:'{}'})).status,400);
 assert.equal((await target('/api/devices',a,{body:' '.repeat(1025)})).status,413);
 assert.equal((await target('/api/devices',a,{'content-type':'text/plain',body:'{}'})).status,415);
 assert.equal((await target('/api/event','',{body:'{}'})).status,401);
 assert.equal(await read(a+'; '+b),null);
 const devices=await target('/api/devices',a,{'sec-fetch-site':'same-origin'});
 assert.match(devices.headers.get('cache-control'),/no-store/);
 assert.equal(devices.headers.get('cross-origin-resource-policy'),'same-origin');
 const list=(await devices.json()).entries;
 assert.equal(list.filter(x=>x.active).length,2);assert.equal(list.filter(x=>x.current).length,1);
 const extra=await login();await target('/api/devices',extra,{body:JSON.stringify({id:list.find(x=>x.current).id})});
 assert.equal(await read(a),null);assert.equal(await read(extra),'fixture');
 await target('/api/logout',a);assert.equal(await read(a),null);assert.equal(await read(b),'fixture');
 const c=await login();await target('/api/logout-all',b);
 assert.equal(await read(c),null);assert.equal(await read(b),null);
 const paired=await login();
 const visit=await target('/api/me',paired,{'x-alv-device':'browser-supplied'});
 assert.equal(visit.status,200);
 const device=apiCalls.at(-1).get('x-alv-device');
 assert.match(device,/^[A-Za-z0-9_-]{43}$/);
 assert.equal(await read(paired.split(';')[0]),null);
 assert.equal(await read(paired.split(';')[0]+'; '+b.split('; ')[1]),null);
 const again=await login(true,{},paired);
 assert.equal(await read(again),'fixture');
 assert.equal(apiCalls.at(-1).get('x-alv-device'),device);
 assert.equal(await read(paired),null);
 const d=await login();db.exec('UPDATE logins SET expires=0');assert.equal(await read(d),null);
 console.log('OK: Google simulation, PKCE, nonce, expiry, claims, session persistence, rejection of untrusted headers, local/global logout.');
}finally{globalThis.fetch=originalFetch}


// Test the mobile helper in a local DOM fixture. Never print a generated value.
{
 const {runInNewContext}=await import('node:vm');
 const html=readFileSync(new URL('./configurar.html',import.meta.url),'utf8');
 const nodes=new Map([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],{value:'',textContent:'',addEventListener(name,fn){this[name]=fn}}]));
 const node=id=>nodes.get(id);
 const events={};
 const win={crypto,isSecureContext:true,addEventListener:(name,fn)=>events[name]=fn};
 win.top=win.self=win;
 let copied;
 runInNewContext(readFileSync(new URL('./configurar.js',import.meta.url),'utf8'),{
   document:{getElementById:node},window:win,navigator:{clipboard:{writeText:async t=>copied=t}},
   crypto,btoa,URL,clearTimeout(){},setTimeout(){}
 });
 for(const bad of ['https://contas.seudominio.com','http://foo.org','https://alvynerabr-creator.github.io','https://user@foo.org','https://foo.org/path']){
   node('origin').value=bad;node('origin').input();assert(node('result').hidden);
 }
 node('origin').value='https://login.example.edu/';node('origin').input();await node('copyUri').onclick();
 assert.equal(copied,'https://login.example.edu/auth/google/return');
 node('generate').onclick();await node('copySecret').onclick();
 assert(/^[A-Za-z0-9_-]{43}$/.test(copied));assert.equal(node('key').type,'password');
 events.pagehide();assert.equal(node('key').value,'');
 node('generate').onclick();assert(node('key').value!==copied);
 node('clear').onclick();assert(node('keyArea').hidden);
 console.log('OK: OAuth helper, URI, local secret format, copy and clear.');
}
