const assert=require('node:assert/strict');
const plan=require('./calc.js');
const sample={calls:100,minutes:2,rate:0.1,plan:49,fixed:0,margin:30};
assert.deepEqual(plan(sample),{spend:2000,left:2900,limit:4.9,target:3.43,required:2858,calls:100,budget:3430,margin:30});
assert.equal(plan({...sample,minutes:8}).spend,8000);
assert.equal(plan({...sample,minutes:8}).left,-3100);
assert.equal(plan({...sample,fixed:49.01}).limit,null);
assert.equal(plan({...sample,rate:0.0001,minutes:0.01}).spend,1);
for (const v of [{calls:0},{calls:0.1},{minutes:-1},{rate:0},{fixed:null},{margin:100},{rate:'NaN'},{rate:200}])assert.throws(()=>plan({...sample,...v}));
for(let j=1;j<=10000;j++){
 const v={...sample,margin:j%96,rate:((j%970+1)/10000).toFixed(4),calls:j%246+1,minutes:(j%713/100).toFixed(2)};
 const p=plan(v);
 const cost=(n)=>BigInt(v.calls)*BigInt(Math.round(v.rate*10000))*BigInt(n);
 const max=BigInt(p.budget)*10000n,centi=Math.round(p.target*100);
 assert(cost(centi)<=max && cost(centi+1)>max);
 assert(p.required*(100-v.margin)>=p.spend*100 && (p.required-1)*(100-v.margin)<p.spend*100);
}
console.log('10,000 budget and price checks passed plus example and validation cases');
assert.equal(plan({...sample,billed:800}).left,-3100);
assert.equal(plan({...sample,billed:200.1}).spend,2001);
assert.throws(()=>plan({...sample,billed:-4}));
