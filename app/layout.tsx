import "leaflet/dist/leaflet.css"
import "maplibre-gl/dist/maplibre-gl.css"
import "./style.css"
export const metadata={title:"BhumiMap · India land services",description:"Find official land records and check plot map availability across India."}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
