import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fresh, failure, messages } from '../lib/status.ts'
const data=JSON.parse(readFileSync(new URL('../lib/sources.json',import.meta.url),'utf8'))
test('36 unique jurisdictions, no approved map source or connected claim',()=>{
 assert.equal(data.length,36)
 assert.equal(new Set(data.map(r=>r.code)).size,36)
 assert.equal(data.filter(r=>r.status==='Permission needed').length,32)
 assert.equal(data.filter(r=>r.status==='Not found').length,4)
 assert.ok(data.every(r=>r.apiEvidence && r.terms))
 assert.equal(data.find(r=>r.code==='GA').recordUrl,null)
})
test('absent evidence always disabled',()=>assert.equal(fresh(undefined),false))
test('expired or unmatched evidence cannot be connected',()=>{
 const now=Date.now()
 // validation-only attributes: never seeded, rendered or deployed as records.
 const e={source_url:'https://example.invalid/source',permission_url:'https://example.invalid/grant',proof_url:'https://example.invalid/proof',matched:false,enabled:true,verified_at:new Date(now).toISOString()}
 assert.equal(fresh(e,now),false)
 assert.equal(fresh({...e,matched:true,verified_at:new Date(now-86400001).toISOString()},now),false)
 assert.equal(fresh({...e,matched:true,enabled:false},now),false)
})
test('invalid or unavailable results clearly differentiated',()=>{
 assert.equal(failure(404),messages.missing)
 assert.equal(failure(503),messages.down)
 assert.equal(failure(500),messages.down)
 assert.match(messages.tiles,/could not load/)
})
