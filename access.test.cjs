const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const inspect=require('./access.js'),run=require('./access-watch.cjs');
const g={account:'A',product:'V',since:100,until:300};
const e={account:'A',product:'V',at:100,event:'one',outcome:'served',usd_micro:123};
const audit=(usage,gaps=[g])=>inspect({start:50,end:400,usage,gaps});
assert.equal(audit([e,e]).total,123);
for(const patch of [{at:99},{at:300},{product:'B'},{account:'B'}])assert.equal(audit([{...e,...patch}]).total,0);
assert.equal(audit([e],[]).total,0);
assert.equal(audit([]).cases[0].status,'no evidence');
assert.equal(audit([{...e,outcome:'denied',usd_micro:0}]).cases[0].status,'denial observed');
assert.throws(()=>audit([e,{...e,usd_micro:1}]));
assert.throws(()=>audit([e],[g,g]));
assert.throws(()=>audit([{...e,usd_micro:-1}]));
const dir=fs.mkdtempSync(require('node:os').tmpdir()+'/vyldor-');
try{
 const file=dir+'/test.db',db=new(require('node:sqlite').DatabaseSync)(file);
 db.exec(fs.readFileSync('access.sql','utf8'));
 db.exec("INSERT INTO access_sync VALUES(86500,86510); INSERT INTO refund_gaps VALUES('A','V',100,NULL); INSERT INTO ai_activity VALUES('one','A','V',100,'served',123),('two','A','V',86500,'served',80)");
 db.close();
 assert.equal(run(file,86520).total,123);assert.throws(()=>run(file,99000));
}finally{fs.rmSync(dir,{recursive:true})}
const go={},report={};
const ctx=vm.createContext({document:{getElementById:id=>({go,report})[id]}});
vm.runInContext(fs.readFileSync('access.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('access.html','utf8').split('<script>')[1].split('</script>')[0],ctx);
go.onclick();assert.match(report.innerHTML,/\$38.70/);go.onclick();assert.match(report.innerHTML,/\$4.10/);assert.match(report.innerHTML,/unverified/);assert.match(report.innerHTML,/denied/);
console.log('Access audit, SQLite snapshot and sample flow passed');
