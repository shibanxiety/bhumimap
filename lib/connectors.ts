import sources from './sources.json'
import {services,fresh,type Evidence} from './status'
type Probe={source:string,permission:string,compare:()=>Promise<{matched:boolean,proof:string}>}
type Key=typeof services[number]|'Plot map'
type Adapter={code:string,approved:Partial<Record<Key,Probe>>}
// Registration requires a published access grant and an independently checkable comparison.
export const registry:Adapter[]=sources.map(({code})=>({code,approved:{}}))
const keys:Key[]=['Plot map',...services]
export async function recheck(){
 const base=process.env.SUPABASE_URL,token=process.env.SUPABASE_SECRET_KEY
 if(!base||!token?.startsWith('sb_secret_')||!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(base))return {database:false,checked:0,connected:0}
 const endpoint=base+'/rest/v1/bhumi_connections'
 // Modern Supabase secret keys are API keys, not JWT bearer tokens.
 const headers={apikey:token,'Content-Type':'application/json'}
 const disabled=await fetch(endpoint+'?enabled=eq.true',{method:'PATCH',headers,body:JSON.stringify({enabled:false}),signal:AbortSignal.timeout(5000)})
 if(!disabled.ok)throw Error('Unable to disable connections')
 let checked=0,connected=0
 for(const adapter of registry)for(const key of keys){
  const p=adapter.approved[key]
  if(!p)continue
  checked++
  try{
   const r=await p.compare()
   const e:Evidence={source_url:p.source,permission_url:p.permission,proof_url:r.proof,matched:r.matched,verified_at:new Date().toISOString(),enabled:r.matched}
   if(!fresh(e))continue
   const saved=await fetch(endpoint,{method:'POST',headers:{...headers,Prefer:'resolution=merge-duplicates'},body:JSON.stringify({...e,region:adapter.code,service:key}),signal:AbortSignal.timeout(5000)})
   if(saved.ok)connected++
  }catch{continue}
 }
 return {database:true,checked,connected}
}
