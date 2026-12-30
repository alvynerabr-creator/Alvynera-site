'use strict';
function campaignInput(value){
 const raw=String(value).trim().replace(/^R\$\s*/i,'');
 const english=/^(\d{1,7}|\d{1,3}(?:,\d{3})+)\.(\d{1,2})$/.exec(raw);
 if(english)return Number(english[1].replace(/,/g,''))*100+Number(english[2].padEnd(2,'0'));
 const m=/^(\d{1,7}|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/.exec(raw);
 return m?Number(m[1].replace(/\./g,''))*100+Number((m[2]||'').padEnd(2,'0')):NaN;
}
