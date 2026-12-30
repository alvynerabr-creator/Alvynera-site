'use strict';
// Shared integer math. Never accept the result of a calculation from a client.
function campaignSplit(cents,slots){
 if(!Number.isSafeInteger(cents)||!Number.isSafeInteger(slots)||slots<1||slots>1000000||cents<5*slots||cents>100000000)return null;
 const units=Math.floor(cents/(slots*5));
 return {coins:units*2,participants:units*2*slots,platform:units*3*slots,unused:cents-units*5*slots};
}
function campaignInput(value){
 const raw=String(value).trim().replace(/^R\$\s*/i,'');
 const english=/^(\d{1,7}|\d{1,3}(?:,\d{3})+)\.(\d{1,2})$/.exec(raw);
 if(english)return Number(english[1].replace(/,/g,''))*100+Number(english[2].padEnd(2,'0'));
 const m=/^(\d{1,7}|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/.exec(raw);
 return m?Number(m[1].replace(/\./g,''))*100+Number((m[2]||'').padEnd(2,'0')):NaN;
}
