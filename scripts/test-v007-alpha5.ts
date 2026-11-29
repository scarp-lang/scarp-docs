import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { extractCodeFences } from './lib/code-fences.ts'
import { validateCompilerEvidence } from './lib/compiler-release-drift.ts'
const root=resolve(fileURLToPath(new URL('..',import.meta.url)))
const read=(p:string)=>readFileSync(join(root,p),'utf8')
const latest=JSON.parse(read('data/compiler-latest-release.json'))
const evidence=JSON.parse(read('data/compiler-v007-alpha5-release.json'))
const previous=JSON.parse(read('data/compiler-v007-alpha4-release.json'))
assert.deepEqual(latest,evidence)
assert.equal(evidence.compilerRef,'v0.0.7-alpha.5')
assert.equal(evidence.compilerCommit,'e36ad4164244742bdfea65465783e274686dacda')
assert.equal(evidence.releasedAt,'2026-11-29T11:52:58Z')
assert.equal(previous.compilerCommit,'e620bdcb512fbe909b08f1b4cc625865e4cdf339')
assert.deepEqual(validateCompilerEvidence(evidence),[])
assert.deepEqual(validateCompilerEvidence(previous),[])
const manifest=JSON.parse(read('conformance/v007-alpha5/manifest.json')) as {compilerCommit:string;files:{name:string;upstream:string;blob:string}[]}
assert.equal(manifest.compilerCommit,evidence.compilerCommit)
assert.deepEqual(manifest.files.map(f=>f.name),['tensor_learning.srp','tensor_learning.stdout','native_linux_exit.srp'])
for(const file of manifest.files){
  const bytes=readFileSync(join(root,'conformance/v007-alpha5',file.name))
  const hash=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')
  assert.equal(hash,file.blob,'Pinned upstream blob drift: '+file.name)
  assert.equal(file.upstream,'examples/'+file.name)
  if(process.argv[2]) assert.deepEqual(bytes,readFileSync(join(resolve(process.argv[2]),file.upstream)))
}
for(const version of ['v0.0.7-alpha.4','v0.0.7-alpha.5']){
  const data=version===evidence.compilerRef?evidence:previous
  for(const prefix of ['','hi/']){
    const text=read('docs/'+prefix+'releases/'+version+'.md')
    assert.ok(text.includes(data.compilerCommit))
    for(const name of data.assets as string[]){
      if(name.endsWith('.sha256')||name==='SHA256SUMS')continue
      const rows=text.split('\n').filter(row=>row.includes('`'+name+'`'))
      assert.equal(rows.length,1,'expected one digest row '+prefix+name)
      assert.ok(rows[0]!.includes(data.assetDigests[name].slice(7)))
    }
  }
}
const guides=['','hi/'].map(prefix=>read('docs/'+prefix+'guide/tensors-and-native-alpha5.md'))
const examples=guides.map(text=>extractCodeFences(text).map(f=>({language:f.language,code:f.code})))
assert.deepEqual(examples[0],examples[1],'English/Hindi source snippets must match')
assert.deepEqual(examples[0]!.map(f=>f.language),['scarp','text','scarp','sh'])
assert.equal(examples[0]![0]!.code,read('conformance/v007-alpha5/tensor_learning.srp').trimEnd())
assert.equal(examples[0]![1]!.code,read('conformance/v007-alpha5/tensor_learning.stdout').trimEnd())
assert.equal(examples[0]![2]!.code,read('conformance/v007-alpha5/native_linux_exit.srp').trimEnd())
assert.ok(examples[0]![3]!.code.includes('scarp native-exe linux-x86_64 1000 4096'))
for(const prefix of ['','hi/']){
 assert.ok(read('docs/'+prefix+'reference/current.md').includes('/'+prefix+'releases/v0.0.7-alpha.5'))
 assert.ok(read('docs/'+prefix+'releases/v0.0.7-alpha.3.md').includes('44a3bb0a91e67570e46ce058a3f6211f8e5db0f5'))
}
console.log('PASS: exact published hashes, tagged compiler examples, bilingual code fences and previous release preservation')
