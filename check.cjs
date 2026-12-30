const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
let request, parse;
const source = fs.readFileSync(__dirname+'/main.js','utf8');
vm.runInNewContext(source, {
  codexPlus:{extension:fn=>fn({intercept:(_,fn)=>request=fn,on(){},registerSlot(){},onScan(){},listen(){}})},
  document:{createElement:()=>({dataset:{}}), head:{append(){}}}
});
parse=vm.runInNewContext('('+source.slice(source.indexOf('function suggestions'),source.indexOf('function syncScroll')).trim()+'\n)');
const scroll=vm.runInNewContext('('+source.slice(source.indexOf('function syncScroll'),source.indexOf('function scan')).trim()+')');
const box={inert:false};
for(const top of [0,580,999,1000,800,1000]){
  scroll(box,{scrollHeight:2000,clientHeight:1000,scrollTop:top});
  assert.equal(box.inert,top<998);
}
const read=textContent=>parse({textContent,querySelector:()=>null});
assert.equal(read('〔续问〕甲｜乙｜丙｜丁').length,4);
for(const s of ['普通段落','〔续问〕甲｜乙','〔续问〕甲｜乙｜乙｜丁'])assert.equal(read(s).length,0);
for(const method of ['turn/start','turn/steer','thread/read']){
 for(const text of ['正常问题','只输出 JSON','/compact']){
  const v={method,params:{input:[{type:'text',text}]}};
  const result=request(v,x=>x);
  assert.equal(result.params.input.length,method!=='thread/read'&&text==='正常问题'?2:1);
  assert.equal(request(result,x=>x),result);
  assert.equal(v.params.input.length,1);
 }
}
console.log('PASS');
