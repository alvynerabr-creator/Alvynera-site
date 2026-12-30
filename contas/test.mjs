// Local provider simulation only. No credentials or remote calls.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import gateway from './gateway.mjs';
import {plans,areas,phoneDestination} from './contacts.mjs';
import {totp} from './access.mjs';
import {deliverCode,mailReady,mailLanguage} from './mail.mjs';
import {renderMail} from './mail-design.mjs';
import {registerHooks} from 'node:module';
import {generateKeyPairSync,sign,createHash} from 'node:crypto';
// Node 24 fixture for the Worker-only socket. No external connections.
const smtpHooks=registerHooks({resolve(name,ctx,next){
 if(name==='cloudflare:sockets')return {shortCircuit:true,url:'data:text/javascript,export const connect=(...args)=>globalThis.smtpFixture(...args)'};
 return next(name,ctx);
}});
const gmail={ALV_GMAIL_USER:'fixture@gmail.com',ALV_GMAIL_APP_PASSWORD:'abcd efgh ijkl mnop'};
const smtp={commands:[],connections:0,closes:0,rejectAt:0,failure:'',target:null};
globalThis.smtpFixture=(address,options)=>{
 smtp.target={address,options};smtp.connections++;smtp.commands=[];
 let stream;
 const reply=text=>{
  const bytes=new TextEncoder().encode(text+'\r\n');
  stream.enqueue(bytes.slice(0,2));stream.enqueue(bytes.slice(2));
 };
 const readable=new ReadableStream({start(c){stream=c;reply('220 smtp.gmail.com ready')}});
 const writable=new WritableStream({write(bytes){
  const command=new TextDecoder().decode(bytes);
  const n=smtp.commands.push(command);
  const replies=['250-smtp.gmail.com\r\n250-AUTH PLAIN LOGIN\r\n250 OK','235 accepted','250 OK','250 OK','354 go','250 queued','221 bye'];
  if(n===smtp.rejectAt&&smtp.failure==='EOF')return stream.close();
  reply(n===smtp.rejectAt?smtp.failure:replies[n-1]);
 }});
 return {readable,writable,opened:Promise.resolve(),closed:Promise.resolve(),async close(){smtp.closes++}};
};
const readMail=(kind='plain')=>{
 const part=smtp.commands[5].split('Content-Type: text/'+kind+'; charset=UTF-8')[1];
 return Buffer.from(part.split('\r\n\r\n')[1].split('\r\n--')[0],'base64').toString('utf8');
};
{
 assert.equal(mailLanguage(new Headers({'Accept-Language':'es-MX,en;q=0.8'})),'es');
 assert.equal(mailLanguage(new Headers({'Accept-Language':'fr,en-GB;q=0.8,es;q=0'})),'en');
 assert.equal(mailLanguage(new Headers({'Accept-Language':'es','x-alv-language':'pt-BR'})),'pt-BR');
 assert.equal(mailLanguage(new Headers({'x-alv-language':'__proto__'})),'pt-BR');
 for(const [region,key] of [['zh-Hans-CN','zh-CN'],['ar-EG','ar'],['ru-RU','ru']]){
   assert.equal(mailLanguage(new Headers({'Accept-Language':region})),key);
   assert.equal(mailLanguage(new Headers({'x-alv-language':key,'Accept-Language':'en'})),key);
 }
 for(const [locale,clue] of [['zh-CN','验证码 5 分钟内有效'],['ru','Код действует 5 минут'],['ar','الرمز صالح لمدة 5 دقائق'],['pt-BR','Válido por 5 minutos'],['es','Válido durante 5 minutos'],['en','Valid for 5 minutes']]){
   const titles=new Set();
   for(const purpose of ['contact','login','enable','change','notice']){
     const {html,text,subject,attachments}=renderMail(purpose,locale,'012345');
     titles.add(subject);
     assert(!subject.includes('012345'));
     assert(html.includes('<html lang="'+locale+'"'+(locale==='ar'?' dir="rtl"':'')+'>'));
     assert.doesNotMatch(html,/<script|onclick|https?:|href=|<form/i);
     assert.equal(attachments.length,purpose==='notice'?2:3);
     for(const a of attachments){
       assert(html.includes('cid:'+a.content_id));
       assert.equal(Buffer.from(a.content,'base64').toString('hex',0,8),'89504e470d0a1a0a');
     }
     if(purpose==='notice')assert(!text.includes('012345')&&!html.includes('012345'));
     else{
       assert(text.includes(clue)&&html.includes(clue));
       assert.equal(html.split('>012345<').length,2);
       assert.equal(text.split('012345').length,2);
     }
   }
   assert.equal(titles.size,5);
 }
 assert.throws(()=>renderMail('contact','en','<html>'));
 console.log('OK: localized sign-in, email confirmation, second factor, change and notice templates.');
}
{
 const fallback={RESEND_API_KEY:'fixture',ALV_EMAIL_FROM:'onboarding@resend.dev'};
 const both={...fallback,...gmail};
 const oldFetch=globalThis.fetch;
 let httpCalls=0;
 globalThis.fetch=async()=>{httpCalls++;throw Error()};
 try{
  assert(mailReady(gmail)&&mailReady(both)&&mailReady(fallback));
  assert(!mailReady({...both,ALV_GMAIL_APP_PASSWORD:'bad'}));
  assert(!mailReady({...gmail,ALV_GMAIL_USER:'from@example.invalid'}));
  for(const address of ['to@example.invalid\r\nBcc:bad@example.invalid','two@a.invalid,more@b.invalid','a\0b@example.invalid','bad..one@example.invalid']){
   assert.notEqual(await deliverCode(both,address,'012345',true),'sent');
  }
  assert.equal(smtp.connections,0);
  const send=()=>deliverCode(both,'to+tag@example.invalid','012345',true);
  assert.equal(await send(),'sent');
  assert.deepEqual(smtp.target,{address:{hostname:'smtp.gmail.com',port:465},options:{secureTransport:'on'}});
  assert.match(smtp.commands[0],/^EHLO /);
  assert.equal(smtp.commands[1],'AUTH PLAIN '+btoa('\0fixture@gmail.com\0abcdefghijklmnop')+'\r\n');
  assert.deepEqual(smtp.commands.slice(2,5),['MAIL FROM:<fixture@gmail.com>\r\n','RCPT TO:<to+tag@example.invalid>\r\n','DATA\r\n']);
  assert.match(smtp.commands[5],/From: Alvynera Support <fixture@gmail.com>/);
  assert.match(smtp.commands[5],/\r\n\.\r\n$/);
  assert.match(readMail(),/Confirme seu e-mail[\s\S]*012345[\s\S]*5 minutos/);
  assert.match(smtp.commands[5],/multipart\/alternative/);
  assert.match(smtp.commands[5],/multipart\/related/);
  assert.match(smtp.commands[5],/Content-ID: <copy@alvynera>/);
  assert.match(readMail('html'),/>012345</);
  assert(smtp.commands[5].split('\r\n').every(line=>line.length<998));
  assert.equal(await deliverCode(both,'to@example.invalid','012345','enable','es'),'sent');
  assert.match(readMail('html'),/Activa la verificación por correo/);
  for(const [stage,failure,status] of [[2,'535 private information','auth'],[4,'550 private information','address'],[6,'452 rate','limit'],[6,'EOF','failed'],[6,'bad response','failed']]){
   smtp.rejectAt=stage;smtp.failure=failure;
   assert.equal(await send(),status);assert.equal(smtp.commands.length,stage);
  }
  assert.equal(smtp.connections,smtp.closes);assert.equal(httpCalls,0);
  console.log('OK: Gmail TLS, MIME, fragmented SMTP, delivery rejection, disconnect and no duplicate fallback.');
 }finally{smtp.rejectAt=0;globalThis.fetch=oldFetch}
}
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const origin='https://auth.invalid',env={ALV_AUTH_KEY:crypto.randomUUID()+crypto.randomUUID(),ALV_ACCOUNT_ORIGIN:origin,GOOGLE_CLIENT_ID:'fixture.invalid',GOOGLE_CLIENT_SECRET:crypto.randomUUID(),ALV_GATEWAY_SECRET:crypto.randomUUID()+crypto.randomUUID(),
 AUTH:{prepare(q){return {bind(...v){const s=db.prepare(q);return {run:()=>s.run(...v),first:()=>s.get(...v),all:()=>({results:s.all(...v)})}}}},batch:stmts=>{db.exec('BEGIN');try{let result=stmts.map(s=>s.run());db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}}};
const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...publicKey.export({format:'jwk'}),use:'sig',kid:'test',alg:'RS256'};
const target=(p,cookie='',other={})=>gateway.fetch(new Request(origin+p,{headers:{cookie,origin,'x-alvynera':'1','content-type':'application/json',...other},method:p.includes('logout')||other.body?'POST':'GET',body:other.body}),env);
const body=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
const originalFetch=globalThis.fetch;
let params,claims={},apiCalls=[],mailCode,mailFails=false;
const proof=createHash('sha256').update('random-test-value').digest('base64url');
const act=(key,action,data={})=>target('/auth/action',key,{body:JSON.stringify({action,...data})});
const get=async(key,action,data={},status=200)=>{const r=await act(key,action,data);const v=await r.json();assert.equal(r.status,status,action+' '+r.status+' '+v.error);return v};
const sessionCookies=r=>cookies(r).split('; ').filter(x=>x.startsWith('__Host-alv-session=')||x.startsWith('__Host-alv-browser=')).join('; ');
const signin=async(key='',p=proof)=>{const res=await act(key,'signin',{email:'TEST@example.invalid',proof:p});assert.equal(res.status,200);return cookies(res)};
globalThis.fetch=async(url,opts)=>{
 assert.equal(opts.redirect,'manual');
 if(String(url)==='https://api.resend.com/emails'){
  mailCode=JSON.parse(opts.body).text.match(/\d{6}/)[0];
  if(mailFails)return Response.json({ok:false},{status:503});
  return Response.json({ok:true})
 }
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
async function login(remember=true,patch={},previous='',expected=''){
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
 if(Object.keys(patch).length&&!expected){assert.match(back.headers.get('location'),/failed/);return}
 assert.equal(back.headers.get('location'),'/auth/continuar');
 const step=cookies(back);
 const state=await get(step,'state');
 assert.equal(state.email,expected||'test@example.invalid');
 assert.equal((await target('/api/devices',step)).status,401);
 // A browser keeps the current session through the callback and sends it
 // alongside the new step. A partial login must not invalidate it.
 const oldSession=previous.split('; ').find(x=>x.startsWith('__Host-alv-session='));
 assert(!back.headers.getSetCookie().some(x=>x.startsWith('__Host-alv-session=')));
 const finish=await act(step+(oldSession?'; '+oldSession:''),'finish',state.setup?{display:'Teste',proof}:{});
 assert.equal(finish.status,200);
 assert.equal((await finish.clone().json()).next,'/');
 assert.equal((await act(step,'finish')).status,409);
 const cookie=finish.headers.getSetCookie().find(s=>s.startsWith('__Host-alv-session='));
 assert.match(cookie,/; Secure; HttpOnly; SameSite=Lax/);
 assert.equal(cookie.includes('Max-Age=31536000'),remember);
 const browser=finish.headers.getSetCookie().find(s=>s.startsWith('__Host-alv-browser='));
 assert.match(browser,/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000/);
 return cookie.split(';')[0]+'; '+browser.split(';')[0];
}
try{
 const setup=async (path,settings)=>gateway.fetch(new Request(origin+path),settings);
 const pending={...env,GOOGLE_CLIENT_SECRET:undefined};
 assert.deepEqual(await (await setup('/auth/ready',pending)).json(),{ready:false,microsoft:false,access:false});
 assert.deepEqual(await (await setup('/auth/ready',env)).json(),{ready:true,microsoft:false,access:true});
 const msConfig={...env,MICROSOFT_CLIENT_ID:crypto.randomUUID(),MICROSOFT_CLIENT_SECRET:'test-secret',RESEND_API_KEY:'test-mail',ALV_EMAIL_FROM:'mail@example.invalid'};
 for(const bad of [msConfig.MICROSOFT_CLIENT_SECRET,'unrelated-private-value',' '+msConfig.MICROSOFT_CLIENT_ID,msConfig.MICROSOFT_CLIENT_ID+'?']){
   const invalid={...msConfig,MICROSOFT_CLIENT_ID:bad};
   assert.deepEqual(await (await setup('/auth/ready',invalid)).json(),{ready:true,microsoft:false,access:true});
   for(const path of ['/auth/microsoft','/auth/microsoft/return']){
     const blocked=await setup(path,invalid);
     assert.equal(blocked.headers.get('location'),'/auth/entrar?erro=ms');
     assert.equal(blocked.headers.has('set-cookie'),false);
   }
 }
 assert.equal((await (await setup('/auth/ready',{...msConfig,MICROSOFT_CLIENT_SECRET:msConfig.MICROSOFT_CLIENT_ID})).json()).microsoft,false);
 assert.equal((await (await setup('/auth/ready',msConfig)).json()).microsoft,true);
 assert.equal((await (await setup('/auth/ready',{...msConfig,RESEND_API_KEY:undefined})).json()).microsoft,true);
 const microsoftUrl=new URL((await setup('/auth/microsoft',msConfig)).headers.get('location'));
 assert.equal(microsoftUrl.origin+microsoftUrl.pathname,'https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize');
 assert.equal(microsoftUrl.searchParams.get('redirect_uri'),origin+'/auth/microsoft/return');
 assert.equal(microsoftUrl.searchParams.get('client_id'),msConfig.MICROSOFT_CLIENT_ID);
 assert(!microsoftUrl.href.includes('test-secret'));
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
 assert.equal(list.filter(x=>x.mainBrowser).length,1);assert(list.find(x=>x.current).mainBrowser);assert.equal(list.filter(x=>x.active).length,2);assert.equal(list.filter(x=>x.current).length,1);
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
 assert.equal((await target('/auth/entrar',paired)).headers.get('location'),'/');
 assert.equal((await target('/auth/continuar',paired)).headers.get('location'),'/');
 assert.equal((await target('/auth/entrar?reauth=1',paired)).status,200);
 assert.equal((await target('/auth/entrar?erro=limit',paired)).status,200);
 assert.equal((await target('/auth/entrar',paired.split('; ')[1])).status,200);
 assert.equal((await target('/auth/entrar',paired.split('; ')[0]+'; '+b.split('; ')[1])).status,200);
 assert((await get(paired,'security')).remembered);
 const started=await act(paired,'signin',{email:'test@example.invalid',proof});
 assert.equal(started.status,200);assert.equal(await read(paired),'fixture');
 assert.equal((await target('/auth/entrar',paired)).headers.get('location'),'/');
 const again=await login(true,{},paired);
 assert.equal(await read(again),'fixture');
 assert.equal(apiCalls.at(-1).get('x-alv-device'),device);
 assert.equal(await read(paired),null);
 const short=await login(false);
 assert(!(await get(short,'security')).remembered);
 const browserCookie=short.split('; ')[1];
 const attempt=await act(short,'signin',{email:'test@example.invalid',proof});
 const ticketCookies=cookies(attempt);
 const logout=await target('/api/logout',short.split('; ')[0]+'; '+ticketCookies);
 assert(logout.headers.getSetCookie().some(v=>v.startsWith('__Host-alv-step=;')));
 await get(ticketCookies,'finish',{},409);
 assert.equal((await target('/auth/entrar',short)).status,200);
 assert.equal((await target('/auth/entrar',browserCookie)).status,200);
 const d=await login(),temporary=await login(false),unused=await login();
 const realNow=Date.now,at=realNow(),day=86400000;
 try{
   const original=await target('/api/me',d);
   const created=apiCalls.at(-1).get('x-alv-created');
   assert.equal(apiCalls.at(-1).get('x-alv-renewable'),'1');
   assert.equal(cookies(original),'');
   assert.equal(await read(temporary),'fixture');
   assert(!apiCalls.at(-1).has('x-alv-renewable'));
   Date.now=()=>at+12*3600000+1;
   assert.equal(await read(temporary),null);
   // Old fixed logins do not opt in silently, even with a forged client header.
   const legacyKey=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
   const legacyCookie='__Host-alv-session='+legacyKey+'; '+d.split('; ')[1];
   const hash=createHash('sha256').update(legacyKey+'.'+d.split('browser=')[1]).digest('base64url');
   db.prepare("INSERT INTO logins VALUES(?, 'fixture','test@example.invalid',?,?)").run(hash,at,at+30*day);
   db.prepare("INSERT INTO auth_sessions SELECT ?,device,method,confirmed FROM auth_sessions LIMIT 1").run(hash);
   const old=await target('/api/me',legacyCookie,{'x-alv-renewable':'1'});
   assert.equal(apiCalls.at(-1).get('x-alv-sub'),'fixture');
   assert(!apiCalls.at(-1).has('x-alv-renewable'));
   assert.equal(cookies(old),'');
   Date.now=()=>at+31*day;
   assert.equal(await read(legacyCookie),null);
   assert.equal((await target('/auth/entrar',d)).status,303);
   const attempts=await Promise.all([target('/api/me',d),target('/api/me',d)]);
   assert.equal(attempts.filter(r=>sessionCookies(r)).length,1);
   const renewed=sessionCookies(attempts.find(r=>sessionCookies(r)));
   assert(renewed.includes('browser=')&&!renewed.includes(d.split(';')[0]));
   assert.equal(await read(d),'fixture'); // Lost response before confirmation
   assert.equal(await read(renewed),'fixture');
   assert.equal(apiCalls.at(-1).get('x-alv-created'),created);
   assert.equal(apiCalls.at(-1).get('x-alv-confirmed'),null);
   assert.equal(db.prepare('SELECT COUNT(*) n FROM auth_sessions WHERE confirmed>?').get(at).n,0);
   assert.equal(+apiCalls.at(-1).get('x-alv-expires'),at+396*day);
   assert.equal(await read(d),'fixture'); // In-flight requests in other tabs
   Date.now=()=>at+31*day+120001;
   assert.equal(await read(d),null);
   assert.equal((await get(renewed,'security')).reset,false);
   assert.equal(await read(renewed.split(';')[0]+'; '+b.split('; ')[1]),null);
   Date.now=()=>at+365*day+1;
   assert.equal(await read(unused),null);
   const next=sessionCookies(await target('/api/me',renewed));
   assert(next);
   assert.equal(await read(next),'fixture');
   assert.equal(apiCalls.at(-1).get('x-alv-created'),created);
   Date.now=()=>at+700*day;
   const last=sessionCookies(await target('/api/me',next));
   assert(last);
   assert.equal(await read(last),'fixture');
   const current=(await (await target('/api/devices',last)).json()).entries.filter(e=>e.current);
   assert.equal(current.length,1);assert(current[0].active);
   await target('/api/logout',last);
   assert.equal(await read(last),null);
   assert.equal(await read(next),null);
   assert.equal(db.prepare('SELECT count(*) n FROM session_tokens t LEFT JOIN logins l ON t.session_id=l.id WHERE l.id IS NULL').get().n,0);
 }finally{Date.now=realNow}
 console.log('OK: renewable login, 700 simulated days, concurrent refresh, token rotation, original reauthentication times, revocation and inactivity.');
 db.exec('UPDATE logins SET expires=0; DELETE FROM auth_rate');assert.equal(await read(d),null);
 console.log('OK: Google simulation, PKCE, nonce, expiry, claims, session persistence, rejection of untrusted headers, local/global logout.');
 // Fixed RFC 6238 vector. Additional times use a local test clock.
 assert.equal(await totp(new TextEncoder().encode('12345678901234567890'),1),'287082');
 assert.equal((await target('/auth/entrar')).status,200);
 const js=await (await target('/auth/ui.js')).text();assert(js.includes('600000'));new Function(js);
 // Verify default persistence and explicit opt-out for social and password logins.
 {
   const {runInNewContext}=await import('node:vm');
   const prefs=new Map(),baseURL=origin+'/auth/entrar';
   const render=async(hash='')=>{
     const nodes={},events={},visits=[],calls=[];
     const el=key=>nodes[key]??={value:'',dataset:{},setAttribute(){},scrollIntoView(){}};
     const card=Object.assign(el('card'),{querySelectorAll:selector=>selector==='[data-provider]'?[el('google'),el('microsoft')]:[],
       querySelector:key=>key==='#rememberMe'&&!card.innerHTML?null:el(key)});
     for(const provider of ['google','microsoft'])el(provider).dataset.provider=provider;
     const location={href:baseURL+hash,hash,origin,assign:path=>visits.push(path),replace:path=>visits.push(path)};
     const localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)};
     runInNewContext(js,{window:{addEventListener:(name,fn)=>events[name]=fn,scrollTo(){}},location,URL,crypto,TextEncoder,btoa,
       document:{getElementById:el,documentElement:{}},localStorage,
       FormData:class {constructor(values){return new Map(Object.entries(values))}},
       fetch:async(path,opts)=>{calls.push(JSON.parse(opts.body));return Response.json({microsoft:true,next:'/auth/continuar'})}});
     await new Promise(resolve=>setImmediate(resolve));
     assert(!el('notice').textContent);
     const box=el('#rememberMe');
     box.checked=/id="rememberMe"[^>]* checked/.test(card.innerHTML);
     return {el,card,box,events,visits,calls};
   };
   const initial=await render();
   assert(initial.box.checked);
   initial.el('microsoft').onclick();
   assert.match(initial.card.innerHTML,/Manter o login neste navegador/);
   assert.doesNotMatch(initial.card.innerHTML,/30 dias/);
   assert.equal(initial.visits.pop(),origin+'/auth/microsoft?remember=1');
   initial.box.checked=false;initial.box.onchange({target:initial.box});
   initial.el('google').onclick();
   assert.match(initial.card.innerHTML,/Manter o login neste navegador/);
   assert.doesNotMatch(initial.card.innerHTML,/30 dias/);
   assert.equal(initial.visits.pop(),origin+'/auth/google');
   const personal=await render('#email');
   assert(!personal.box.checked);
   personal.box.checked=true;personal.box.onchange({target:personal.box});
   personal.card.onsubmit({preventDefault(){},target:{email:'test@example.invalid',password:'test credential',remember:'on'}});
   for(let i=0;i<150&&!personal.visits.length;i++)await new Promise(resolve=>setTimeout(resolve,10));
   assert.equal(personal.calls.at(-1).remember,true);
   assert((await render()).box.checked);
   assert.deepEqual([...prefs],[['alv-remember','1']]);
   console.log('OK: remember option, shared browser opt-out and login method changes.');
 }
 // Execute the real continuation screen against synthetic API states. Exercise
 // the submit handlers without making network requests or using a real mailbox.
 {
   const {runInNewContext}=await import('node:vm');
   const screen=async(state,expected,language='pt-BR')=>{
     const requests=[],visits=[],card={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};
     const notice={textContent:'',scrollIntoView(){}};
     const location={href:origin+'/auth/continuar?lang='+language,replace:path=>visits.push(path)};
     const fetch=async(path,opts)=>{
       assert.equal(path,'/auth/action');assert.equal(opts.headers['x-alv-language'],language);
       const d=JSON.parse(opts.body);requests.push(d);
       return Response.json(d.action==='state'?state:{next:'/'});
     };
     const window={innerWidth:360,addEventListener(){},scrollTo(){}};
     runInNewContext(js,{window,location,URL,fetch,crypto,TextEncoder,btoa,
       document:{getElementById:name=>name==='card'?card:notice},
       FormData:class {constructor(fields){return new Map(Object.entries(fields))}}});
     const settled=async test=>{
       for(let i=0;i<150&&!test()&&!notice.textContent;i++)await new Promise(resolve=>setTimeout(resolve,10));
       assert.equal(notice.textContent,'');assert(test());
     };
     await settled(()=>expected?card.innerHTML.includes(expected):visits.length===1);
     const submit=async target=>{
       card.onsubmit({preventDefault(){},target});
       await settled(()=>visits.length===1);
       assert.equal(visits[0],'/');
       return requests.at(-1);
     };
     return {html:card.innerHTML,requests,submit};
   };
   const email='local@example.invalid',password='synthetic local passphrase';
   const fresh=await screen({setup:true,pending:true,email},'Crie seu perfil');
   assert.doesNotMatch(fresh.html,/name="otp"|id="send"/);
   const registration=await fresh.submit({display:'Demo',newPassword:password,repeat:password});
   assert.equal(registration.action,'finish');assert.equal(registration.proof.length,43);
   assert(!('otp' in registration||'newPassword' in registration));
   const existing=await screen({existing:true,method:'microsoft',remember:true,email},'Entre na sua conta');
   assert.doesNotMatch(existing.html,/name="display"|name="newPassword"|name="otp"/);
   assert.match(existing.html,/Entrar com Google/);
   assert.deepEqual(existing.requests.map(d=>d.action),['state']);
   const signIn=await existing.submit({password});
   assert.deepEqual(signIn,{action:'signin',email,proof:registration.proof,remember:true});
   const protectedLogin=await screen({setup:false,mail:true,totp:true,email},'Confirme sua entrada');
   assert.match(protectedLogin.html,/name="otp"/);assert.match(protectedLogin.html,/name="totp"/);
   const translated=await screen({setup:false,mail:true,email},'Confirm your sign-in','en');
   assert.match(translated.html,/Email me a code/);assert.match(translated.html,/Paste code/);
   const returning=await screen({setup:false,email});
   assert.deepEqual(returning.requests.map(d=>d.action),['state','finish']);
   console.log('OK: continuation UI, signup without OTP, password fallback, enabled factors and automatic return.');
 }
 // Exercise editable contact forms with the exact script served by the Worker.
 {
   const {runInNewContext}=await import('node:vm');
   const view=async(tab,language='pt-BR',smsReady=false)=>{
     const calls=[],el={},fields={};
     const clipboard={value:'012345',reads:0,async readText(){this.reads++;return this.value}};
     const getEl=id=>el[id]??={value:'',checked:false,dataset:{},textContent:'',scrollIntoView(){},setAttribute(){},focus(){}};
     for(const key of ['phone','region','addNine'])fields[key]=getEl(key);
     fields.region.value='BR';
     fields.phone.setSelectionRange=function(a,b){this.selectionStart=a;this.selectionEnd=b};
     const card=Object.assign(getEl('card'),{querySelector:()=>({elements:fields}),querySelectorAll:()=>[]});
     const fetch=async(path,opts)=>{
       assert.equal(opts.headers['x-alv-language'],language);
       const d=JSON.parse(opts.body);calls.push(d);
       if(d.action==='security')return Response.json({primary:true,canMail:true,email:'old@example.invalid',
         providerEmail:'new@example.invalid',smsReady,phone:smsReady||calls.some(x=>x.action==='phoneSave')?{last:'0000',mobile:true}:null});
       return Response.json({ok:true,sent:true});
     };
     runInNewContext(js,{location:{href:origin+'/auth/protecao?open='+tab+'&lang='+language},URL,fetch,crypto,TextEncoder,btoa,navigator:{clipboard},
       document:{getElementById:getEl},window:{innerWidth:360,addEventListener(){},scrollTo(){}},
       FormData:class {constructor(values){return new Map(Object.entries(values))}}});
     const wait=async fn=>{
       for(let i=0;i<150&&!fn()&&!getEl('notice').textContent;i++)await new Promise(resolve=>setTimeout(resolve,10));
       assert.equal(getEl('notice').textContent,'');assert(fn());
     };
     await wait(()=>smsReady?!!getEl('sendSms').onclick:!!card.onsubmit);
     return {card,fields,calls,getEl,clipboard,submit:async(target,fn)=>{
       card.onsubmit({preventDefault(){},target});await wait(fn);
     }};
   };
   const phone=await view('phone'),{fields}=phone;
   assert.equal(phone.card.innerHTML.match(/<select\b/g).length,1);
   assert.match(phone.card.innerHTML,/<select[^>]*name="region"/);
   assert.match(phone.card.innerHTML,/<option value="BR" selected>Brasil \(\+55\)/);
   assert.match(phone.card.innerHTML,/<option value="US">Estados Unidos \(\+1\)/);
   assert.equal(phone.card.innerHTML.match(/<option\b/g).length,Object.keys(plans).length);
   assert.doesNotMatch(phone.card.innerHTML,/name="area"|tel-area-code/);
   assert.match(phone.card.innerHTML,/Número com DDD/);
   const change=iso=>{fields.region.value=iso;fields.region.onchange()};
   const type=(value,pos=value.length,inputType='insertText')=>{
     fields.phone.value=value;fields.phone.selectionStart=pos;fields.phone.oninput({inputType});
     return fields.phone.value;
   };
   const digitSequence=str=>{
     type('');
     return [...str].map(d=>type(fields.phone.value+d));
   };
   const preview=phone.getEl('preview');
   assert.equal(fields.phone.placeholder,'(XX) XXXXX-XXXX');
   assert.equal(fields.phone.value,'');
   assert.equal(preview.textContent,'');
   assert.deepEqual(digitSequence('21999990000'),['(2','(21','(21) 9','(21) 99','(21) 999',
     '(21) 9999','(21) 99999','(21) 99999-0','(21) 99999-00','(21) 99999-000','(21) 99999-0000']);
   assert.match(preview.textContent,/RJ · \+55 · Formato válido/);
   assert.equal(type('(21) 999990000',10,'deleteContentBackward'),'(21) 99999-0000');
   assert.equal(fields.phone.selectionStart,10);
   assert.equal(type('(21) 99899-0000',8),'(21) 99899-0000');
   assert.equal(fields.phone.selectionStart,8);
   assert.equal(type('2132220000'),'(21) 3222-0000');
   assert.match(preview.textContent,/Fixo/);
   change('US');
   assert.equal(fields.phone.placeholder,'(XXX) XXX-XXXX');
   assert.equal(fields.phone.value,'(213) 222-0000');
   assert.equal(digitSequence('2010100000').at(-1),'(201) 010-0000');
   fields.phone.onblur();assert.equal(preview.dataset.state,'warning');
   assert.match(preview.textContent,/2 a 9/);
   assert.equal(type('12015550123'),'(201) 555-0123');
   assert.equal(preview.textContent,'+1 · Formato válido');
   assert.equal(type('+1 (416) 555-0123'),'(416) 555-0123');
   assert.equal(fields.region.value,'CA');
   change('BR');
   assert.equal(digitSequence('+14165550123').at(-1),'(416) 555-0123');
   assert.equal(fields.region.value,'CA');
   assert.equal(type('+1 201 555 0123'),'(201) 555-0123');
   assert.equal(fields.region.value,'US');
   assert.equal(type('+65 8123 4567'),'8123 4567');
   assert.equal(fields.region.value,'SG');
   assert.equal(preview.textContent,'+65 · Formato válido');
   assert.equal(type('+351912345678'),'912 345 678');
   assert.equal(fields.region.value,'PT');
   assert.equal(type('9123456789'),'912 345 6789');
   fields.phone.onblur();assert.equal(preview.dataset.state,'warning');
   assert.equal(type('+33 6 12 34 56 78'),'6 12 34 56 78');
   assert.equal(type('+81 90 1234 5678'),'90-1234-5678');
   assert.equal(type('+44 7400 123456'),'7400 123456');
   assert.equal(type('07400123456'),'7400 123456');
   assert.equal(preview.textContent,'+44 · Formato válido');
   assert.equal(type('+12345abc'),'+12345abc');
   fields.phone.onblur();assert.equal(preview.dataset.state,'warning');
   for(const [region,[ddi,lengths]] of Object.entries(plans)){
     type('');change(region);
     assert.doesNotMatch(fields.phone.placeholder,/\d/,region);
     for(const length of lengths){
       const n=region==='BR'?(length===10?'2132220000':'21999990000'):'8'.repeat(length);
       assert.equal(type(n).replace(/\D/g,''),n,region);
       assert(preview.textContent.includes('+'+ddi+' '),region);
       assert(!preview.textContent.includes(n),region);
     }
   }
   assert.equal(type('+5521999990000'),'(21) 99999-0000');
   assert.equal(fields.region.value,'BR');
   assert.equal(type('5521999990000'),'(21) 99999-0000');
   assert.equal(type('55999990000'),'(55) 99999-0000');
   assert.equal(type('021999990000'),'(21) 99999-0000');
   assert.equal(digitSequence('+5521999990000').at(-1),'(21) 99999-0000');
   type('2199990000');
   assert(phone.getEl('nine').hidden);
   fields.phone.onblur();
   assert(!phone.getEl('nine').hidden);
   fields.addNine.checked=true;fields.addNine.onchange();
   assert.match(phone.getEl('preview').textContent,/RJ · \+55 · Formato válido/);
   await phone.submit({},()=>phone.card.innerHTML.includes('•••• 0000'));
   assert.deepEqual(phone.calls[1],{action:'phoneSave',region:'BR',phone:'(21) 99990-000',addNine:true});
   assert(!phone.calls.some(x=>x.action==='contactSend'));
   const sms=await view('phone','es',true);
   await sms.getEl('sendSms').onclick();
   assert.match(sms.card.innerHTML,/Confirma tu celular/);assert.match(sms.card.innerHTML,/Pegar código/);
   assert.deepEqual(sms.calls[1],{action:'contactSend',kind:'sms'});
   assert.equal(sms.clipboard.reads,0);
   await sms.submit({otp:'123456'},()=>sms.card.innerHTML.includes('Celular confirmado'));
   assert.deepEqual(sms.calls[2],{action:'contactCheck',kind:'sms',otp:'123456'});
   const email=await view('email');
   assert.match(email.card.innerHTML,/new@example.invalid/);
   await email.submit({email:'new@example.invalid',password:'only a local test fixture'},()=>email.card.innerHTML.includes('Confirme o novo e-mail'));
   const otpField={value:'',isConnected:true,focus(){}};
   const paste=()=>email.card.onclick({target:{closest:()=>({form:{querySelector:()=>otpField}})}});
   assert.equal(email.clipboard.reads,0);
   await paste();assert.equal(otpField.value,'012345');
   assert.equal(email.calls.length,2);
   email.clipboard.value='unrelated clipboard data';await paste();
   assert.equal(otpField.value,'012345');
   assert(!email.getEl('notice').textContent.includes(email.clipboard.value));
   await email.submit({otp:'000000'},()=>email.card.innerHTML.includes('E-mail atualizado'));
   assert.deepEqual(email.calls.map(x=>x.action),['security','emailStart','emailFinish']);
   assert.equal(email.calls[1].proof,email.calls[2].proof);
   assert.notEqual(email.calls[2].proof,email.calls[2].newProof);
   assert(!email.calls.some(x=>'password' in x));
   console.log('OK: mobile contact UI, country, DDD, explicit ninth digit, pending status and email change form.');
 }
 const matrix=new Function(js.split(';(' + 'function accessScript')[0]+';return matrixForAuthenticator')()('otpauth://totp/Alvynera?secret=ABCDEFGHIJKLMNOP');
 assert(matrix.length>=21&&matrix.every(row=>row.length===matrix.length&&row.every(bit=>typeof bit==='boolean')));
 assert.equal((await target('/auth/microsoft')).status,303);
 const m=await login(true,{},a);
 assert((await get(m,'security')).primary);
 assert.equal((await target('/auth/action',m,{body:'{}',origin:'https://other.invalid'})).status,403);
 assert.equal((await act('','signin',{email:'test@example.invalid',proof:'x'.repeat(43)})).status,403);
 await get(m,'staffConfirm',{proof},403);
 await get(m,'issueMail',{proof},503);
 // No actual sends. Both providers and server time are simulated.
 {
  const originalTime=Date.now,regularFetch=globalThis.fetch;
  let clock=originalTime(),lastSms='',smsCalls=0,approve=true;
  const send=(kind,extra={},status=200)=>get(m,'contactSend',{kind,...extra},status);
  const check=(kind,otp,status=200)=>get(m,'contactCheck',{kind,otp},status);
  const to='+5521999990000',sid='VE'+'b'.repeat(32);
  try{
   Date.now=()=>clock;
   await get('','contactSend',{kind:'email'},401);
   await send('email',{},503);await send('sms',{},503);
   assert.equal(Object.keys(plans).length,245);
   assert.equal(Object.keys(areas).length,67);
   const br={region:'BR',area:'21',phone:'99999-0000'};
   for(const area of Object.keys(areas)){
     assert.equal(phoneDestination(plans,areas,{...br,area}).to,'+55'+area+'999990000');
     assert.equal(phoneDestination(plans,areas,{region:'BR',phone:area+'999990000'}).to,'+55'+area+'999990000');
     assert.equal(phoneDestination(plans,areas,{phone:area+'999990000'}).to,'+55'+area+'999990000');
   }
   for(const v of ['(21) 99999-0000','+55 (21) 99999-0000','5521999990000','021999990000'])
     assert.equal(phoneDestination(plans,areas,{phone:v}).to,to);
   for(const v of ['+000021999990000','99990000','+55 00 99999-0000','+1 12345','21ERROR999990000','++55 21999990000'])
     assert(phoneDestination(plans,areas,{phone:v}).error);
   assert.equal(phoneDestination(plans,areas,{phone:'+1 415 555-1234'}).to,'+14155551234');
   assert.equal(phoneDestination(plans,areas,{region:'BR',phone:'(21) 99999-0000'}).to,'+5521999990000');
   assert.equal(phoneDestination(plans,areas,{region:'US',phone:'(201) 555-0123'}).to,'+12015550123');
   assert.equal(phoneDestination(plans,areas,{region:'PT',phone:'912 345 678'}).to,'+351912345678');
   assert(phoneDestination(plans,areas,{region:'US',phone:'201555012'}).error);
   assert(phoneDestination(plans,areas,{region:'US',phone:'2010100000'}).error);
   assert(phoneDestination(plans,areas,{phone:'+12010100000'}).error);
   assert(phoneDestination(plans,areas,{region:'PT',phone:'9123456789'}).error);
   assert(phoneDestination(plans,areas,{region:'XXX',phone:'21999990000'}).error);
   assert.equal(phoneDestination(plans,areas,{phone:'(21) 3222-0000'}).mobile,false);
   assert(phoneDestination(plans,areas,{phone:'(21) 8888-0000'}).needsNine);
   assert.equal(phoneDestination(plans,areas,{phone:'(21) 8888-0000',addNine:true}).to,'+5521988880000');
   for(const region of Object.keys(plans)){
     const [code,lengths]=plans[region];
     assert(/^[1-9][0-9]{0,2}$/.test(code));
     assert(new Intl.DisplayNames(['pt-BR'],{type:'region'}).of(region));
     if(region!=='BR'&&lengths.length)assert(phoneDestination(plans,areas,{region,phone:'8'.repeat(lengths[0])}).to);
   }
   await get(m,'phoneSave',{...br,area:'00'},400);
   await get(m,'phoneSave',{...br,phone:'9999-0000'},400);
   await get(m,'phoneSave',{...br,phone:'9999-0000',addNine:true});
   await get(m,'phoneSave',{...br,phone:'3222-0000'});
   assert(!(await get(m,'security')).phone.mobile);
   await get(m,'phoneSave',{phone:'+65 81234567'});
   assert.equal((await get(m,'security')).phone.last,'4567');
   await get(m,'phoneSave',{region:'BR',phone:'(21) 99999-0000'});
   const saved=await get(m,'security');
   assert(saved.phone.mobile&&!saved.smsReady&&!saved.phoneVerified);
   assert(!db.prepare('SELECT box FROM saved_phones').get().box.includes(to));
   assert(!JSON.stringify(saved).includes(to));
   await read(m);assert(JSON.parse(apiCalls.at(-1).get('x-alv-factors')).savedPhone);
   Object.assign(env,{RESEND_API_KEY:'mock',ALV_EMAIL_FROM:'test@example.invalid',TWILIO_ACCOUNT_SID:'AC'+'1'.repeat(32),
      TWILIO_AUTH_TOKEN:'mock',TWILIO_VERIFY_SERVICE_SID:'VA'+'2'.repeat(32)});
   globalThis.fetch=async(url,opts)=>{
    if(String(url).startsWith('https://verify.twilio.com/')){
      assert.equal(opts.redirect,'error');
      const data=opts.body;
      if(String(url).endsWith('/Verifications')){
        assert.equal(data.get('Channel'),'sms');assert.equal(data.get('Locale'),smsCalls===0?'es':'pt');lastSms=data.get('To');smsCalls++;
        return Response.json({sid,service_sid:env.TWILIO_VERIFY_SERVICE_SID,channel:'sms',to:lastSms,status:'pending'});
      }
      assert(String(url).endsWith('/VerificationCheck'));assert.equal(data.get('VerificationSid'),sid);
      return Response.json({sid,service_sid:env.TWILIO_VERIFY_SERVICE_SID,channel:'sms',
        to:approve?lastSms:'+5521999991111',status:data.get('Code')==='123456'?'approved':'pending'});
    }
    if(String(url)==='https://api.resend.com/emails'){
      const body=JSON.parse(opts.body);
      assert.deepEqual(body.to,['test@example.invalid']);
      assert.equal(body.attachments.length,3);
      assert(body.html.includes('cid:copy@alvynera'));
      if(!mailCode)assert(body.subject.includes('Confirm your email'));
    }
    return regularFetch(url,opts);
   };
   await send('email',{email:'other@example.invalid'},400);
   mailCode=null;
   assert.equal((await target('/auth/action',m,{'x-alv-language':'en',body:JSON.stringify({action:'contactSend',kind:'email'})})).status,200);
   const oldCode=mailCode;
   await send('email',{},429);
   clock+=300001;await check('email',oldCode,400);
   await send('email');const wrong=mailCode==='111111'?'222222':'111111';
   for(let k=0;k<5;k++)await check('email',wrong,400);
   await check('email',mailCode,400);
   clock+=61000;await send('email');
   const ok=await check('email',mailCode);assert.equal(ok.verified,true);
   await check('email',mailCode,409);await send('email',{},409);
   assert.equal((await get(m,'security')).mail,false);
   await send('sms',{phone:'123'},400);
   assert.equal((await target('/auth/action',m,{'x-alv-language':'es',body:JSON.stringify({action:'contactSend',kind:'sms'})})).status,200);
   assert.equal(lastSms,to);
   await send('sms',{},429);assert.equal(smsCalls,1);
   const pending=db.prepare("SELECT payload FROM auth_drafts WHERE id LIKE 'contact:sms:%'").get();
   assert(!pending.payload.includes(to));
   await get(m,'phoneSave',{...br,phone:'988881111'});
   await check('sms','123456',400);
   await get(m,'phoneSave',br);clock+=61000;await send('sms');
   await check('sms','111111',400);approve=false;await check('sms','123456',400);approve=true;
   await read(m);let flags=JSON.parse(apiCalls.at(-1).get('x-alv-factors'));
   assert(flags.contactEmail&&!flags.contactPhone);
   assert((await check('sms','123456')).verified);await check('sms','123456',409);
   await read(m);flags=JSON.parse(apiCalls.at(-1).get('x-alv-factors'));
   assert(flags.contactEmail&&flags.contactPhone&&!flags.mail);
   await get(m,'phoneSave',{...br,phone:'988880000'},409);
   assert.equal((await get(m,'security')).phone.last,'0000');
   assert.equal(db.prepare('SELECT count(*) n FROM contact_proofs').get().n,2);
   assert.equal(db.prepare("SELECT count(*) n FROM auth_drafts WHERE id LIKE 'contact:%'").get().n,0);
   console.log('OK: verified contacts, delivery limits, target binding, stale code, attempt cap, replay and independent login factors.');
  }finally{
   Date.now=originalTime;globalThis.fetch=regularFetch;
   for(const k of ['RESEND_API_KEY','ALV_EMAIL_FROM','TWILIO_ACCOUNT_SID','TWILIO_VERIFY_SERVICE_SID','TWILIO_AUTH_TOKEN'])delete env[k];
  }
 }
 const pack=await get(m,'issueFile',{proof});
 assert.equal(pack.codes.length,11);
 assert(!(await get(m,'security')).file);
 await get(m,'file',{proof,file:'typo'},400);
 await get(m,'file',{proof,file:pack.codes[0]});
 assert.equal((await get(m,'security')).remaining,10);
 let ticket=await signin();
 assert((await get(ticket,'state')).file);
 await get(ticket,'finish',{file:pack.codes[0]},400);
 const first=await act(ticket,'finish',{file:pack.codes[1]});
 assert.equal(first.status,200);
 const second=sessionCookies(first);
 assert.equal(await read(second),'fixture');
 assert.equal(apiCalls.at(-1).get('x-alv-auth'),'password');
 assert(!apiCalls.at(-1).has('x-alv-owner'));
 assert(!(await get(second,'security')).primary);
 await get(second,'confirm',{proof},403);
 await get(second,'disableFile',{proof},403);
 await get(second,'move',{proof},403);
 const againNew=await signin();
 await get(againNew,'finish',{file:pack.codes[1]},400);
 const known=await signin(second);
 assert(!(await get(known,'state')).file);
 let another=sessionCookies(await act(known,'finish'));
 const res=await get(m,'move',{proof});
 await get(another,'receive',{proof,transfer:'wrong'},400);
 await get(another,'receive',{proof,transfer:res.transfer});
 assert.equal((await get(another,'security')).primary,true);
 assert.equal(await read(m),null);
 await get(another,'confirm',{proof});
 await read(another);assert.equal(apiCalls.at(-1).get('x-alv-owner'),'1');
 await get(another,'staffConfirm',{proof},403);
 another=await login(true,{},another);
 await get(another,'disconnect',{proof});
 assert((await get(another,'events')).events.some(x=>x.action==='disconnect'));
 const {secret}=await get(another,'issueTotp',{proof});
 const bits=Array.from(secret,c=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0')).join('');
 const bytes=Uint8Array.from(bits.match(/.{8}/g),x=>parseInt(x,2));
 const tick=Math.floor(Date.now()/30000);
 const one=await totp(bytes,tick);
 await get(another,'totp',{proof,newCode:one});
 assert(!db.prepare('SELECT totp FROM credentials').get().totp.includes(secret));
 ticket=await signin();
 await get(ticket,'finish',{totp:one,file:pack.codes[2]},400);
 const two=await totp(bytes,tick+1);
 await get(ticket,'finish',{totp:two,file:'bogus'},400);
 await get(ticket,'finish',{totp:two,file:pack.codes[2]});
 assert.equal((await get(another,'security')).remaining,8);
 env.RESEND_API_KEY=crypto.randomUUID();env.ALV_EMAIL_FROM='example@example.invalid';
 const orig=Date.now;
 try{
  Date.now=()=>orig()+990000;
  const staffProof={proof,totp:await totp(bytes,tick+33)};
  await get(another,'staffConfirm',staffProof);
  await read(another);
  assert.equal(+apiCalls.at(-1).get('x-alv-staff-until')>Date.now(),true);
  await get(another,'staffConfirm',staffProof,400);
  await get(another,'issueMail',{proof});assert(mailCode);
  await get(another,'mail',{proof,otp:mailCode,totp:await totp(bytes,tick+34)});
  await read(another);assert(!Number(apiCalls.at(-1).get('x-alv-staff-until')));
  ticket=await signin();
  const s=await get(ticket,'state');
  assert(s.mail&&s.file&&s.totp);
  await get(ticket,'send',{},429);Date.now=()=>orig()+1080000;await get(ticket,'send');
  await get(ticket,'finish',{file:pack.codes[3],otp:mailCode},400);
  await get(ticket,'finish',{file:pack.codes[3],totp:await totp(bytes,tick+36)},400);
  await get(ticket,'finish',{file:pack.codes[3],otp:mailCode,totp:await totp(bytes,tick+36)});
  await get(ticket,'finish',{file:pack.codes[3],otp:mailCode,totp:await totp(bytes,tick+36)},409);
  Date.now=()=>orig()+1200000;
  const changed=await get(another,'password',{proof,newProof:'z'.repeat(43),totp:await totp(bytes,Math.floor(Date.now()/30000))});
  assert(changed.ok);
  await get('','signin',{email:'test@example.invalid',proof},403);
  ticket=await signin('','z'.repeat(43));
  mailFails=true;await get(ticket,'send',{},503);
  assert((await get(another,'events')).events.some(x=>x.action==='mailFailed'));
  await get(ticket,'finish',{otp:mailCode,totp:await totp(bytes,tick+41),file:pack.codes[4]},400);
  mailFails=false;Date.now=()=>orig()+1265000;await get(ticket,'send');
  Date.now=()=>orig()+1566000;
  await get(ticket,'finish',{otp:mailCode,totp:await totp(bytes,Math.floor(Date.now()/30000)),file:pack.codes[4]},400);
  Date.now=()=>orig()+2100000;
  await get(ticket,'finish',{},409);
 }finally{Date.now=orig}
 console.log('OK: setup, e-mail login, RFC 6238, encrypted factor, one-use file, browser transfer, combined challenges, QR, staff proof, revocation, mail failure, expiry and password change.');
 // Microsoft publishes signing JWKs with no alg. Use a local signing key and
 // the production shape, and run the same callback, delivery and finish routes.
 {
   const baseFetch=globalThis.fetch,oldTime=Date.now;
   const tenant='9188040d-6c67-4c5b-b112-36a304b66dad';
   const issuer='https://login.microsoftonline.com/'+tenant+'/v2.0';
   const msKey={...jwk,issuer};delete msKey.alg;
   const options={...msConfig,ALV_EMAIL_FROM:'onboarding@resend.dev'};
   const msTarget=(path,cookie='',payload)=>gateway.fetch(new Request(origin+path,{method:payload?'POST':'GET',
     headers:{origin,cookie,'sec-fetch-site':payload?'same-origin':'cross-site','x-alvynera':'1','content-type':'application/json'},
     body:payload?JSON.stringify(payload):undefined}),options);
   let key,patch,start,tokenAlg,issued,clock=Date.now(),tokenError=0;
   Date.now=()=>clock;
   globalThis.fetch=async(url,req)=>{
     assert.equal(req.redirect,'manual');
     if(url==='https://login.microsoftonline.com/consumers/discovery/v2.0/keys')return Response.json({keys:[key]});
     if(url==='https://login.microsoftonline.com/consumers/oauth2/v2.0/token'){
       assert.equal(req.headers['content-type'],'application/x-www-form-urlencoded');
       if(tokenError)return Response.json({error:'invalid_client',error_codes:[tokenError],error_description:'private error'}, {status:401});
       assert.equal(req.body.get('client_id'),options.MICROSOFT_CLIENT_ID);
       assert.equal(req.body.get('client_secret'),options.MICROSOFT_CLIENT_SECRET);
       assert.equal(req.body.get('redirect_uri'),origin+'/auth/microsoft/return');
       assert.equal(createHash('sha256').update(req.body.get('code_verifier')).digest('base64url'),start.get('code_challenge'));
       const iat=Math.floor(clock/1000);
       const data=body({kid:'test',alg:tokenAlg})+'.'+body({sub:'test-ms',tid:tenant,iss:issuer,aud:options.MICROSOFT_CLIENT_ID,
         email:'ms@example.invalid',nonce:start.get('nonce'),iat,exp:iat+3600,...patch});
       return Response.json({id_token:data+'.'+sign('sha256',Buffer.from(data),privateKey).toString('base64url')});
     }
     if(url==='https://api.resend.com/emails'){
       const mail=JSON.parse(req.body);assert.deepEqual(mail.to,['ms@example.invalid']);
       issued=mail.text.match(/\d{6}/)[0];
       return Response.json({message:'You can only send testing emails to your own email address (private@example.invalid)'},{status:403});
     }
     throw Error('Unexpected request');
   };
   try{
     const callback=async(claims={},pub=msKey,alg='RS256')=>{
       patch=claims;key=pub;tokenAlg=alg;
       const init=await msTarget('/auth/microsoft?remember=1');
       start=new URL(init.headers.get('location')).searchParams;
       assert.equal(start.get('scope'),'openid email profile');
       const path='/auth/microsoft/return?code=test&state='+start.get('state');
       const old=await msTarget(path+'x',cookies(init));
       assert.match(old.headers.get('location'),/reason=expired/);
       assert.equal(old.headers.get('set-cookie'),null);
       const response=await msTarget(path,cookies(init));
       assert.match((await msTarget(path,cookies(init))).headers.get('location'),/reason=expired/);
       return response;
     };
     for(const args of [[{tid:'wrong'}],[{iss:'https://untrusted.invalid'}],[{nonce:'invalid'}],[{aud:'invalid'}],
       [{}, {...msKey,alg:'RS512'}],[{}, {...msKey,issuer:'wrong'}],[{}, {...msKey,use:'enc'}],[{},msKey,'HS256']])
       assert.match((await callback(...args)).headers.get('location'),/reason=validation/);
     assert.equal((await msTarget('/api/pulse')).status,403);
     assert.equal((await target('/api/pulse')).status,401);
     for(const [code,reason] of [[7000215,'secretInvalid'],[7000222,'secretExpired'],[999,'configuration']]){
       tokenError=code;
       const failure=await callback();
       assert(failure.headers.get('location').endsWith('reason='+reason));
       const event=db.prepare('SELECT sub,action FROM security_events WHERE action=?').get('ms:'+reason);
       assert.equal(event.sub,'');
     }
     tokenError=0;
     for(const sub of ['','x'.repeat(256),'user\nname'])assert.match((await callback({sub})).headers.get('location'),/reason=validation/);
     const missing=await callback({sub:'personal/+='.repeat(14),email:null,preferred_username:'no-mail'});
     assert.equal(missing.headers.get('location'),'/auth/continuar');
     const missingAction=(action,fields={})=>msTarget('/auth/action',cookies(missing),{action,...fields});
     assert.deepEqual(await (await missingAction('state')).json(),{needsEmail:true});
     for(const a of ['send','finish','setEmail'])assert.equal((await missingAction(a,{email:'no-mail'})).status,400);
     assert.equal((await missingAction('setEmail',{email:'Test2@example.invalid'})).status,200);
     assert.equal((await missingAction('setEmail',{email:'changed@example.invalid'})).status,409);
     const selected=await (await missingAction('state')).json();
     assert(selected.setup&&selected.pending&&!selected.mail);assert.equal(selected.email,'test2@example.invalid');
     assert.equal((await missingAction('send')).status,400);
     delete options.RESEND_API_KEY;
     const created=await missingAction('finish',{display:'Demo',proof});
     assert.equal(created.status,200);
     assert.equal((await missingAction('finish',{display:'Demo',proof})).status,409);
     const check=async(key,action,fields={},status=200)=>{
       const r=await msTarget('/auth/action',key,{action,...fields});
       assert.equal(r.status,status,action+' returned '+r.status);return r;
     };
     const firstLogin=sessionCookies(created);
     assert((await (await check(firstLogin,'security')).json()).pending);
     await check(firstLogin,'contactSend',{kind:'email'},503);
     const again=await callback({sub:'personal/+='.repeat(14),email:null});
     const resumed=await (await check(cookies(again),'state')).json();
     assert(!resumed.setup&&!resumed.mail);assert.equal(resumed.email,selected.email);
     await check(cookies(again),'finish');
     options.RESEND_API_KEY=msConfig.RESEND_API_KEY;
     // An existing Google address needs its own proof. A different provider
     // cannot create another profile or bypass the owner's active factors.
     const conflict=cookies(await callback({sub:'unlinked',email:'TEST@example.invalid'}));
     const existing=await (await check(conflict,'state')).json();
     assert.deepEqual(existing,{existing:true,email:'test@example.invalid',remember:true,method:'microsoft'});
     await check(conflict,'send',{},409);
     await check(conflict,'finish',{display:'Other',proof},409);
     await check(conflict,'security',{},401);
     await check(conflict,'signin',{email:existing.email,proof},403);
     const original=cookies(await check(conflict,'signin',{email:existing.email,proof:'z'.repeat(43),remember:true}));
     const factors=await (await check(original,'state')).json();
     assert(factors.file&&factors.mail&&factors.totp&&!factors.setup);
     await check(original,'finish',{},400);
     assert.equal(db.prepare("SELECT sub FROM credentials WHERE email='test@example.invalid'").get().sub,'fixture');
     assert.equal(db.prepare("SELECT COUNT(*) n FROM credentials WHERE display='Other'").get().n,0);
     console.log('OK: Microsoft without mail delivery, missing claim, profile setup, existing account sign-in and factors preserved.');
     const ret=await callback({email:null,preferred_username:'MS@example.invalid'},{...msKey,issuer:issuer.replace(tenant,'{tenantid}')});
     assert.equal(ret.headers.get('location'),'/auth/continuar');
     const step=cookies(ret);
     const info=await (await check(step,'state')).json();assert(info.setup&&info.pending&&!info.mail);
     await check(step,'setEmail',{email:'changed@example.invalid'},409);
     await check(step,'send',{},400);
     const form={display:'Microsoft test',proof};
     const done=await check(step,'finish',form);
     assert.match(done.headers.get('set-cookie'),/Max-Age=31536000/);
     await check(step,'finish',form,409);
     const session=sessionCookies(done);
     const user=db.prepare("SELECT sub,email FROM credentials WHERE display='Microsoft test'").get();
     assert.equal(user.email,'pending:'+user.sub);
     assert.equal(db.prepare("SELECT count(*) n FROM contact_proofs WHERE sub=?").get(user.sub).n,0);
     await check('','signin',{email:info.email,proof},403);
     await check(session,'issueMail',{proof},409);
     await check(session,'mail',{proof,otp:'000000'},409);
     assert((await (await check(session,'issueTotp',{proof})).json()).secret);
     const send=async(status=200)=>check(session,'contactSend',{kind:'email'},status);
     const confirm=(otp,status=200)=>check(session,'contactCheck',{kind:'email',otp},status);
     const denied=await (await send(503)).json();
     assert.match(denied.error,/modo de teste/);assert(!denied.error.includes('@'));
     await confirm(issued,400);
     clock+=61000;Object.assign(options,gmail);smtp.rejectAt=2;smtp.failure='535 sensitive';
     const failed=await (await send(503)).json();
     assert.match(failed.error,/recusou/);assert(!failed.error.includes('sensitive'));
     clock+=61000;smtp.rejectAt=0;await send();
     assert.equal(smtp.commands[3],'RCPT TO:<ms@example.invalid>\r\n');
     issued=readMail().match(/\b(\d{6})\b/)[1];
     await confirm(issued==='000000'?'123456':'000000',400);
     assert.equal(db.prepare("SELECT count(*) n FROM credentials WHERE email='ms@example.invalid'").get().n,0);
     // Simulate another provider proving the same address while the OTP is in flight.
     db.prepare("INSERT INTO credentials(sub,email,display,salt,verifier,owner,created) VALUES('other',?,'test','x','y','z',?)").run(info.email,clock);
     await confirm(issued,409);
     assert.equal(db.prepare("SELECT count(*) n FROM contact_proofs WHERE sub=?").get(user.sub).n,0);
     assert.equal(db.prepare("SELECT sub FROM credentials WHERE email=?").get(info.email).sub,'other');
     db.exec("DELETE FROM credentials WHERE sub='other'");
     assert((await (await confirm(issued)).json()).verified);
     await confirm(issued,409);
     assert.equal(db.prepare("SELECT count(*) n FROM pending_emails WHERE sub=?").get(user.sub).n,0);
     assert.equal(db.prepare("SELECT count(*) n FROM contact_proofs JOIN credentials USING(sub) WHERE email='ms@example.invalid' AND kind='email'").get().n,1);
     const security=await (await check(session,'security')).json();
     assert(!security.pending&&!security.mail);assert.equal(security.email,info.email);
     const byMail=cookies(await check('','signin',{email:info.email,proof}));
     await check(byMail,'finish');
     const returning=await callback({email:'different@example.invalid'});
     const state=await (await check(cookies(returning),'state')).json();
     assert(!state.setup&&!state.mail);assert.equal(state.email,'ms@example.invalid');
     await check(cookies(returning),'finish');
     console.log('OK: optional contact verification, delivery errors, address collision, one-use proof, password login and returning Microsoft account.');
   }finally{Date.now=oldTime;globalThis.fetch=baseFetch}
 }
 // Simulate a provider rename and an explicit change on an independent account.
 {
   const originalTime=Date.now,originalFetch=globalThis.fetch;
   let clock=originalTime()+3600000,delivered=[];
   Date.now=()=>clock;
   try{
     const sub='renamed',initial='before@example.invalid',provider='reported@example.invalid';
     const user=await login(true,{sub,email:initial},'',initial);
     const other=await login(false,{sub,email:provider},'',initial);
     const email='new@example.invalid',newProof=createHash('sha256').update('updated-binding').digest('base64url');
     const info=await get(user,'security');
     assert.equal(info.email,initial);assert.equal(info.providerEmail,provider);
     await get(other,'emailStart',{email,proof},403);
     await get(other,'phoneSave',{region:'BR',area:'21',phone:'999990000'},403);
     await get(user,'emailStart',{email,proof:newProof},403);
     await get(user,'emailStart',{email:'test@example.invalid',proof},409);
     globalThis.fetch=async(url,opts)=>{
       if(String(url)!=='https://api.resend.com/emails')return originalFetch(url,opts);
       delivered.push(JSON.parse(opts.body));return Response.json({ok:true});
     };
     const change=(otp,extra={},status=200)=>get(user,'emailFinish',{proof,newProof,email,otp,...extra},status);
     const start=async()=>{
       await get(user,'emailStart',{email,proof});
       assert.deepEqual(delivered.at(-1).to,[email]);
       return delivered.at(-1).text.match(/\d{6}/)[0];
     };
     let otp=await start();
     await change(otp,{email:'different@example.invalid'},400);
     clock+=301000;await change(otp,{},400);
     assert.equal((await get(user,'security')).email,initial);
     otp=await start();
     const ok=await change(otp);
     assert(ok.ok&&ok.notified);
     assert.deepEqual(delivered.at(-1).to,[initial]);
     assert(!delivered.at(-1).text.includes(email));
     await get(other,'security',{},401);
     await change(otp,{},403);
     assert.equal((await get(user,'security')).email,email);
     await get('','signin',{email:initial,proof},403);
     const ticket=cookies(await act('','signin',{email,proof:newProof}));
     assert((await get(ticket,'finish')).next);
     const social=await login(true,{sub,email:provider},user,email);
     assert.equal(await read(social),sub);
     assert.equal(decodeURIComponent(apiCalls.at(-1).get('x-alv-mail')),provider);
     const mobile={phone:'99999-0000',area:'21',region:'BR'};
     await get(social,'phoneSave',mobile);await get(social,'phoneRemove',{proof},403);
     await get(social,'phoneRemove',{proof:newProof});assert.equal((await get(social,'security')).phone,null);
     assert.equal(db.prepare('SELECT COUNT(*) n FROM credentials WHERE sub=?').get(sub).n,1);
     console.log('OK: provider rename, explicit email update, old-address notification, session revocation, password rebinding and phone removal.');
   }finally{Date.now=originalTime;globalThis.fetch=originalFetch}
 }
}finally{globalThis.fetch=originalFetch;smtpHooks.deregister();delete globalThis.smtpFixture}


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
 await node('copyMsUri').onclick();
 assert.equal(copied,'https://login.example.edu/auth/microsoft/return');
 node('origin').value='https://invalid/path';node('origin').input();
 assert.equal(node('msUri').textContent,'');assert(node('result').hidden);
 node('generate').onclick();await node('copySecret').onclick();
 assert(/^[A-Za-z0-9_-]{43}$/.test(copied));assert.equal(node('key').type,'password');
 events.pagehide();assert.equal(node('key').value,'');
 node('generate').onclick();assert(node('key').value!==copied);
 node('clear').onclick();assert(node('keyArea').hidden);
 console.log('OK: OAuth helper, URI, local secret format, copy and clear.');
}
