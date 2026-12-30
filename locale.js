'use strict';
// The setting is device-specific. Only a resolved BCP 47 tag reaches Intl or the vault.
const uiNames = Object.freeze({'pt-BR':'Português (Brasil)',en:'English',es:'Español','zh-CN':'简体中文',ru:'Русский',ar:'العربية'});
const uiAuto = {'pt-BR':'Automático',en:'Automatic',es:'Automático','zh-CN':'自动',ru:'Автоматически',ar:'تلقائي'};
function detectLanguage(source=globalThis.navigator){
  for(const tag of [...(source?.languages||[]),source?.language]){
    if(typeof tag!=='string')continue;
    const base=tag.trim().toLowerCase().split(/[-_]/)[0];
    const found=Object.keys(uiNames).find(k=>k.split('-')[0]===base);
    if(found)return found;
  }
  return 'pt-BR';
}
const isUIChoice=key=>key==='auto'||Object.hasOwn(uiNames,key);
let uiChoice='auto',hasUIChoice=false;
function chooseLanguage(key){
  if(!isUIChoice(key))return;
  uiChoice=key;hasUIChoice=true;
  try{localStorage.setItem('alv-ui-lang',key)}catch{}
}
function currentLanguage(){
  return uiChoice==='auto'?detectLanguage():uiChoice;
}
function textDirection(tag){
  document.documentElement.lang=tag;
  document.documentElement.dir=tag==='ar'?'rtl':'ltr';
}
function languageOptions(){
  const detected=detectLanguage();
  const options={auto:uiAuto[currentLanguage()]+' · '+uiNames[detected],...uiNames};
  return Object.entries(options).map(([v,l])=>'<option value="'+v+'" dir="auto" '+(v===uiChoice?'selected':'')+'>'+l+'</option>').join('');
}
// Retain an explicit choice on the hop from the public chat to the account origin.
function passLanguage(url){
  if(hasUIChoice)url.searchParams.set('lang',uiChoice);
}
try{
  const saved=localStorage.getItem('alv-ui-lang');
  if(isUIChoice(saved)){uiChoice=saved;hasUIChoice=true}
}catch{}
const requestedUI=new URLSearchParams(location.search).get('lang');
if(isUIChoice(requestedUI)){
  chooseLanguage(requestedUI);
  // Do not let a stale redirect overrule the next manual choice on refresh.
  try{
    const clean=new URL(location.href);
    clean.searchParams.delete('lang');
    history.replaceState(history.state,'',clean.pathname+clean.search+clean.hash);
  }catch{}
}
textDirection(currentLanguage());
function translatedText(s,lang){
  if(lang==='pt-BR'||typeof s!=='string')return s;
  const list=Object.hasOwn(translations,s)?translations[s]:null;
  const col={en:0,es:1,'zh-CN':2,ru:3,ar:4}[lang];
  return list?.[col]??list?.[0]??s;
}
