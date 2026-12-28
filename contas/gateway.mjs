// Independent account origin. Never forward browser cookies, identity headers or OAuth codes to the storefront.
import {smsReady} from './contacts.mjs';
import {access,msReady,mailReady,rememberedSeconds} from './access.mjs';
const microsoft='https://login.microsoftonline.com/consumers/oauth2/v2.0/';
const personal='9188040d-6c67-4c5b-b112-36a304b66dad';
const upstream='https://alvynera-aurora.duskybard1024.chatgpt.site';
const encoder=new TextEncoder();
const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const random=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const digest=async str=>b64(await crypto.subtle.digest('SHA-256',encoder.encode(str)));
const un64=str=>Uint8Array.from(atob(str.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
const decode=str=>JSON.parse(new TextDecoder().decode(un64(str)));
const base={'x-frame-options':'DENY','cross-origin-resource-policy':'same-origin','vary':'Origin, Sec-Fetch-Site','cache-control':'private, no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','content-security-policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'"};
const cookie=(name,value,age)=>'__Host-alv-'+name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax'+(age===undefined?'':'; Max-Age='+age);
const value=(req,name)=>{
 const prefix='__Host-alv-'+name+'=';
 const entries=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(prefix));
 if(entries.length!==1)return '';
 const v=entries[0].slice(prefix.length);
 if(name==='session'&&/^r\.[A-Za-z0-9_-]{43}$/.test(v))return v;
 return (name==='invite'?/^[a-f0-9]{16}$/:/^[A-Za-z0-9_-]{43}$/).test(v)?v:'';
};
async function deviceRequest(req){
 if(req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return error(415);
 if(Number(req.headers.get('content-length'))>1024)return error(413);
 const reader=req.body?.getReader();
 if(!reader)return error();
 const bytes=new Uint8Array(1024);
 let length=0;
 try{
   while(true){
     const {value,done}=await reader.read();
     if(done)break;
     if(value.length>bytes.length-length){reader.cancel().catch(()=>{});return error(413)}
     bytes.set(value,length);length+=value.length;
   }
   const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,length)));
   return typeof data?.id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(data.id)?data.id:error();
 }catch{return error()}finally{reader.releaseLock()}
}
const redirect=(url,...cookies)=>{
 const headers=new Headers({...base,location:url}); for(const v of cookies)headers.append('Set-Cookie',v);
 return new Response(null,{status:303,headers});
};
const error=(code=400)=>Response.json({error:'Não foi possível validar o acesso.'},{headers:base,status:code});
const googleKeys='https://www.googleapis.com/oauth2/v3/certs';
// On the pinned Workers runtime, redirect: "error" rejects even a direct request.
// Never follow a redirect with the token exchange body or the gateway headers.
async function directFetch(url,init={}){
 const response=await fetch(url,{...init,redirect:'manual'});
 if(response.type==='opaqueredirect'||(response.status>=300&&response.status<400))throw Error();
 return response;
}
async function identity(jwt,client,nonce,ms=false){
 if(typeof jwt!=='string'||jwt.length>8192)throw Error();
 const parts=jwt.split('.');
 if(parts.length!==3)throw Error();
 const h=decode(parts[0]);
 if(h.alg!=='RS256'||typeof h.kid!=='string'||h.crit)throw Error();
 const response=await directFetch(ms?'https://login.microsoftonline.com/consumers/discovery/v2.0/keys':googleKeys);
 if(!response.ok)throw Error();
 // Entra publishes RSA signing keys without the optional JWK alg. The JWT
 // header above and the actual verification below remain pinned to RS256.
 const jwk=(await response.json()).keys.find(k=>k.kid===h.kid&&k.kty==='RSA'&&k.use==='sig'&&
   (k.alg==='RS256'||(ms&&k.alg===undefined)));
 if(!jwk)throw Error();
 const publicKey=ms?{kty:'RSA',alg:'RS256',n:jwk.n,e:jwk.e,use:'sig'}:jwk;
 const key=await crypto.subtle.importKey('jwk',publicKey,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,un64(parts[2]),encoder.encode(parts[0]+'.'+parts[1])))throw Error();
 const c=decode(parts[1]),now=Math.floor(Date.now()/1000);
 const issuer=ms?c.tid===personal&&c.iss==='https://login.microsoftonline.com/'+personal+'/v2.0'&&(!jwk.issuer||jwk.issuer.replace('{tenantid}',personal)===c.iss):
   ['accounts.google.com','https://accounts.google.com'].includes(c.iss);
 if(!issuer||c.aud!==client||(c.azp&&c.azp!==client)||c.nonce!==nonce||
    !Number.isInteger(c.exp)||c.exp<=now||!Number.isInteger(c.iat)||c.iat>now+60||c.iat<now-600||
    typeof c.sub!=='string'||!(ms?/^[\x20-\x7e]{1,255}$/:/^[a-zA-Z0-9_-]{1,128}$/).test(c.sub))throw Error();
 if(ms){
   // OIDC subjects are opaque. Only the issuer-bound digest becomes a local ID.
   c.sub='ms_'+await digest(c.iss+'|'+c.sub);
   // A suggested address is only a delivery target. A new account must
   // prove ownership by code. Existing accounts use their stored address.
   if(typeof c.email!=='string'||!c.email.includes('@'))c.email=c.preferred_username;
 }else if(c.sub.startsWith('ms_')||c.email_verified!==true||typeof c.email!=='string'||!/^[^\s@]+@[^\s@]+$/.test(c.email))throw Error();
 return c;
}
async function handle(req,env){
 const url=new URL(req.url),path=url.pathname,params=url.searchParams,origin=url.origin;
 if(url.protocol!=='https:'||origin!==env.ALV_ACCOUNT_ORIGIN||origin===upstream||!env.AUTH||!(env.ALV_GATEWAY_SECRET?.length>=43))return error(503);
 const ready=!!(env.GOOGLE_CLIENT_SECRET&&env.GOOGLE_CLIENT_ID&&env.ALV_AUTH_KEY?.length>=43);
 if(req.method==='GET'&&path==='/auth/ready')return Response.json({ready,access:ready,microsoft:msReady(env)},{headers:base});
 if(!ready){
   if(req.method==='GET'&&(path==='/'||path==='/auth/google')){
     return new Response('Alvynera · O servidor de contas está online. O login com Google ainda está em configuração.',{headers:{...base,'content-type':'text/plain; charset=utf-8'}});
   }
   return error(503);
 }
 const sql=(q,...v)=>env.AUTH.prepare(q).bind(...v),now=Date.now();
 const get=req.method==='GET',post=req.method==='POST';
 if(!get&&(!post||req.headers.get('origin')!==origin||req.headers.get('x-alvynera')!=='1'))return error(403);
 // Browser account requests stay on this origin. Google must be able to return via top-level GET.
 const site=req.headers.get('sec-fetch-site');
 if((path.startsWith('/api/')||path==='/auth/action')&&site&&site!=='same-origin'&&!(get&&site==='none'))return error(403);
 const ms=path==='/auth/microsoft'||path==='/auth/microsoft/return';
 if(ms&&!msReady(env))return redirect('/auth/entrar?erro=ms');
 const provider=ms?'microsoft':'google',client=ms?env.MICROSOFT_CLIENT_ID:env.GOOGLE_CLIENT_ID;
 const callback=origin+'/auth/'+provider+'/return';
 if(get&&path==='/auth/'+provider){
   const state=random(),verifier=random(),nonce=random();
   await env.AUTH.batch([sql('DELETE FROM attempts WHERE expires<=?',now),sql('DELETE FROM logins WHERE expires<=?',now),
     sql('INSERT INTO attempts VALUES(?,?,?,?,?)',await digest(provider+"."+state),nonce,verifier,Number(params.get('remember')==='1'),now+300000)]);
   const q=new URLSearchParams({client_id:client,redirect_uri:callback,response_type:'code',scope:ms?'openid email profile':'openid email',nonce,state,code_challenge:await digest(verifier),code_challenge_method:'S256',prompt:'select_account'});
   const invite=params.get('ref')||'';
   return redirect((ms?microsoft+'authorize':'https://accounts.google.com/o/oauth2/v2/auth')+'?'+q,cookie('state',state,300),cookie('invite',/^[a-f0-9]{16}$/.test(invite)?invite:'',600));
 }
 // An opaque first-party browser cookie survives logout. It grants no session by itself.
 const browser=value(req,'browser');
 const sid=value(req,'session'),renewable=sid.startsWith('r.');
 const keyHash=sid&&browser?await digest(sid+'.'+browser):'';
 let sidHash=keyHash;
 // Resolve only first-party calls that need a login. A browser cookie alone
 // can never authenticate. The database retains only digests of paired keys.
 if(renewable&&keyHash&&(path.startsWith('/api/')||path==='/auth/action'||path==='/auth/entrar'||path==='/auth/continuar')){
   const keys=await sql(`SELECT session_id, pending_hash=? AS received FROM session_tokens
     WHERE active_hash=? OR pending_hash=? OR (previous_hash=? AND previous_until>?)`,
     keyHash,keyHash,keyHash,keyHash,now).first();
   sidHash=keys?.session_id||'';
   // A lost response must not sign out the original tab. Promote on receipt,
   // allowing two minutes for requests already in flight in other tabs.
   if(keys?.received)await sql(`UPDATE session_tokens SET previous_hash=active_hash,
     previous_until=?,active_hash=pending_hash,pending_hash=NULL
     WHERE session_id=? AND pending_hash=?`,now+120000,sidHash,keyHash).run();
 }
 const ctx={env,req,path,sql,sidHash,base,value,cookie,redirect};
 // Bookmarks and old login tabs should open the chat when the server still
 // recognizes this exact session. The browser identifier is never sufficient.
 const entry=path==='/auth/entrar'||(path==='/auth/continuar'&&!value(req,'step'));
 if(get&&entry&&sidHash&&!['reauth','erro','reason','login'].some(k=>params.has(k))){
   const active=await sql(`SELECT 1 FROM logins l JOIN auth_sessions s ON l.id=s.id
     JOIN credentials c ON l.sub=c.sub WHERE l.id=? AND s.device=? AND l.expires>?`,
     sidHash,await digest('browser.'+browser),now).first();
   if(active){
     const ref=params.get('ref');
     return redirect(ref&&/^[a-f0-9]{16}$/.test(ref)?'/?ref='+ref:'/');
   }
 }
 if(get&&path==='/auth/'+provider+'/return'){
   const reset=cookie('state','',0);
   const failed=(reason='expired',clear=true)=>redirect('/auth/entrar?login=failed&provider='+provider+'&reason='+reason,...(clear?[reset]:[]));
   const state=value(req,'state');
   // Returning from an older tab must not clear the current attempt.
   if(params.getAll('state').length!==1||!state||state!==params.get('state'))return failed('expired',false);
   if(!params.has('error')&&(params.getAll('code').length!==1||!params.get('code')||params.get('code').length>8192))return failed();
   const a=await sql('DELETE FROM attempts WHERE id=? AND expires>? RETURNING *',await digest(provider+'.'+state),now).first();
   if(!a)return failed();
   // Only fixed diagnostic categories for a consumed attempt. Never store an
   // authorization code, token, user address, return URL or provider message.
   const rejected=async reason=>{
     if(ms)try{
       await sql("INSERT INTO security_events VALUES(?,'',?,?)",crypto.randomUUID(),'ms:'+reason,now).run();
     }catch{}
     return failed(reason);
   };
   if(params.has('error'))return rejected(params.get('error')==='access_denied'?'cancelled':'provider');
   let stage='provider';
   try{
     const body=new URLSearchParams({code:params.get('code'),client_id:client,client_secret:ms?env.MICROSOFT_CLIENT_SECRET:env.GOOGLE_CLIENT_SECRET,
       redirect_uri:callback,grant_type:'authorization_code',code_verifier:a.verifier});
     const res=await directFetch(ms?microsoft+'token':'https://oauth2.googleapis.com/token',{
       method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body,signal:AbortSignal.timeout(10000)});
     if(!res.ok){
       const detail=await res.json().catch(()=>({}));
       const codes=Array.isArray(detail?.error_codes)?detail.error_codes:[];
       if(ms&&codes.includes(7000222))return rejected('secretExpired');
       if(ms&&codes.includes(7000215))return rejected('secretInvalid');
       return rejected(detail?.error==='invalid_client'?'configuration':detail?.error==='invalid_grant'?'expired':'provider');
     }
     stage='validation';
     const who=await identity((await res.json()).id_token,client,a.nonce,ms);
     stage='account';
     return await access(ctx,{sub:who.sub,email:who.email,method:provider,remember:a.remember});
   }catch{return rejected(stage)}
 }
 const auth=path.startsWith('/auth/');
 const api=path.startsWith('/api/');
 if(!auth&&!api&&(!get||!(path==='/'||/^\/[\w-]+\.(html|css|js)$/.test(path)||/^\/assets\/[\w.-]+$/.test(path))))return error(404);
 const account=(api||path==='/auth/action')&&sidHash?await sql(`SELECT l.sub,COALESCE(c.email,l.email) AS email,l.created,l.expires,s.method,s.confirmed,c.display,c.owner,s.device,c.mail,c.totp IS NOT NULL AS mfa,c.codes IS NOT NULL AS file,
     EXISTS(SELECT 1 FROM contact_proofs p WHERE p.sub=l.sub AND kind='email') AS confirmed_email,
     EXISTS(SELECT 1 FROM contact_proofs p WHERE p.sub=l.sub AND kind='sms') AS confirmed_phone,
     EXISTS(SELECT 1 FROM saved_phones p WHERE p.sub=l.sub) AS has_phone,
     (SELECT email FROM provider_addresses p WHERE p.sub=l.sub) AS provider_email,
     (SELECT expires FROM auth_drafts d WHERE d.id='staff:'||l.id AND d.sub=l.sub AND d.payload='approved') AS staff_until
    FROM logins l LEFT JOIN auth_sessions s ON s.id=l.id LEFT JOIN credentials c ON c.sub=l.sub
    WHERE l.id=? AND l.expires>? AND (c.sub IS NULL OR s.id IS NOT NULL)`,sidHash,now).first():null;
 if(account)account.renewable=renewable;
 if(auth)return access({...ctx,account});
 if(path==='/api/devices'){
   if(!account)return error(401);
   if(post){
     const id=await deviceRequest(req);
     if(typeof id!=='string')return id;
     await env.AUTH.batch([
      sql('DELETE FROM known_browsers WHERE sub=? AND device IN (SELECT device FROM auth_sessions WHERE id=(SELECT link FROM login_activity WHERE id=? AND sub=? AND link<>?))',account.sub,id,account.sub,sidHash),
      sql('DELETE FROM logins WHERE sub=? AND id<>? AND id=(SELECT link FROM login_activity WHERE id=? AND sub=?)',account.sub,sidHash,id,account.sub)
     ]);
   }
   const rows=await sql('SELECT a.id,a.device,a.created,a.link=? AS current, COALESCE(l.expires,0)>? AS active, COALESCE(s.device=?,0) AS mainBrowser FROM login_activity a LEFT JOIN logins l ON l.id=a.link LEFT JOIN auth_sessions s ON s.id=l.id WHERE a.sub=? ORDER BY current DESC,active DESC,a.created DESC LIMIT 50',sidHash,now,account.owner??null,account.sub).all();
   return Response.json({entries:rows.results},{headers:base});
 }
 if(path==='/api/logout'||path==='/api/logout-all'){
   if(!post)return error(405);
   const ops=[];
   if(account&&path==='/api/logout-all')ops.push(...['logins','known_browsers','challenges','auth_drafts'].map(table=>sql('DELETE FROM '+table+' WHERE sub=?',account.sub)));
   else if(account)ops.push(sql('DELETE FROM logins WHERE id=?',sidHash));
   const step=value(req,'step'),state=value(req,'state');
   if(step&&browser)ops.push(sql('DELETE FROM challenges WHERE id=?',await digest(step+'.'+browser)));
   if(state)ops.push(sql('DELETE FROM attempts WHERE id IN (?,?)',await digest('google.'+state),await digest('microsoft.'+state)));
   if(ops.length)await env.AUTH.batch(ops);
   const headers=new Headers(base);
   for(const name of ['session','step','state'])headers.append('Set-Cookie',cookie(name,'',0));
   return Response.json({ok:true},{headers});
 }
 if((post||path==='/api/pulse')&&!account)return error(401);
 const headers=new Headers();
 if(post){
   headers.set('origin',origin);headers.set('x-alvynera','1');headers.set('content-type',req.headers.get('content-type')||'application/json');
 }
 let renewal='';
 if(api&&account){
   headers.set('x-alv-gateway',env.ALV_GATEWAY_SECRET);
   headers.set('x-alv-device',await digest('browser.'+browser));
   headers.set('x-alv-auth',account.method||'legacy');
   if(renewable&&account.method&&account.device===headers.get('x-alv-device')){
     headers.set('x-alv-renewable','1');
     const until=now+rememberedSeconds*1000;
     // Only a current key can roll a valid login forward. The original
     // authentication and recent security confirmations never move.
     if(get&&path==='/api/me'&&until-account.expires>=86400000){
       const next='r.'+random();
       const [updated]=await env.AUTH.batch([
         sql(`UPDATE logins SET expires=? WHERE id=? AND expires=? AND expires>?
           AND EXISTS(SELECT 1 FROM session_tokens WHERE session_id=? AND active_hash=?)`,
           until,sidHash,account.expires,now,sidHash,keyHash),
         sql('UPDATE session_tokens SET pending_hash=? WHERE session_id=? AND changes()=1',
           await digest(next+'.'+browser),sidHash)
       ]);
       if((updated.meta?.changes??updated.changes)===1){
         account.expires=until;
         renewal=next;
       }
     }
   }
   if(account.method){
     headers.set('x-alv-factors',JSON.stringify({totp:!!account.mfa,file:!!account.file,mail:!!account.mail,mailer:mailReady(env),microsoft:msReady(env),
       contactEmail:!!account.confirmed_email,contactPhone:!!account.confirmed_phone,savedPhone:!!account.has_phone,smsReady:smsReady(env)}));
   }
   if(account.method&&account.display)headers.set('x-alv-display',encodeURIComponent(account.display));
   if(account.method&&account.owner===account.device&&account.device===headers.get('x-alv-device')){
     headers.set('x-alv-owner','1');
     headers.set('x-alv-confirmed',String(account.confirmed));
     if(account.method==='google'&&account.mfa&&account.staff_until>now)headers.set('x-alv-staff-until',String(account.staff_until));
     if(path==='/api/staff'&&get&&account.method==='google'){
       const health=await sql(`SELECT COUNT(*) accounts,COALESCE(SUM(totp IS NOT NULL),0) authenticators,
        COALESCE(SUM(mail),0) emails, COALESCE(SUM(codes IS NOT NULL),0) files,
        (SELECT COUNT(*) FROM logins WHERE expires>?) sessions,
        (SELECT COUNT(*) FROM security_events WHERE action='rejected' AND at>?) rejected,
        (SELECT COUNT(*) FROM security_events WHERE action='mailFailed' AND at>?) deliveryErrors FROM credentials`,now,now-86400000,now-86400000).first();
       headers.set('x-alv-access-stats',JSON.stringify(health));
     }
   }
   headers.set('x-alv-sub',account.sub);
   // Keep staff permissions tied to the Google identity, independent of the contact address.
   headers.set('x-alv-mail',encodeURIComponent(account.method==='google'&&account.provider_email||account.email));
   headers.set('x-alv-created',String(account.created));
   headers.set('x-alv-expires',String(account.expires));
 }
 const target=new URL(upstream);target.pathname=path;
 if(['/api/forum','/api/forum-profile','/api/forum-image'].includes(path))for(const key of ['id','mode','kind','q','offset']){
    if(params.has(key))target.searchParams.set(key,params.get(key));
 }
 if(path==='/api/file')target.searchParams.set('id',params.get('id')||'');
 const result=await directFetch(target,{method:req.method,headers,body:post?req.body:undefined});
 if(path==='/api/erase'&&post&&account&&result.ok){
   await env.AUTH.batch(['login_activity','logins','known_browsers','challenges','auth_drafts','contact_proofs','credentials','security_events'].map(table=>sql('DELETE FROM '+table+' WHERE sub=?',account.sub)));
   return Response.json({ok:true},{headers:{...base,'Set-Cookie':cookie('session','',0)}});
 }
 const safe=new Headers();
 if(renewal&&result.ok){
   safe.append('Set-Cookie',cookie('browser',browser,rememberedSeconds));
   safe.append('Set-Cookie',cookie('session',renewal,rememberedSeconds));
 }
 if(path==='/api/me')safe.set('x-alv-server-time',String(Date.now()));
 for(const h of ['content-type','content-disposition','referrer-policy','permissions-policy','content-security-policy','x-content-type-options','cache-control','x-frame-options'])if(result.headers.has(h))safe.set(h,result.headers.get(h));
 if(api){
   safe.set('cache-control','private,no-store');
   safe.set('vary','Origin, Sec-Fetch-Site');
   safe.set('cross-origin-resource-policy','same-origin');
 }
 safe.set('x-content-type-options','nosniff');
 safe.set('referrer-policy','no-referrer');
 safe.set('x-frame-options','DENY');
 return new Response(result.body,{headers:safe,status:result.status});
}
export default {async fetch(req,env){try{return await handle(req,env)}catch{return error(503)}}};

