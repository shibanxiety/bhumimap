'use client'
import {useEffect,useRef,useState} from 'react'
import {Crosshair,Minus,Plus,Satellite,MapPin,X,Globe2,Map as MapIcon} from 'lucide-react'
import type {Map,GeoJSON,Layer} from 'leaflet'
import type {VillageCollection,Village} from '../lib/villages'
import {villageLabel,manifest} from '../lib/villages'
import {adminManifest,type AdminCollection,type AdminProperties} from '../lib/admin'
import {messages} from '../lib/status'
const bounds:[[number,number],[number,number]]=[[6,68],[38,98]]
const satellite='https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/GoogleMapsCompatible/{z}/{y}/{x}.jpg'
const overview='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg'
export default function India({collection,selected,onSelect,district,admin,onAdmin,adminSelection,regionName,onIndia}:{collection:VillageCollection|null,selected:Village|null,onSelect:(v:Village)=>void,district:string,admin:AdminCollection|null,onAdmin:(v:AdminProperties)=>void,adminSelection:string,regionName:string,onIndia:()=>void}){
 const ref=useRef<HTMLDivElement>(null),map=useRef<Map|null>(null),geo=useRef<GeoJSON|null>(null),tiles=useRef<Layer|null>(null),lib=useRef<typeof import('leaflet')|null>(null),onSelectRef=useRef(onSelect),onAdminRef=useRef(onAdmin)
 const [failed,setFailed]=useState(false),[ready,setReady]=useState(false),[loading,load]=useState(true),[picked,pick]=useState(false),[mode,setMode]=useState<'street'|'satellite'|'overview'>('street'),[retry,setRetry]=useState(0)
 useEffect(()=>{onSelectRef.current=onSelect;onAdminRef.current=onAdmin},[onSelect,onAdmin])
 useEffect(()=>{let done=false;import('leaflet').then(({default:L})=>{if(done||!ref.current)return;lib.current=L;const m=map.current=L.map(ref.current,{zoomControl:false,attributionControl:false,maxZoom:18,minZoom:3,zoomSnap:.25,maxBounds:[[4,65],[40,101]],maxBoundsViscosity:1,preferCanvas:true});m.fitBounds(bounds,{animate:false});m.setMinZoom(m.getZoom());let marker:import('leaflet').CircleMarker|undefined;m.on('click',e=>{if(!L.latLngBounds(bounds).contains(e.latlng))return;marker?.remove();marker=L.circleMarker(e.latlng,{color:'white',fillColor:'#14583d',fillOpacity:1,radius:7}).addTo(m);pick(true)});setReady(true)}).catch(()=>{if(!done){setFailed(true);load(false)}});return()=>{done=true;map.current?.remove();map.current=null;tiles.current=null;geo.current=null;lib.current=null}},[])
 useEffect(()=>{
  const m=map.current,L=lib.current;if(!ready||!m||!L)return;
  let done=false,layer:Layer|undefined,loaded=false;setFailed(false);load(true);
  const success=()=>{if(!done){loaded=true;clearTimeout(timer);load(false);setFailed(false)}};
  const failure=()=>{if(!done&&!loaded){clearTimeout(timer);setFailed(true);load(false)}};
  const timer=setTimeout(failure,20000);
  if(mode==='street'){
    const controller=new AbortController();
    Promise.all([import('@maplibre/maplibre-gl-leaflet'),fetch('https://tiles.openfreemap.org/styles/liberty',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('Street style unavailable');return r.json() as Promise<import('maplibre-gl').StyleSpecification>})]).then(([{maplibreGL},style])=>{
      if(done)return;
      // Navigation only: use the official Survey of India polygons for administrative boundaries.
      style.layers=style.layers.filter(l=>!('source-layer' in l&&l['source-layer']==='boundary')&&!/^label_(country|state)/.test(l.id));
      const gl=maplibreGL({style,interactive:false,attributionControl:false});
      layer=tiles.current=gl;gl.addTo(m);
      const liveMap=gl.getMaplibreMap();liveMap.once('load',success);liveMap.on('error',()=>{if(!loaded)failure()});
      if(liveMap.loaded())success();
    }).catch(failure);
    return()=>{done=true;controller.abort();clearTimeout(timer);layer?.remove();if(tiles.current===layer)tiles.current=null};
  }
  const raster=L.tileLayer(mode==='satellite'?satellite:overview,{bounds,noWrap:true,maxNativeZoom:mode==='satellite'?14:8,maxZoom:18,updateWhenIdle:true,keepBuffer:1});
  layer=tiles.current=raster;raster.on('tileload',success);raster.on('tileerror',failure);raster.addTo(m);raster.bringToBack();
  return()=>{done=true;clearTimeout(timer);raster.remove();if(tiles.current===raster)tiles.current=null};
 },[mode,ready,retry])
 useEffect(()=>{const m=map.current,L=lib.current;if(!ready||!m||!L)return;geo.current?.remove();geo.current=null;const data=collection||admin;if(!data){m.fitBounds(bounds,{animate:false});return}const layer=geo.current=L.geoJSON(data,{style:{color:mode==='street'?'#237052':collection?'#d6f5cf':'#f4ead5',weight:collection?1:1.4,fillColor:'#367c55',fillOpacity:mode==='street' ? .08 : collection ? .31 : .10},onEachFeature(feature,layer){const v=feature.properties as Village|AdminProperties;const span=document.createElement('span');span.textContent=collection?villageLabel(v as Village):((v as AdminProperties).district||(v as AdminProperties).state_name);layer.bindTooltip(span,{sticky:true});layer.on('click',e=>{L.DomEvent.stopPropagation(e);pick(false);if(collection)onSelectRef.current(v as Village);else onAdminRef.current(v as AdminProperties)})}}).addTo(m);if(layer.getBounds().isValid())m.fitBounds(layer.getBounds(),{animate:false,padding:[18,18],maxZoom:13});return()=>{layer.remove();if(geo.current===layer)geo.current=null}},[collection,admin,ready])
 useEffect(()=>{if(!ready||!geo.current)return;geo.current.eachLayer(layer=>{const vector=layer as import('leaflet').Path&{feature?:{properties:Village|AdminProperties},getBounds?:()=>import('leaflet').LatLngBounds};const v=vector.feature?.properties;const active=collection?selected!==null&&v?.id===selected.id:!!adminSelection&&(v as AdminProperties)?.dtcode===adminSelection;vector.setStyle({color:active?'#f5b83c':mode==='street'?'#237052':collection?'#d6f5cf':'#f4ead5',weight:active?3:collection?1:1.4,fillColor:active?'#f5b83c':'#367c55',fillOpacity:active ? .24 : mode==='street' ? .08 : collection ? .31 : .10});if(active&&vector.getBounds){vector.bringToFront();map.current?.fitBounds(vector.getBounds(),{padding:[30,30],maxZoom:15,animate:true})}})},[selected,collection,admin,adminSelection,ready,mode])
 return <div className="sat"><div className="canvas" ref={ref} aria-label="Navigation map with official administrative boundaries"/><div className="topchip">{mode==='street'?<MapIcon size={17}/>:<Satellite size={17}/>} {district?`${district} · Village map`:regionName?`${regionName} · District map`:'India · State map'}</div>
 <div className="basemap"><button aria-pressed={mode==='street'} onClick={()=>setMode('street')}>Street</button><button aria-pressed={mode==='satellite'} onClick={()=>setMode('satellite')}>Satellite · 10m</button><button aria-pressed={mode==='overview'} onClick={()=>setMode('overview')}>NASA overview</button></div>
 <div className="controls"><button title="Zoom in" aria-label="Zoom in" onClick={()=>map.current?.zoomIn()}><Plus/></button><button title="Zoom out" aria-label="Zoom out" onClick={()=>map.current?.zoomOut()}><Minus/></button><button title="Centre map" aria-label="Centre map" onClick={()=>{const b=geo.current?.getBounds();map.current?.fitBounds(b?.isValid()?b:bounds)}}><Crosshair/></button><button title="All India" aria-label="All India" onClick={onIndia}><Globe2/></button></div>
 {(failed||picked||loading)&&<div role="status" className="notice">{failed?<>{messages.tiles}<button onClick={()=>setRetry(n=>n+1)}>Retry map</button>{mode!=='overview'&&<button onClick={()=>setMode(mode==='street'?'satellite':'overview')}>{mode==='street'?'Satellite':'NASA overview'}</button>}</>:loading?'Loading map…':<><MapPin size={20}/>Point selected. Click an outlined feature to navigate; parcel identification is unavailable.<button aria-label="Dismiss" onClick={()=>pick(false)}><X size={16}/></button></>}</div>}
 <div className="credit">{collection?<><a href={manifest.sourceUrl} target="_blank" rel="noreferrer">NWDP / Survey of India village boundaries</a> · Not plots · </>:<><a href={adminManifest.stateSourceUrl} target="_blank" rel="noreferrer">NWDP / Survey of India administrative boundaries</a> · Simplified for navigation · </>}{mode==='street'?<><a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a> · © <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> · Community navigation only · </>:mode==='satellite'?<>EOxCloudless <a href="https://cloudless.eox.at" target="_blank" rel="noreferrer">https://cloudless.eox.at</a> by <a href="https://eox.at" target="_blank" rel="noreferrer">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2025) · <a href="https://cloudless.eox.at/license-non-commercial" target="_blank" rel="noreferrer">CC BY-NC-SA 4.0</a> · Native ~10 m; overzoom adds no detail · </>:<><a href="https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/1.0.0/WMTSCapabilities.xml" target="_blank" rel="noreferrer">NASA GIBS</a> · Native ~610 m · </>}<a href="https://leafletjs.com" rel="noreferrer" target="_blank">Leaflet</a></div></div>
}
