import manifest from './wb-manifest.json'
import type {Feature,FeatureCollection,Polygon,MultiPolygon} from 'geojson'
export type Village={id:number,village:string|null,vlcode:string|null,district:string,dtcode:string,block:string|null}
export type VillageFeature=Feature<Polygon|MultiPolygon,Village>
export type VillageCollection=FeatureCollection<Polygon|MultiPolygon,Village>
export {manifest}
export function villageLabel(v:Village){return v.village?.trim()||'Unnamed village feature'}
export async function loadDistrict(code:string,signal:AbortSignal):Promise<VillageCollection>{
 const expected=manifest.districts.find(d=>d.code===code);if(!expected)throw Error('District not listed')
 const reply=await fetch(`/maps/wb/${code}.json.gz`,{signal});if(!reply.ok)throw Error('Source layer unavailable')
 const raw=await reply.arrayBuffer();if(signal.aborted)throw Error('Cancelled')
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),b=>b.toString(16).padStart(2,'0')).join('')
 if(hash!==expected.sha256)throw Error('Source layer integrity check failed')
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
 const data:VillageCollection=await new Response(stream).json();if(data.type!=='FeatureCollection'||data.features.length!==expected.count||data.features.some(f=>f.properties.dtcode!==code))throw Error('Source layer mismatch')
 return data
}
