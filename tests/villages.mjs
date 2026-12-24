import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
const manifest=JSON.parse(readFileSync(new URL('../lib/wb-manifest.json',import.meta.url)))
test('every official-source district archive matches its provenance manifest and geometry count',()=>{
 let count=0;const ids=new Set();assert.equal(manifest.districts.length,23)
 for(const d of manifest.districts){const raw=readFileSync(new URL(`../public/maps/wb/${d.code}.json.gz`,import.meta.url));assert.equal(createHash('sha256').update(raw).digest('hex'),d.sha256);const data=JSON.parse(gunzipSync(raw));assert.equal(data.features.length,d.count);count+=d.count
 for(const f of data.features){assert.equal(f.properties.dtcode,d.code);assert.ok(['Polygon','MultiPolygon'].includes(f.geometry.type));assert.ok(f.geometry.coordinates.length);assert.deepEqual(Object.keys(f.properties).sort(),['block','district','dtcode','id','village','vlcode'].sort());assert.equal(ids.has(f.properties.id),false);ids.add(f.properties.id)}}
 assert.equal(count,41188);assert.equal(count,manifest.count)
})
