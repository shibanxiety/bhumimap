export const services=['Land record','Certified copy','Mutation status','Loans','Past sales','Survey','Correction'] as const
export const messages={
 unavailable:'Not available yet. No approved, verified connection for this service.',
 down:'The official service did not respond. Please try again later.',
 missing:'Plot not found. Check the village and plot number.',
 tiles:'Satellite imagery could not load. Retry or choose a region from the list.',
 empty:'No public plot map source was verified for this region.'
}
export type Evidence={permission_url:string,proof_url:string,verified_at:string,source_url:string,matched:boolean,enabled:boolean}
export function fresh(e:Evidence|undefined,now=Date.now()){
 if(!e?.enabled||!e.matched||![e.source_url,e.permission_url,e.proof_url].every(u=>/^https:\/\//.test(u)))return false
 const age=now-Date.parse(e.verified_at)
 return age>=0&&age<86400000
}
export function failure(code:number){return code===404?messages.missing:messages.down}
