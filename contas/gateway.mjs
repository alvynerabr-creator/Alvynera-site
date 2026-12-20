// Independent account origin. Never forward browser cookies, identity headers or OAuth codes to the storefront.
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
async function identity(jwt,client,nonce){
 if(typeof jwt!=='string'||jwt.length>8192)throw Error();
 const parts=jwt.split('.');
 if(parts.length!==3)throw Error();
 const h=decode(parts[0]);
 if(h.alg!=='RS256'||typeof h.kid!=='string'||h.crit)throw Error();
 const response=await directFetch(googleKeys);
 if(!response.ok)throw Error();
 const jwk=(await response.json()).keys.find(k=>k.kid===h.kid&&k.kty==='RSA'&&k.use==='sig'&&k.alg==='RS256');
 if(!jwk)throw Error();
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,un64(parts[2]),encoder.encode(parts[0]+'.'+parts[1])))throw Error();
 const c=decode(parts[1]),now=Math.floor(Date.now()/1000);
 if(!['accounts.google.com','https://accounts.google.com'].includes(c.iss)||c.aud!==client||(c.azp&&c.azp!==client)||c.nonce!==nonce||
    !Number.isInteger(c.exp)||c.exp<=now||!Number.isInteger(c.iat)||c.iat>now+60||c.iat<now-600||
    typeof c.sub!=='string'||!/^[a-zA-Z0-9_-]{1,128}$/.test(c.sub)||c.email_verified!==true||typeof c.email!=='string'||!/^[^\s@]+@[^\s@]+$/.test(c.email))throw Error();
 return c;
}
async function handle(req,env){
 const url=new URL(req.url),path=url.pathname,params=url.searchParams,origin=url.origin;
 if(url.protocol!=='https:'||origin!==env.ALV_ACCOUNT_ORIGIN||origin===upstream||!env.AUTH||!(env.ALV_GATEWAY_SECRET?.length>=43))return error(503);
 const ready=!!(env.GOOGLE_CLIENT_SECRET&&env.GOOGLE_CLIENT_ID);
 if(req.method==='GET'&&path==='/auth/ready')return Response.json({ready},{headers:base});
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
 if(path.startsWith('/api/')&&site&&site!=='same-origin'&&!(get&&site==='none'))return error(403);
 const callback=origin+'/auth/google/return';
 if(get&&path==='/auth/google'){
   const state=random(),verifier=random(),nonce=random();
   await env.AUTH.batch([sql('DELETE FROM attempts WHERE expires<=?',now),sql('DELETE FROM logins WHERE expires<=?',now),
     sql('INSERT INTO attempts VALUES(?,?,?,?,?)',await digest(state),nonce,verifier,Number(params.get('remember')==='1'),now+300000)]);
   const q=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:callback,response_type:'code',scope:'openid email',nonce,state,code_challenge:await digest(verifier),code_challenge_method:'S256',prompt:'select_account'});
   const invite=params.get('ref')||'';
   return redirect('https://accounts.google.com/o/oauth2/v2/auth?'+q,cookie('state',state,300),cookie('invite',/^[a-f0-9]{16}$/.test(invite)?invite:'',300));
 }
 // An opaque first-party browser cookie survives logout. It grants no session by itself.
 const browser=value(req,'browser');
 const sid=value(req,'session'),sidHash=sid&&browser?await digest(sid+'.'+browser):'';
 if(get&&path==='/auth/google/return'){
   const reset=cookie('state','',0),failed=()=>redirect('/?login=failed#conta',reset);
   const state=value(req,'state');
   if(params.has('error')||params.getAll('state').length!==1||params.getAll('code').length!==1||
      !state||state!==params.get('state')||!params.get('code')||params.get('code').length>4096)return failed();
   const a=await sql('DELETE FROM attempts WHERE id=? AND expires>? RETURNING *',await digest(state),now).first();
   if(!a)return failed();
   try{
     const body=new URLSearchParams({code:params.get('code'),client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,
       redirect_uri:callback,grant_type:'authorization_code',code_verifier:a.verifier});
     const res=await directFetch('https://oauth2.googleapis.com/token',{method:'POST',body});
     if(!res.ok)return failed();
     const who=await identity((await res.json()).id_token,env.GOOGLE_CLIENT_ID,a.nonce);
     const agent=req.headers.get('user-agent')||'';
     const device=(/Android/.test(agent)?'Android':/iPhone|iPad/.test(agent)?'iOS':/Windows/.test(agent)?'Windows':/Macintosh/.test(agent)?'macOS':/Linux/.test(agent)?'Linux':'Dispositivo')+' · '+(/Edg/.test(agent)?'Edge':/Firefox/.test(agent)?'Firefox':/Chrome/.test(agent)?'Chrome':/Safari/.test(agent)?'Safari':'Navegador');
     const secret=random(),seconds=a.remember?2592000:43200,browserId=browser||random();
     const loginId=await digest(secret+'.'+browserId);
     await env.AUTH.batch([sql('DELETE FROM logins WHERE id=?',sidHash),sql('INSERT INTO logins VALUES(?,?,?,?,?)',loginId,who.sub,who.email.toLowerCase(),now,now+1000*seconds),
       sql('DELETE FROM login_activity WHERE created<?',now-90*86400000),
       sql('INSERT INTO login_activity VALUES(?,?,?,?,?)',crypto.randomUUID(),who.sub,loginId,device,now)]);
     const ref=value(req,'invite');
     return redirect(/^[a-f0-9]{16}$/.test(ref)?'/?ref='+ref+'#conta':'/#conta',reset,cookie('invite','',0),cookie('browser',browserId,180*86400),cookie('session',secret,a.remember?seconds:undefined));
   }catch{return failed()}
 }
 if(path.startsWith('/auth/'))return error(404);
 const api=path.startsWith('/api/');
 if(!api&&(!get||!(path==='/'||/^\/[\w-]+\.(html|css|js)$/.test(path)||/^\/assets\/[\w.-]+$/.test(path))))return error(404);
 const account=api&&sidHash?await sql('SELECT sub,email,created,expires FROM logins WHERE id=? AND expires>?',sidHash,now).first():null;
 if(path==='/api/devices'){
   if(!account)return error(401);
   if(post){
     const id=await deviceRequest(req);
     if(typeof id!=='string')return id;
     await sql('DELETE FROM logins WHERE sub=? AND id<>? AND id=(SELECT link FROM login_activity WHERE id=? AND sub=?)',account.sub,sidHash,id,account.sub).run();
   }
   const rows=await sql('SELECT a.id,a.device,a.created,a.link=? AS current, COALESCE(l.expires,0)>? AS active FROM login_activity a LEFT JOIN logins l ON l.id=a.link WHERE a.sub=? ORDER BY a.created DESC LIMIT 50',sidHash,now,account.sub).all();
   return Response.json({entries:rows.results},{headers:base});
 }
 if(path==='/api/logout'||path==='/api/logout-all'){
   if(!post)return error(405);
   if(account)await (path==='/api/logout-all'?sql('DELETE FROM logins WHERE sub=?',account.sub):sql('DELETE FROM logins WHERE id=?',sidHash)).run();
   return Response.json({ok:true},{headers:{...base,'Set-Cookie':cookie('session','',0)}});
 }
 if(post&&!account)return error(401);
 const headers=new Headers();
 if(post){
   headers.set('origin',origin);headers.set('x-alvynera','1');headers.set('content-type',req.headers.get('content-type')||'application/json');
 }
 if(api&&account){
   headers.set('x-alv-gateway',env.ALV_GATEWAY_SECRET);
   headers.set('x-alv-device',await digest('browser.'+browser));
   headers.set('x-alv-sub',account.sub);
   headers.set('x-alv-mail',encodeURIComponent(account.email));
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
   await env.AUTH.batch([sql('DELETE FROM login_activity WHERE sub=?',account.sub),sql('DELETE FROM logins WHERE sub=?',account.sub)]);
   return Response.json({ok:true},{headers:{...base,'Set-Cookie':cookie('session','',0)}});
 }
 const safe=new Headers();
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

