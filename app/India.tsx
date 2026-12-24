'use client'
import {useEffect,useRef,useState} from 'react'
import {Crosshair,Minus,Plus,Satellite,MapPin,X} from 'lucide-react'
import type {Map,GeoJSON,TileLayer} from 'leaflet'
import type {VillageCollection,Village} from '../lib/villages'
import {villageLabel,manifest} from '../lib/villages'
import {messages} from '../lib/status'
const bounds:[[number,number],[number,number]]=[[6,68],[38,98]]
export default function India({collection,selected,onSelect,district}:{collection:VillageCollection|null,selected:Village|null,onSelect:(v:Village)=>void,district:string}){
 const ref=useRef<HTMLDivElement>(null),map=useRef<Map|null>(null),geo=useRef<GeoJSON|null>(null),tiles=useRef<TileLayer|null>(null),lib=useRef<typeof import('leaflet')|null>(null),onSelectRef=useRef(onSelect)
 const [failed,setFailed]=useState(false),[ready,setReady]=useState(false),[loading,load]=useState(true),[picked,pick]=useState(false)
 useEffect(()=>{onSelectRef.current=onSelect},[onSelect])
 useEffect(()=>{
 let done=false
 const timer=setTimeout(()=>{if(!done){setFailed(true);load(false)}},18000)
 import('leaflet').then(({default:L})=>{
 if(done||!ref.current)return
 lib.current=L
 const m=map.current=L.map(ref.current,{zoomControl:false,attributionControl:false,maxZoom:14,minZoom:3,zoomSnap:.25,maxBounds:[[4,65],[40,101]],maxBoundsViscosity:1,preferCanvas:true})
 m.fitBounds(bounds,{animate:false});m.setMinZoom(m.getZoom())
 let marker:import('leaflet').CircleMarker|undefined
 m.on('click',e=>{if(!L.latLngBounds(bounds).contains(e.latlng))return;marker?.remove();marker=L.circleMarker(e.latlng,{color:'white',fillColor:'#14583d',fillOpacity:1,radius:7}).addTo(m);pick(true)})
 const layer=tiles.current=L.tileLayer('https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg',{bounds,noWrap:true,maxNativeZoom:8,maxZoom:14,updateWhenIdle:true})
 layer.on('tileload',()=>{if(!done){clearTimeout(timer);load(false)}})
 layer.on('tileerror',()=>{if(!done){clearTimeout(timer);setFailed(true);load(false)}})
 layer.addTo(m);setReady(true)
 }).catch(()=>{if(!done){setFailed(true);load(false)}})
 return ()=>{done=true;clearTimeout(timer);map.current?.remove();map.current=null;tiles.current=null;geo.current=null;lib.current=null}
 },[])
 useEffect(()=>{
 const m=map.current,L=lib.current;if(!ready||!m||!L)return
 geo.current?.remove();geo.current=null
 if(!collection){m.fitBounds(bounds,{animate:false});return}
 const layer=geo.current=L.geoJSON(collection,{style:{color:'#c9f7c9',weight:1,fillColor:'#367c55',fillOpacity:.31},onEachFeature(feature,layer){const v=feature.properties as Village;const span=document.createElement('span');span.textContent=villageLabel(v);layer.bindTooltip(span,{sticky:true});layer.on('click',e=>{L.DomEvent.stopPropagation(e);pick(false);onSelectRef.current(v)})}}).addTo(m)
 if(layer.getBounds().isValid())m.fitBounds(layer.getBounds(),{animate:false,padding:[18,18]})
 return()=>{layer.remove();if(geo.current===layer)geo.current=null}
 },[collection,ready])
 useEffect(()=>{
 if(!ready||!geo.current)return
 geo.current.eachLayer(layer=>{const vector=layer as import('leaflet').Path&{feature?:{properties:Village},getBounds?:()=>import('leaflet').LatLngBounds};const active=vector.feature?.properties.id===selected?.id;vector.setStyle({color:active?'#f5b83c':'#c9f7c9',weight:active?3:1,fillColor:active?'#f5b83c':'#367c55',fillOpacity:active ? .52 : .31});if(active&&vector.getBounds){vector.bringToFront();map.current?.fitBounds(vector.getBounds(),{padding:[30,30],maxZoom:13,animate:true})}})
 },[selected,collection,ready])
 return <div className="sat">
 <div className="canvas" ref={ref} aria-label="Satellite view with official village navigation boundaries"/>
 <div className="topchip"><Satellite size={17}/> {district?`${district} · Village map`:'India · Satellite'}</div>
 <div className="controls">
 <button title="Zoom in" aria-label="Zoom in" onClick={()=>map.current?.zoomIn()}><Plus/></button><button title="Zoom out" aria-label="Zoom out" onClick={()=>map.current?.zoomOut()}><Minus/></button><button title="Centre map" aria-label="Centre map" onClick={()=>{const b=geo.current?.getBounds();map.current?.fitBounds(b?.isValid()?b:bounds)}}><Crosshair/></button>
 </div>
 {(failed||picked||loading)&&<div role="status" className="notice">{failed?<>{messages.tiles}<button onClick={()=>{setFailed(false);tiles.current?.redraw()}}>Retry imagery</button></>:loading?'Loading satellite imagery…':<><MapPin size={20}/>Point selected. Click an outlined village to navigate; parcel identification is unavailable.<button aria-label="Dismiss" onClick={()=>pick(false)}><X size={16}/></button></>}</div>}
 <div className="credit">{district&&<><a href={manifest.sourceUrl} target="_blank" rel="noreferrer">NWDP / Survey of India</a> · Simplified village boundaries, not plots · </>}<a href="https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/1.0.0/WMTSCapabilities.xml" target="_blank" rel="noreferrer">NASA GIBS</a> · 610 m/pixel at native maximum · <a href="https://leafletjs.com" rel="noreferrer" target="_blank">Leaflet</a></div>
 </div>
}
