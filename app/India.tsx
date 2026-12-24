'use client'
import {useEffect,useRef,useState} from 'react'
import {Crosshair,Minus,Plus,Satellite,MapPin,X} from 'lucide-react'
import type {Map} from 'leaflet'
import {messages} from '../lib/status'
const bounds:[[number,number],[number,number]]=[[6,68],[38,98]]
export default function India(){
 const ref=useRef<HTMLDivElement>(null),map=useRef<Map|null>(null)
 const [failed,setFailed]=useState(false),[attempt,retry]=useState(0),[loading,load]=useState(true),[picked,pick]=useState(false)
 useEffect(()=>{
 let done=false
 setFailed(false);load(true)
 const timer=setTimeout(()=>{if(!done){setFailed(true);load(false)}},18000)
 import('leaflet').then(({default:L})=>{
 if(done||!ref.current)return
 const m=map.current=L.map(ref.current,{zoomControl:false,attributionControl:false,maxZoom:8,minZoom:3,zoomSnap:.25,maxBounds:[[4,65],[40,101]],maxBoundsViscosity:1})
 m.fitBounds(bounds,{animate:false});m.setMinZoom(m.getZoom())
 let marker:import('leaflet').CircleMarker|undefined
 m.on('click',e=>{if(!L.latLngBounds(bounds).contains(e.latlng))return;marker?.remove();marker=L.circleMarker(e.latlng,{color:'white',fillColor:'#14583d',fillOpacity:1,radius:7}).addTo(m);pick(true)})
 const layer=L.tileLayer('https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg',{bounds,noWrap:true,maxZoom:8,updateWhenIdle:true})
 layer.on('tileload',()=>{if(!done){clearTimeout(timer);load(false)}})
 layer.on('tileerror',()=>{if(!done){clearTimeout(timer);setFailed(true);load(false)}})
 layer.addTo(m)
 }).catch(()=>{if(!done){setFailed(true);load(false)}})
 return ()=>{done=true;clearTimeout(timer);map.current?.remove();map.current=null}
 },[attempt])
 return <div className="sat">
 <div className="canvas" ref={ref} aria-label="Satellite overview of India" />
 <div className="topchip"><Satellite size={17}/> India · Satellite</div>
 <div className="controls">
 <button title="Zoom in" aria-label="Zoom in" onClick={()=>map.current?.zoomIn()}><Plus/></button>
 <button title="Zoom out" aria-label="Zoom out" onClick={()=>map.current?.zoomOut()}><Minus/></button>
 <button title="Centre India" aria-label="Centre India" onClick={()=>map.current?.fitBounds(bounds)}><Crosshair/></button>
 </div>
 {(failed||picked||loading)&&<div role="status" className="notice">{failed?<>{messages.tiles}<button onClick={()=>{pick(false);retry(n=>n+1)}}>Retry imagery</button></>:loading?'Loading satellite imagery…':<><MapPin size={20}/>Point selected. Plot identification is not available yet.<button aria-label="Dismiss" onClick={()=>pick(false)}><X size={16}/></button></>}</div>}
 <div className="credit"><a href="https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/1.0.0/WMTSCapabilities.xml" target="_blank" rel="noreferrer">NASA GIBS · Blue Marble</a> · Undated composite · Approx. 610 m/pixel at equator at maximum zoom · <a href="https://leafletjs.com" rel="noreferrer" target="_blank">Leaflet</a></div>
 </div>
}
