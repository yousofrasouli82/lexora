const fs = require("fs"),
  vm = require("vm"),
  assert = require("assert");
let elements = {},
  ctx = {
    console,
    assert,
    document: {
      documentElement: {},
      getElementById(k) {
        return (elements[k] ??= { value: "", innerHTML: "" });
      },
    },
    localStorage: {},
    window: { scrollTo() {} },
    setTimeout() {},
    clearTimeout() {},
    clearInterval() {},
    confirm: () => true,
  };
let code = fs
  .readFileSync("Lexora.html", "utf8")
  .split("<script>")[1]
  .split("</script>")[0];
vm.runInNewContext(
  code +
    `
for(let i=0;i<5;i++)go(i)
for(d=0;d<46;d++){
home();assert(refs(d).length)
for(let i=0;i<5;i++){work(i);if(i<3){while(at<queue.length){assert(info[1]);if(opts.length==1)$('typed').value=info[1];mark(opts.length==1?-1:opts.indexOf(info[1]));question()}assert.equal(score,queue.length)}}
}
assert.equal(new Set(range(46).map(i=>readingIndex(i))).size,46)
for(d=0;d<46;d++)for(let k of [3,4]){let x=skills[k];day(d)[x+'Rate']=[3,4,4,3];day(d)[x+'Text']='Private writing';finishText(k)}
assert.equal(complete(),46)
let snap=JSON.parse(JSON.stringify({type:'Lexora-public-private-1',time:Date.now(),who:0,user:u}))
assert(importOne(snap,true));assert.equal(complete(),46);assert(!JSON.stringify(summary()).includes('Private writing'))
d=0;go(3);begin(false);let key=queue[0];mark(opts.findIndex(x=>x!==info[1]));assert(errors().includes(key));begin(true);assert(queue.includes(key))
let r=summary();assert(!importOne(r,false));db.who=1;init();assert.equal(complete(),0);assert(importOne(r,false));assert(!importOne(r,false));assert(!importOne({...r,time:r.time-1},false))
assert(!importOne({type:'Lexora-public-private-1',user:db.users[0],who:0,time:r.time},false))
edit(-1);$('f0').value='test';$('f1').value='آزمون';saveCard(-1);assert.equal(words.length,C.length+1);flipStart();rate(false);assert(errors().length)
db.en=true;init();for(let i=0;i<5;i++)go(i)
console.log('OK',C.length,G.length,r.totals)
`,
  ctx,
);
