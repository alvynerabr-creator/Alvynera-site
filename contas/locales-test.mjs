import {accessScript} from './access-ui.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const langSource=[read('languages.js'),read('locale.js'),read('dictionary.js')].join('\n');
function setup(list,stored,query='',deny=false){
  const db=new Map([['alv-ui-lang',stored]]);
  const ctx=vm.createContext({navigator:{languages:list,language:list[0]},document:{documentElement:{}},URLSearchParams,location:{search:query},
   localStorage:{getItem(k){if(deny)throw Error();return db.get(k)},setItem(k,v){if(deny)throw Error();db.set(k,v)}}});
  const run=code=>vm.runInContext(code,ctx);
  run(langSource);
  return {ctx,run,db};
}
for(const [list,want] of [[['pt-PT'],'pt-BR'],[['zh-Hans-CN'],'zh-CN'],[['zh-TW'],'zh-CN'],[['RU_ru'],'ru'],[['ar-EG'],'ar'],[['fr','es-MX'],'es'],[['en-GB'],'en'],[['fr','de'],'pt-BR'],[[],'pt-BR']]){
 const {ctx,run}=setup(list);
 assert.equal(ctx.document.documentElement.dir,want==='ar'?'rtl':'ltr');
 assert.equal(ctx.document.documentElement.lang,want);
 assert.equal(run('currentLanguage()'),want);
 assert.equal(run('languageOptions().match(/<option /g).length'),7);
 assert.match(run('languageOptions()'),/value="auto"[^>]*selected/);
}
const a=setup(['ru-RU'],'ar');
assert.equal(a.run("currentLanguage()"),'ar');
a.run("chooseLanguage('auto')");
assert.equal(a.db.get('alv-ui-lang'),'auto');
assert.equal(a.run('currentLanguage()'),'ru');
assert.equal(setup(['zh'],'__proto__').run('currentLanguage()'),'zh-CN');
assert.equal(setup(['ar'],'en','?lang=zh-CN').run('currentLanguage()'),'zh-CN');
assert.equal(setup(['ar'],'es','?lang=constructor').run('currentLanguage()'),'es');
assert.equal(setup(['ru'],null,'',true).run("chooseLanguage('zh-CN');currentLanguage()"),'zh-CN');
for(const [lng,name] of [['ar','اللغة'],['ru','Язык'],['zh-CN','语言']]){
 assert.equal(a.run("translatedText('Idioma','"+lng+"')"),name);
 assert.equal(a.run("translatedText('123-456','"+lng+"')"),'123-456');
}
const scripts=[...read('index.html').matchAll(/<script src="([^?"]+)/g)].map(m=>read(m[1]));
const elements=new Map(),handlers={},events={};
const noop=()=>{};
function get(k){
 if(!elements.has(k)){
   const el={
     append:noop,value:'',innerHTML:'',dataset:{},style:{removeProperty:noop},classList:{toggle:noop,remove:noop,add:noop},
     setAttribute:noop,addEventListener:(type,h)=>{handlers[k+type]=h},querySelectorAll:()=>[],
     matches:()=>false,replaceChildren(){this.innerHTML=''},close(){this.open=false},showModal(){this.open=true},
     querySelector:()=>null,focus:noop
   };
   elements.set(k,el);
 }
 return elements.get(k)
}
const document={createTreeWalker:()=>({nextNode:()=>false}),createElement:()=>({remove:noop}),documentElement:{dataset:{}},querySelector:get,querySelectorAll:()=>[],addEventListener:(key,fn)=>{handlers[key]=fn}};
const location={hostname:'localhost',origin:'http://localhost',pathname:'/',search:'',hash:''};
const history={replaceState(a,b,link){location.hash=link.startsWith('#')?link:''}};
const click=async(action,value='')=>handlers.click({target:{closest:()=>({dataset:{do:action,v:value}})}});
let opened=0;
const ctx=vm.createContext({navigator:{languages:['zh-CN']},NodeFilter:{SHOW_TEXT:4},assert,document,history,location,URLSearchParams,structuredClone,crypto,TextEncoder,TextDecoder,FormData,
 setTimeout:noop,setInterval:noop,clearTimeout:noop,requestAnimationFrame:noop,matchMedia:()=>({matches:false}),
 window:{matchMedia:()=>({matches:false}),addEventListener:(k,fn)=>{events[k]=fn}},indexedDB:{open:()=>{opened++;throw Error('guest storage')}},
 localStorage:{getItem:()=>null},click,events,handlers,innerWidth:390});
await vm.runInContext(scripts.join('\n'),ctx);

assert.equal(document.documentElement.lang,'zh-CN');
assert.match(get('#hero').innerHTML,/今天想/);
get('#msg').value='Idioma';
ctx.navigator.languages=['ar-SA'];
events.languagechange();
assert.equal(document.documentElement.dir,'rtl');
assert.equal(get('#msg').value,'Idioma');
assert.match(get('#top').innerHTML,/تسجيل الدخول/);
vm.runInContext("chooseLanguage('ru'); state.lang=currentLanguage();render()",ctx);
ctx.navigator.languages=['en-US'];
events.languagechange();
assert.equal(document.documentElement.lang,'ru');
assert.equal(document.documentElement.dir,'ltr');
assert.match(get('#hero').innerHTML,/Что создадим/);
vm.runInContext("session={signed:true,vaultId:'demo'};openHub('prefs');",ctx);
assert.match(get('#market').innerHTML,/value="ru"[^>]*selected/);
await handlers.change({target:{dataset:{option:'lang'},value:'auto'}});
assert.equal(document.documentElement.lang,'en');
assert.match(get('#market').innerHTML,/value="auto"[^>]*selected/);
console.log('OK: 6 locales, device preferences, fallback, RTL, guest, settings and draft preservation.');
// Render sign-in against a local options stub, without loading providers or credentials.
for(const [tag,code,label] of [['zh-Hans','zh-CN','登录'],['ru-RU','ru','Войти'],['ar-EG','ar','الدخول']]){
 const elements=new Map();
 function element(id){
   if(!elements.has(id))elements.set(id,{setAttribute:noop,querySelectorAll:()=>[],querySelector:element,addEventListener:noop,scrollIntoView:noop,options:[{}]});
   return elements.get(id);
 }
 const doc={documentElement:{},getElementById:element,addEventListener:noop},saved=new Map(),requests=[];
 const auth=vm.createContext({URL,location:new URL('https://account.invalid/auth/entrar'),navigator:{languages:[tag]},document:doc,
   window:{addEventListener:noop,scrollTo:noop},
   localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},
   fetch:async(path,options)=>{requests.push(options.headers['x-alv-language']);return {ok:true,json:async()=>({microsoft:true})}}});
 vm.runInContext('('+accessScript.toString()+')({}, {}, null)',auth);
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(requests,[code]);
 assert.ok(element('card').innerHTML.includes(label),element('notice').textContent);
 assert.equal(doc.documentElement.dir,code==='ar'?'rtl':'ltr');
 const picker=element('language');
 assert.equal(picker.value,'auto');
 picker.value='pt-BR';picker.onchange();
 assert.equal(doc.documentElement.dir,'ltr');
 assert.equal(saved.get('alv-ui-lang'),'pt-BR');
 assert.ok(element('card').innerHTML.includes('Entrar na Alvynera'));
}
console.log('OK: localized account entry and language override.');
