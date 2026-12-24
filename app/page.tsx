'use client'
import {useState} from 'react'
import {Layers,Map as MapIcon,BookOpen,Activity,ChevronRight,FileText,Files,RefreshCw,Landmark,History,Ruler,PencilLine,ArrowUpRight,ShieldCheck,Search,X} from 'lucide-react'
import sources from '../lib/sources.json'
import {services,messages} from '../lib/status'
import India from './India'
const icons=[FileText,Files,RefreshCw,Landmark,History,Ruler,PencilLine]
const reasons=['A verified record lookup is missing.','There is no authorised channel for issuing certified copies.','There is no verified way to retrieve a case status.','No authorised lender or charge data is connected. An unavailable result cannot rule out debt.','No verified deed history is connected.','There is no authorised survey booking service.','There is no approved route to submit changes.']
const nav=['Explore','Sources','Connections']
const tabs=[MapIcon,BookOpen,Activity]
function External({url,label}:{url:string|null,label:string}){return url?<a className="external" href={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={16}/></a>:null}
export default function Home(){
 const [tab,go]=useState(0),[code,choose]=useState(''),[q,search]=useState(''),[active,open]=useState(-1)
 const region=sources.find(r=>r.code===code)
 function navigate(i:number){go(i);search('');open(-1);window.scrollTo(0,0)}
 const entries=sources.filter(r=>[r.name,r.code,r.record,r.source].join(' ').toLowerCase().includes(q.toLowerCase().trim()))
 return <>
 <header><button className="brand" onClick={()=>navigate(0)}><Layers size={30}/>BhumiMap</button>
 <nav>{nav.map((label,i)=>{const I=tabs[i];return <button key={label} aria-pressed={i===tab} onClick={()=>navigate(i)}><I size={18}/>{label}</button>})}</nav><span className="independent">Free · Independent</span></header>
 {tab===0?<main><India/><aside><div className="eyebrow">INDIA &nbsp; / &nbsp; LAND SERVICES</div>
 <h1>Explore land services</h1><p>Choose a state or union territory to check coverage. The satellite view shows geography only.</p>
 <label htmlFor="region">State or union territory</label>
 <select id="region" value={code} onChange={e=>choose(e.target.value)}><option value="">Choose a region</option>{sources.map(r=><option value={r.code} key={r.code}>{r.name}</option>)}</select>
 <button className="info" onClick={()=>{navigate(1);search(region?.name||'')}}><div><b>Map not yet available here</b><span>{region?.status==='Not found'?messages.empty:'Official cadastral boundaries cannot be enabled without verified reuse permission.'}</span></div><ChevronRight size={20}/></button>
 <div className="flex items-center justify-between mt-6 mb-3"><h2>Services</h2><span className="tag">0 connected</span></div>
 {services.map((s,i)=>{const I=icons[i];return <button className="tile" key={s} onClick={()=>open(i)}><I size={20}/>{s}<ChevronRight size={17}/></button>})}
 </aside></main>:<section>
 <div className="eyebrow">BHUMIMAP &nbsp; / &nbsp; INDIA</div>
 <h1>{tab===1?'Official sources':'Connection evidence'}</h1>
 {tab===1?<><p>28 states and 8 union territories · Source review on 24 December 2026. Links open separately. A listed portal may require sign-in or be unavailable.</p><div className="flex gap-4 flex-wrap mt-3"><External url="https://bhunaksha.nic.in/bhunaksha/implementationstatus.jsp" label="NIC map directory"/><External url="https://dilrmp.gov.in/dashboard" label="Department of Land Resources"/></div></>:<>
 <div className="summary"><ShieldCheck size={28}/><div><h2>No verified land-service connections</h2><p>No state service has both confirmed permission and a production result checked against its official portal. No personal details are collected. Satellite imagery is separate.</p></div></div>
 <p>Daily checks skip unapproved services. Source review dates are separate from live verification times.</p></>}
 <div className="search"><Search size={20}/><input aria-label="Search sources" placeholder="Search by region or portal" value={q} onChange={e=>search(e.target.value)}/><span>{entries.length} / 36</span></div>
 {!entries.length&&<p>No matching region. Try a state name.</p>}
 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{entries.map(r=><article key={r.code}><h2>{r.name}</h2>
 {tab===1?<><h3>Land records</h3>{r.recordUrl?<External url={r.recordUrl} label={r.record}/>:<b>{r.record}</b>}<p>{r.recordReview.replace(';',' ·')}</p>
 <h3>Plot maps · {r.status}</h3>{r.url?<External url={r.url} label={r.source}/>:null}<p>{r.note}</p><p>{r.mapEvidence}</p><External url={r.ref} label="Supporting source"/><h3>API and terms</h3><p>{r.apiEvidence}</p><p>{r.terms}</p><External url={r.termsUrl} label="Terms / official evidence"/></>:<>
 <p>{r.record} · {r.source}</p><h3>Not available yet</h3><p>Permission for background access unconfirmed. No live match evidence or verification time.</p><p>{r.apiEvidence}</p>
 <details><summary>Service status</summary>{services.map(s=><p key={s}>{s} · Not available yet</p>)}</details></>}
 <button className="jump" onClick={()=>{choose(r.code);navigate(0)}}>Select region <ChevronRight size={16}/></button></article>)}</div></section>}
 <footer>BhumiMap is a free, non-commercial guide. No government affiliation. Satellite imagery cannot establish boundaries or title.</footer>
 {active>=0&&<dialog aria-labelledby="service" ref={d=>{if(d&&!d.open)d.showModal()}} onCancel={()=>open(-1)}><button className="close" aria-label="Close" onClick={()=>open(-1)}><X/></button><div className="eyebrow">{region?.name||'India'}</div><h1 id="service">{services[active]}</h1><h2>Not available yet</h2><p>{reasons[active]} No request has been sent.</p><button className="jump" onClick={()=>{navigate(2);search(region?.name||'')}}>View connection evidence <ChevronRight size={16}/></button></dialog>}
 </>
}
