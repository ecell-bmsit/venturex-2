import {useEffect,useRef} from 'react'
import trace from './inspo4-pixels.json'
export default function PixelRibbons(){
 const ref=useRef(null)
 useEffect(()=>{const canvas=ref.current;const render=()=>{const {width,height,cell,pixels}=trace;const ratio=Math.min(devicePixelRatio||1,2);const scale=Math.min(canvas.clientWidth/width,canvas.clientHeight/height)*ratio;canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);const c=canvas.getContext('2d');c.scale(scale,scale);c.fillStyle='#ffffff';c.fillRect(0,0,width,height);const palette=['#ffffff','#123dff','#090a0f'];for(const [x,y,color] of pixels){c.fillStyle=palette[color];c.fillRect(x,y,cell-1,cell-1)}};render();const ro=new ResizeObserver(render);ro.observe(canvas);return()=>ro.disconnect()},[])
 return <canvas ref={ref} className="pixel-ribbons" aria-label="Pixelated curved ribbons in black, blue and white, recreated from the supplied geometric print" role="img"/>
}
