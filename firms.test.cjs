const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),voicePlan=require('./calc.js');
const html=fs.readFileSync('index.html','utf8'),nodes={};
const doc={getElementById(id){
 assert(html.includes('id="'+id+'"'),id);
 return nodes[id]??={value:html.split('id="'+id+'"')[1].split('>')[0].match(/value="([^"]*)"/)?.[1]||'',replaceChildren(){this.table=null},append(t){this.table=t},click(){this.onclick()},scrollIntoView(){}};
},createElement(){return {rows:[],insertRow(){const r=[];this.rows.push(r);return {append(c){r.push(c.textContent)}}}}}};
vm.runInNewContext(fs.readFileSync('view.js','utf8'),{document:doc,window:{addEventListener(){}},location:{hash:'#uk-firms',search:''},URLSearchParams,voicePlan});
assert.equal(nodes.currency.value,'GBP');
assert.match(nodes.summary.textContent,/£31.00/);
assert.equal(nodes.list.table.rows[1][1],'—');
nodes.accounts.value='0\n490\n490,01';nodes.accounts.oninput();
assert.match(nodes.summary.textContent,/1 of 3.*£0.01/);
nodes.accounts.value='100\t200';nodes.accounts.oninput();assert.equal(nodes.list.table,null);
nodes.format.value='pair';nodes.format.onchange();assert.equal(nodes.list.table.rows[1][1],100);
assert.equal(voicePlan({billed:490,calls:null,minutes:0,plan:49,fixed:0,margin:30,rate:.1}).limit,null);
