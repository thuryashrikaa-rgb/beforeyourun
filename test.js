const test = require('node:test')
const assert = require('node:assert/strict')
const {simulate, matches} = require('./engine')
const files = [{name:'a.log', hours:191},{name:'b.log',hours:192},{name:'c.txt',hours:200}]
const find = 'find . -type f -name "*.log" '
const output = cmd => simulate(cmd,files).stages.at(-1).rows
test('age rounds down before comparison',()=>{
  assert.deepEqual(output(find+'-mtime +7 -delete'),[1])
  assert.deepEqual(output(find+'-mtime 7'),[0])
  assert.deepEqual(output(find+'-mtime -8'),[0])
})
test('wildcards and literal dots',()=>{
  assert.ok(matches('a.log','?.*'))
  assert.ok(matches('.log','*.log'))
  assert.ok(!matches('catalog','*.log'))
})
test('unsupported syntax fails closed',()=>{
  for(const cmd of ['','find . -delete',find+'-delete -mtime 7',find+'-name *.txt','cat access.log |','cat access.log; date',find+'-mtime +7\ndate','cat access.log > out']) assert.throws(()=>simulate(cmd,files))
})
test('uniq counts adjacent runs only',()=>{
  assert.equal(output('cat access.log | grep ERROR | uniq -c').length,5)
  assert.deepEqual(output('cat access.log | grep "ERROR" | sort | uniq -c'),['      2 ERROR denied','      3 ERROR timeout'])
})
test('preview leaves input unchanged',()=>{
  const copy = structuredClone(files)
  simulate(find+'-delete',files)
  assert.deepEqual(files,copy)
})
