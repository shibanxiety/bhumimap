import manifest from './admin-manifest.json'
import type {FeatureCollection,Polygon,MultiPolygon} from 'geojson'
export type AdminProperties={id:number,state:string,stcode:string,state_name:string,src_agency:string,district?:string,dtcode?:string}
export type AdminCollection=FeatureCollection<Polygon|MultiPolygon,AdminProperties>
export {manifest as adminManifest}
export function stateCode(sourceCode:string){return sourceCode==='LK'?'LA':sourceCode}
export function datasetCode(appCode:string){return appCode==='LA'?'LK':appCode}
export async function readAdmin(code:string,signal:AbortSignal):Promise<AdminCollection>{
 const key=code?datasetCode(code):'states';const meta=key==='states'?manifest.states:manifest.districts.find(x=>x.code===key)
 if(!meta)throw Error('No published boundary layer for selected region')
 const response=await fetch(`/maps/admin/${key}.json.gz`,{signal});if(!response.ok)throw Error('Boundary layer unavailable')
 const raw=await response.arrayBuffer();const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),b=>b.toString(16).padStart(2,'0')).join('');if(digest!==meta.sha256)throw Error('Boundary integrity mismatch')
 const data:AdminCollection=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).json();if(data.type!=='FeatureCollection'||data.features.length!==meta.count)throw Error('Boundary count mismatch');return data
}
