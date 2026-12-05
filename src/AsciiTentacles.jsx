import {useEffect,useRef} from 'react'
import artwork from './tentacle-dots.json'

// Dot positions traced from the supplied reference's blue artwork.
// Rendered as vector circles; no photograph or bitmap is displayed.
export default function AsciiTentacles(){
 const ref=useRef(null)
 useEffect(()=>{
  const canvas=ref.current
  const draw=()=>{
   const {width,height,points}=artwork
   const ratio=Math.min(window.devicePixelRatio||1,2)
   const scale=Math.max(1,canvas.clientWidth/width)*ratio
   canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale)
   const ctx=canvas.getContext('2d');ctx.scale(scale,scale)
   ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height)
   ctx.fillStyle='#0928c8'
   ctx.beginPath()
   for(const [x,y] of points){ctx.moveTo(x+1.65,y);ctx.arc(x,y,1.65,0,Math.PI*2)}
   ctx.fill()
  }
  draw()
  const observer=new ResizeObserver(draw);observer.observe(canvas)
  return ()=>observer.disconnect()
 },[])
 return <canvas ref={ref} className="ascii-tentacles" role="img" aria-label="Blue dotted curling forms traced from the supplied reference artwork"/>
}
