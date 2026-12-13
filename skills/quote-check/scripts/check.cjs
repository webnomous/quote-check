#!/usr/bin/env node
'use strict'
const fs=require('node:fs')
const {check,importRates}=require('./math.js')

function read(file) {
  if (!file) throw Error('Specify the input file.')
  const path=file==='-'?0:file
  if (path!==0) {
    const info=fs.statSync(path)
    if(!info.isFile() || info.size>65536) throw Error('Use a local JSON file up to 64 KiB.')
  }
  const raw=fs.readFileSync(path,'utf8')
  if (raw.length>65536) throw Error('Input too large.')
  try {return JSON.parse(raw.replace(/^\uFEFF/,''))}
  catch {throw Error('Check the JSON syntax.')}
}

function main(args) {
  if (args.length===1 && args[0]==='--help') {
    console.log('node check.cjs quote.json\nnode check.cjs project.json terms.json\nUse - for one file to read from stdin. Output money is in USD cents.')
    return
  }
  if (args.length<1||args.length>2||args.filter(x=>x==='-').length>1) throw Error('Use --help to see the accepted formats.')
  let quote=read(args[0])
  if (args.length===2) {
    const {tier,extras,...terms}=read(args[1])??{}
    if (Object.keys(terms).some(k=>!['quantity','discount','fixed','variable','target'].includes(k))) throw Error('Unrecognized terms field.')
    const rates=importRates(quote,tier,extras)
    if ('quantity' in terms && (terms.quantity<quote.project.low||terms.quantity>quote.project.high)) throw Error('Quantity outside the Studio project range.')
    quote={...rates,...terms}
  }
  const result=check(quote)
  console.log(JSON.stringify({quote,result},null,2))
}
try {main(process.argv.slice(2))}
catch (e) {
  console.error(e.code?'Unable to read the requested input file.':e.message)
  process.exitCode=1
}
