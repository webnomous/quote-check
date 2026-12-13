/* Quote Check by Webnomous. No network, storage, or dependencies. */
'use strict'
const QuoteCheck = (() => {
  function item(value,name) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Use a JSON object for '+name+'.')
    return value
  }
  function integer(n,name,low=1,high=10000) {
    if (!Number.isSafeInteger(n) || n < low || n > high) throw Error('Enter a whole number from '+low+' to '+high+' for '+name+'.')
    return n
  }
  // Read the shortest exact decimal representation. Reject silent truncation.
  function units(x,name,limit=10000000) {
    const parts=typeof x === 'number' && /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(x))
    if (!parts || x>limit) throw Error('Check '+name+'. Use 0 to '+limit+' with up to two decimal places.')
    return Number(parts[1])*100+Number((parts[2]||'').padEnd(2,'0'))
  }
  function share(cents,bps) {
    return Number((BigInt(cents)*BigInt(bps)+5000n)/10000n)
  }
  // For a single tier, fold selected flat and per-unit extras into the rates.
  // No contact details, site text, or branding are read.
  function importRates(doc,tier,selected=[]) {
    if (item(doc,'file').coversStudio!==1) throw Error('Choose a version 1 Covers Studio project.')
    const p=item(doc.project,'project')
    const {packages,extras}=p
    if (!Array.isArray(packages)||!packages.length||packages.length>6||
        !Array.isArray(extras)||extras.length>12) throw Error('Check the project packages and add-ons.')
    const k=integer(tier,'package',1,packages.length)-1
    if (!Array.isArray(selected)||new Set(selected).size!==selected.length||selected.length>extras.length) throw Error('Choose each add-on at most once.')
    const low=integer(p.low,'minimum quantity'),high=integer(p.high,'maximum quantity',low)
    const quantity=integer(p.count,'quantity',low,high)
    const selectedPlan=item(packages[k],'package')
    let base=units(selectedPlan.base,'base price',1e6)
    let rate=units(selectedPlan.price,'unit price',1e5)
    for (const i of selected) {
      const extra=item(extras[integer(i,'add-on',1,extras.length)-1],'add-on')
      if (typeof extra.byUnit!=='boolean') throw Error('Choose a valid add-on basis.')
      const amount=units(extra.rate,'add-on',1e5)
      if (extra.byUnit) rate+=amount
      else base+=amount
    }
    return {quantity,base:base/100,rate:rate/100,minimum:units(p.minimum,'minimum',1e6)/100,
      service:units(p.fee,'service fee',100)/100,deposit:units(p.deposit,'deposit',100)/100}
  }
  const fields=['quantity','base','rate','minimum','discount','service','deposit','fixed','variable','target']
  function check(data) {
    item(data,'quote')
    if (Object.keys(data).some(k=>!fields.includes(k))) throw Error('Unknown quote field. Check the input format.')
    const qty=integer(data.quantity,'quantity')
    const rate=units(data.rate,'unit price')
    const per=units(data.variable,'cost per unit')
    const base=units(data.base,'base price')
    const fixed=units(data.fixed,'fixed cost')
    const floor=units(data.minimum,'minimum')
    const discount=units(data.discount,'discount',100)
    const target=units(data.target,'target margin',100)
    const service=units(data.service,'service fee',100)
    const deposit=units(data.deposit,'deposit',100)
    const list=base+rate*qty, cost=fixed+per*qty
    function quote(cut) {
      const beforeFee=Math.max(floor,list-cut)
      const serviceCharge=share(beforeFee,service)
      const total=beforeFee+serviceCharge
      const profit=total-cost
      // Compare unrounded ratios. Zero revenue has no defined margin.
      const meets=total>0 && BigInt(profit)*10000n>=BigInt(target)*BigInt(total)
      return {beforeFee,serviceCharge,total,profit,meets}
    }
    const zero=quote(0)
    const requested=share(list,discount)
    const actual=quote(requested)
    const due=share(actual.total,deposit)
    const gap=actual.beforeFee-(list-requested)
    const effective=list+Math.max(0,floor-list)-actual.beforeFee
    const reduction=Math.max(0,list-floor)
    // Search only the range in which each additional cent reduces price.
    // Predicate must hold before searching, including the zero-price case.
    function endpoint(hi,f) {
      if (!f(0)) return null
      let lo=0
      while (lo<hi) {
        const mid=lo+Math.ceil((hi-lo)/2)
        if (f(mid)) lo=mid
        else hi=mid-1
      }
      return lo
    }
    const cap=endpoint(reduction,cut=>quote(cut).meets)
    const capBps=cap===null?null:cap===0?0:endpoint(10000,b=>share(list,b)<=cap)
    let required=null
    if (target<10000) {
      const keep=BigInt(10000-target)
      const n=(BigInt(cost)*10000n+keep-1n)/keep
      required=n>BigInt(Number.MAX_SAFE_INTEGER)?n.toString():Number(n)||1
    } else if (!cost) required=1
    return {
      currency:'USD',list,undiscounted:zero.total,requested,effective,adjustment:gap,
      ...actual,cost,deposit:due,balance:actual.total-due,savings:zero.total-actual.total,
      marginPct:actual.total ? actual.profit*100/actual.total:null,
      targetBps:target,requiredTotal:required,maxCut:cap,maxDiscountBps:capBps,
      minAtCap:cap===null?null:quote(cap).total
    }
  }
  return {check,importRates,fields}
})()
if (typeof module!=='undefined' && module.exports) module.exports=QuoteCheck
