// Independent account origin. Never forward browser cookies, identity headers or OAuth codes to the storefront.
const upstream='https://alvynera-aurora.duskybard1024.chatgpt.site';
const encoder=new TextEncoder();
const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const random=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const digest=async str=>b64(await crypto.subtle.digest('SHA-256',encoder.encode(str)));
const un64=str=>Uint8Array.from(atob(str.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
const decode=str=>JSON.parse(new TextDecoder().decode(un64(str)));
const base={'cache-control':'private, no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','content-security-policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'"};
const cookie=(name,value,age)=>'__Host-alv-'+name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax'+(age===undefined?'':'; Max-Age='+age);
const value=(req,name)=>req.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith('__Host-alv-'+name+'='))?.split('=')[1]||'';
const redirect=(url,...cookies)=>{
 const headers=new Headers({...base,location:url}); for(const v of cookies)headers.append('Set-Cookie',v);
 return new Response(null,{status:303,headers});
};
const error=(code=400)=>Response.json({error:'Não foi possível validar o acesso.'},{headers:base,status:code});
const googleKeys='https://www.googleapis.com/oauth2/v3/certs';
async function identity(jwt,client,nonce){
 if(typeof jwt!=='string'||jwt.length>8192)throw Error();
 const parts=jwt.split('.');
 if(parts.length!==3)throw Error();
 const h=decode(parts[0]);
 if(h.alg!=='RS256'||typeof h.kid!=='string'||h.crit)throw Error();
 const response=await fetch(googleKeys,{redirect:'error'});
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
 if(url.protocol!=='https:'||origin!==env.ALV_ACCOUNT_ORIGIN||origin===upstream||!env.AUTH||!env.GOOGLE_CLIENT_SECRET||!env.GOOGLE_CLIENT_ID||!(env.ALV_GATEWAY_SECRET?.length>=43))return error(503);
 const sql=(q,...v)=>env.AUTH.prepare(q).bind(...v),now=Date.now();
 const get=req.method==='GET',post=req.method==='POST';
 if(!get&&(!post||req.headers.get('origin')!==origin||req.headers.get('x-alvynera')!=='1'))return error(403);
 const callback=origin+'/auth/google/return';
 if(get&&path==='/auth/google'){
   const state=random(),verifier=random(),nonce=random();
   await env.AUTH.batch([sql('DELETE FROM attempts WHERE expires<=?',now),sql('DELETE FROM logins WHERE expires<=?',now),
     sql('INSERT INTO attempts VALUES(?,?,?,?,?)',await digest(state),nonce,verifier,Number(params.get('remember')==='1'),now+300000)]);
   const q=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:callback,response_type:'code',scope:'openid email',nonce,state,code_challenge:await digest(verifier),code_challenge_method:'S256',prompt:'select_account'});
   const invite=params.get('ref')||'';
   return redirect('https://accounts.google.com/o/oauth2/v2/auth?'+q,cookie('state',state,300),cookie('invite',/^[a-f0-9]{16}$/.test(invite)?invite:'',300));
 }
 const sid=value(req,'session'),sidHash=sid?await digest(sid):'';
 if(get&&path==='/auth/google/return'){
   const reset=cookie('state','',0),failed=()=>redirect('/?login=failed#conta',reset);
   const state=value(req,'state');
   if(!state||state!==params.get('state')||!params.get('code'))return failed();
   const a=await sql('DELETE FROM attempts WHERE id=? AND expires>? RETURNING *',await digest(state),now).first();
   if(!a)return failed();
   try{
     const body=new URLSearchParams({code:params.get('code'),client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,
       redirect_uri:callback,grant_type:'authorization_code',code_verifier:a.verifier});
     const res=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body,redirect:'error'});
     if(!res.ok)return failed();
     const who=await identity((await res.json()).id_token,env.GOOGLE_CLIENT_ID,a.nonce);
     const agent=req.headers.get('user-agent')||'';
     const device=(/Android/.test(agent)?'Android':/iPhone|iPad/.test(agent)?'iOS':/Windows/.test(agent)?'Windows':/Macintosh/.test(agent)?'macOS':/Linux/.test(agent)?'Linux':'Dispositivo')+' · '+(/Edg/.test(agent)?'Edge':/Firefox/.test(agent)?'Firefox':/Chrome/.test(agent)?'Chrome':/Safari/.test(agent)?'Safari':'Navegador');
     const secret=random(),seconds=a.remember?2592000:43200;
     await env.AUTH.batch([sql('DELETE FROM logins WHERE id=?',sidHash),sql('INSERT INTO logins VALUES(?,?,?,?,?)',await digest(secret),who.sub,who.email.toLowerCase(),now,now+1000*seconds),
       sql('DELETE FROM login_activity WHERE created<?',now-90*86400000),
       sql('INSERT INTO login_activity VALUES(?,?,?,?,?)',crypto.randomUUID(),who.sub,await digest(secret),device,now)]);
     const ref=value(req,'invite');
     return redirect(/^[a-f0-9]{16}$/.test(ref)?'/?ref='+ref+'#conta':'/#conta',reset,cookie('invite','',0),cookie('session',secret,a.remember?seconds:undefined));
   }catch{return failed()}
 }
 if(path.startsWith('/auth/'))return error(404);
 const api=path.startsWith('/api/');
 if(!api&&(!get||!(path==='/'||/^\/[\w-]+\.(html|css|js)$/.test(path)||/^\/assets\/[\w.-]+$/.test(path))))return error(404);
 const account=api&&sidHash?await sql('SELECT sub,email,created,expires FROM logins WHERE id=? AND expires>?',sidHash,now).first():null;
 if(path==='/api/devices'){
   if(!account)return error(401);
   if(post){
     const {id}=await req.json();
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
 const headers=new Headers();
 if(post){
   headers.set('origin',origin);headers.set('x-alvynera','1');headers.set('content-type',req.headers.get('content-type')||'application/json');
 }
 if(api&&account){
   headers.set('x-alv-gateway',env.ALV_GATEWAY_SECRET);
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
 const result=await fetch(target,{method:req.method,headers,body:post?req.body:undefined,redirect:'error'});
 if(path==='/api/erase'&&post&&account&&result.ok){
   await env.AUTH.batch([sql('DELETE FROM login_activity WHERE sub=?',account.sub),sql('DELETE FROM logins WHERE sub=?',account.sub)]);
   return Response.json({ok:true},{headers:{...base,'Set-Cookie':cookie('session','',0)}});
 }
 const safe=new Headers();
 for(const h of ['content-type','content-disposition','referrer-policy','permissions-policy','content-security-policy','x-content-type-options','cache-control','x-frame-options'])if(result.headers.has(h))safe.set(h,result.headers.get(h));
 if(api)safe.set('cache-control','private,no-store');
 return new Response(result.body,{headers:safe,status:result.status});
}
export default {async fetch(req,env){try{return await handle(req,env)}catch{return error(503)}}};

