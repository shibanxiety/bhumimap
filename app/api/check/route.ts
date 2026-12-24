import {recheck,registry} from '../../../lib/connectors'
export const dynamic='force-dynamic'
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET
 // If no DB/probes exist yet, report the real blocked state without side effects.
 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY){
  if(!registry.some(r=>Object.keys(r.approved).length)) return Response.json({database:false,checked:0,connected:0,reason:'No database configured and no authorised state probes registered'})
  return Response.json({database:false,checked:0,connected:0,reason:'Verification unavailable because database is not configured'},{status:503})
 }
 if(!secret||request.headers.get('authorization')!=='Bearer '+secret)return new Response(null,{status:401})
 try{const r=await recheck();return Response.json(r,{status:r.database?200:503})}
 catch{return Response.json({reason:'Verification unavailable'},{status:503})}
}
