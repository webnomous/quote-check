'use strict'
const assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const {check,importRates}=require('./skills/quote-check/scripts/math.js')
const example=require('./sample.json')
const test=q=>check({...example,...q})
const a=test({})
assert.deepEqual([a.requested,a.effective,a.adjustment,a.serviceCharge,a.deposit,a.balance,a.total,a.marginPct.toFixed(2),a.maxCut,a.maxDiscountBps,a.requiredTotal],
  [33900,26000,7900,10000,52500,157500,210000,'28.81',22598,999,213572])
assert.equal(test({discount:9.99}).meets,true)
assert.equal(test({discount:10}).meets,false)
assert.equal(test({target:100}).maxCut,null)
assert.equal(test({target:100}).requiredTotal,null)
assert.equal(test({target:100,fixed:0,variable:0}).meets,true)
assert.equal(test({base:0,rate:0,minimum:0}).marginPct,null)
assert.equal(test({base:0,rate:0,minimum:0}).meets,false)
assert.equal(test({minimum:3000}).maxCut,0)
assert.equal(test({minimum:3000}).savings,0)
assert.equal(test({discount:0,minimum:0,service:50,base:0.01,rate:0,deposit:25}).deposit,1)
assert.equal(test({base:0,rate:0.07,minimum:0,quantity:1,discount:50}).requested,4)
for (const bad of [{fixed:''},{target:-1},{service:101},{deposit:100.01},{quantity:1.5},{quantity:10001},{minimum:0.001},{base:NaN},{rate:'19'},{discount:null},{send:true}]) {
  assert.throws(()=>test(bad))
}
const sample={coversStudio:1,project:{low:1,high:80,count:20,minimum:15,fee:10,deposit:40,
  packages:[{base:22.36,price:3.64}],extras:[{rate:1.54,byUnit:true},{rate:7.65,byUnit:false}]}}
assert.deepEqual(importRates(sample,1,[1,2]),{base:30.01,rate:5.18,quantity:20,minimum:15,service:10,deposit:40})
assert.throws(()=>importRates(sample,1,[1,1]))
assert.throws(()=>importRates(sample,0))
assert.throws(()=>importRates(sample,1,[3]))
let seed=73511
function pick(max) {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%max}
for (let i=0;i<2048;i++) {
  const quantity=1+pick(5),rate=pick(92),base=pick(190),minimum=pick(210),fee=pick(10001)
  const fixed=pick(80),variable=pick(50),goal=pick(10001),pct=pick(10001)
  const r=check({quantity,rate:rate/100,base:base/100,minimum:minimum/100,fixed:fixed/100,variable:variable/100,
    service:fee/100,target:goal/100,discount:pct/100,deposit:pick(10001)/100})
  const total=quantity*rate+base,cost=fixed+quantity*variable
  const pay=x=>Math.round(Math.max(minimum,total-x)*(10000+fee)/10000)
  const ok=n=>n>0&&(n-cost)*10000>=n*goal
  let cap=null
  for(let n=0;n<=Math.max(0,total-minimum);n++) if(ok(pay(n)))cap=n
  assert.equal(r.maxCut,cap)
  assert.equal(r.total,pay(Math.round(total*pct/10000)))
  assert.equal(r.meets,ok(r.total))
  assert.equal(r.deposit+r.balance,r.total)
  if(cap>0) {
    let pct=10000
    while(Math.round(total*pct/10000)>cap) pct--
    assert.equal(r.maxDiscountBps,pct)
  }
}
const cli=(s)=>spawnSync(process.execPath,['skills/quote-check/scripts/check.cjs','-'],{encoding:'utf8',input:s})
assert.deepEqual(JSON.parse(cli(JSON.stringify(example)).stdout).result,a)
assert.equal(cli('{"bad":').status,1)
console.log('Passed sample, boundaries, import, CLI and 2,048 exhaustive discount comparisons.')
