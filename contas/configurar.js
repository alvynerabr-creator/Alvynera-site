'use strict';
const el=id=>document.getElementById(id);
const input=el('origin'),key=el('key');
const hint=el('hint').textContent;
let timer;
function feedback(message){
 clearTimeout(timer);
 el('feedback').textContent=message;
 timer=setTimeout(()=>el('feedback').textContent='',4200);
}
function update(){
 const address=input.value.trim();
 el('result').hidden=true;
 el('uri').textContent='';el('msUri').textContent='';
 el('hint').textContent=address?'Use apenas a origem HTTPS do Worker, sem caminho, e-mail ou credenciais.':hint;
 if(!/^https:\/\/[a-z0-9.-]+\/?$/i.test(address))return;
 let u;
 try{u=new URL(address)}catch{return}
 if(!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(u.hostname))return;
 if(/(^|\.)(github\.io|chatgpt\.site|seudominio\.com|example\.(org|com|net)|invalid|localhost|test)$/.test(u.hostname))return;
 el('uri').textContent=u.origin+'/auth/google/return';
 el('msUri').textContent=u.origin+'/auth/microsoft/return';
 el('result').hidden=false;
 el('hint').textContent='ALV_ACCOUNT_ORIGIN = '+u.origin;
}
function reset(){
 key.value='';key.type='password';el('reveal').textContent='Mostrar';
 el('generate').hidden=false;el('keyArea').hidden=true;
}
async function copy(text){
 if(!text)return;
 try{await navigator.clipboard.writeText(text);feedback('Copiado.')}
 catch{feedback('O navegador bloqueou a cópia. Selecione o texto para copiar.')}
}
input.addEventListener('input',update);
el('copyMsUri').onclick=()=>copy(el('msUri').textContent);
el('copyUri').onclick=()=>copy(el('uri').textContent);
el('generate').onclick=()=>{
 if(!window.isSecureContext||window.top!==window.self||!window.crypto?.getRandomValues){
   feedback('Abra esta página diretamente em uma aba HTTPS do seu navegador.');return
 }
 if(key.value)return;
 const bytes=crypto.getRandomValues(new Uint8Array(32));
 key.value=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 bytes.fill(0);
 el('generate').hidden=true;el('keyArea').hidden=false;
};
el('reveal').onclick=()=>{
 key.type=key.type==='password'?'text':'password';
 el('reveal').textContent=key.type==='password'?'Mostrar':'Ocultar';
};
el('copySecret').onclick=()=>copy(key.value);
el('clear').onclick=reset;
window.addEventListener('pagehide',reset);
window.addEventListener('pageshow',()=>{reset();update()});
reset();update();
