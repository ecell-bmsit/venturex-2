import {lazy, Suspense, useEffect, useRef, useState} from 'react'
import PixelIcon from './os/PixelIcon.jsx'
import {readLocal,writeLocal,usePageVisible} from './os/state.js'
import './os/apps.css'
const Minesweeper=lazy(()=>import('./os/Games.jsx').then(m=>({default:m.Minesweeper})))
const Snake=lazy(()=>import('./os/Games.jsx').then(m=>({default:m.Snake})))
const Paint=lazy(()=>import('./os/Accessories.jsx').then(m=>({default:m.Paint})))
const Calculator=lazy(()=>import('./os/Accessories.jsx').then(m=>({default:m.Calculator})))
const Help=lazy(()=>import('./os/Accessories.jsx').then(m=>({default:m.Help})))
import './VentureOS.css'
import wallpaper from './inspo/wallpaper.jpg'

function AsciiWallpaper(){
 const canvasRef=useRef(null)
 useEffect(()=>{
  const canvas=canvasRef.current,host=canvas.parentElement,image=new Image()
  const ctx=canvas.getContext('2d'),motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  let width=0,height=0,frame=0,ready=false,visible=true,last=0,cells=[]
  let background='#0750f5'
  const pointer={x:0,y:0,active:false}
  const draw=(time=0)=>{
   frame=0
   if(!ready||!width||!height)return
   const dt=Math.min((time-last)/1000||0,.05);last=time
   ctx.fillStyle=background;ctx.fillRect(0,0,width,height)
   const scale=Math.min(width/736,height/664),w=736*scale,h=664*scale
   const left=(width-w)/2,top=height-h
   ctx.drawImage(image,0,140,736,664,left,top,w,h)
   ctx.font='10px monospace';ctx.textAlign='center';ctx.textBaseline='middle'
   const glyphs='.:+*#%@'
   let settling=false
   for(const cell of cells){
    const dx=cell.x-pointer.x,dy=cell.y-pointer.y,distance=Math.hypot(dx,dy)
    const target=pointer.active&&!motion.matches?Math.max(0,1-distance/75):0
    cell.energy+=(target-cell.energy)*(1-Math.exp(-dt*(target>cell.energy?22:7)))
    if(cell.energy<.008){cell.energy=0;continue}
    settling=true
    const strength=cell.energy
    ctx.globalAlpha=strength
    ctx.fillStyle=background;ctx.fillRect(cell.x-4,cell.y-5,8,10)
    const seed=Math.floor(time/110)+cell.seed
    const char=glyphs[(seed+Math.floor(cell.ink*6))%glyphs.length]
    const push=strength*9
    ctx.globalAlpha=strength*(.2+cell.ink*.8)
    ctx.fillStyle='#f2f4ed'
    ctx.fillText(char,cell.x+dx/(distance||1)*push,cell.y+dy/(distance||1)*push)
   }
   ctx.globalAlpha=1
   if(visible&&!document.hidden&&!motion.matches&&(pointer.active||settling))frame=requestAnimationFrame(draw)
  }
  const resume=()=>{cancelAnimationFrame(frame);frame=0;last=0;if(visible&&!document.hidden)draw(performance.now())}
  const resize=()=>{
   width=canvas.clientWidth;height=canvas.clientHeight
   const ratio=Math.min(window.devicePixelRatio||1,2)
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
   ctx.setTransform(ratio,0,0,ratio,0,0)
   if(ready&&width&&height){
    const plate=document.createElement('canvas');plate.width=Math.ceil(width);plate.height=Math.ceil(height)
    const p=plate.getContext('2d',{willReadFrequently:true})
    p.fillStyle=background;p.fillRect(0,0,width,height)
    const scale=Math.min(width/736,height/664)
    p.drawImage(image,0,140,736,664,(width-736*scale)/2,height-664*scale,736*scale,664*scale)
    const pixels=p.getImageData(0,0,plate.width,plate.height).data
    cells=[]
    for(let y=5;y<height-5;y+=10)for(let x=4;x<width-4;x+=8){
     let ink=0
     for(let yy=-4;yy<=4;yy++)for(let xx=-3;xx<=3;xx++)ink+=pixels[((y+yy)*plate.width+x+xx)*4]/255
     cells.push({x,y,ink:Math.min(1,ink/63*3),energy:0,seed:(x*13+y*7)%97})
    }
   }
   resume()
  }
  const move=e=>{
   pointer.active=e.pointerType!=='touch'&&!e.target.closest('button,a,textarea,.os-window,.os-start-menu')
   const rect=canvas.getBoundingClientRect();pointer.x=e.clientX-rect.left;pointer.y=e.clientY-rect.top
   if(pointer.active&&!motion.matches&&!frame)resume()
  }
  const leave=()=>{pointer.active=false}
  const observer=new ResizeObserver(resize);observer.observe(canvas)
  const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()});intersection.observe(canvas)
  host.addEventListener('pointermove',move);host.addEventListener('pointerleave',leave)
  document.addEventListener('visibilitychange',resume);motion.addEventListener('change',resume)
  image.onload=()=>{
   const sample=document.createElement('canvas');sample.width=sample.height=1
   const c=sample.getContext('2d');c.drawImage(image,0,140,1,1,0,0,1,1)
   const [r,g,b]=c.getImageData(0,0,1,1).data;background=`rgb(${r},${g},${b})`
   ready=true;resize()
  }
  image.src=wallpaper
  return()=>{
   image.onload=null;cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect()
   host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave)
   document.removeEventListener('visibilitychange',resume);motion.removeEventListener('change',resume)
  }
 },[])
 return <canvas className="os-ascii-wallpaper" ref={canvasRef} aria-hidden="true"/>
}
const apps=[{id:'computer',label:'My Computer',icon:'pc'},{id:'about',label:'About VentureX',icon:'folder'},{id:'timeline',label:'Timeline',icon:'folder'},{id:'games',label:'Games',icon:'gamepad'},{id:'notes',label:'Notepad',icon:'note'},{id:'settings',label:'Display',icon:'pc'},{id:'mines',label:'Minesweeper',icon:'bomb'},{id:'snake',label:'Snake',icon:'bug'},{id:'game',label:'Brick Breaker',icon:'game'},{id:'paint',label:'Paint',icon:'brush'},{id:'calculator',label:'Calculator',icon:'calculator'},{id:'help',label:'Help',icon:'terminal'}]
export function OSIcon({type='folder'}){if(!['folder','pc','note','game'].includes(type))return <span className="os-icon-tile" data-icon={type}><PixelIcon name={type}/></span>;return <svg viewBox="0 0 40 36" aria-hidden="true">{type==='pc'?<><path d="M5 3h29v23H5z" fill="#d9e1ef" stroke="#344969"/><path d="M8 6h23v16H8z" fill="#1464d8"/><path d="m11 20 15-12h5v14H8z" fill="#57bbef"/><path d="M17 27v4H9v3h22v-3h-8v-4" fill="#c4cedd" stroke="#344969"/></>:type==='note'?<><path d="M8 2h23v32H8z" fill="#fffde6" stroke="#6c7891"/><path d="M12 9h15m-15 5h15m-15 5h15m-15 5h11" stroke="#6882b8"/></>:type==='game'?<><path d="M8 9h24l5 20-7 3-7-8h-6l-7 8-7-3z" fill="#d6dcf1" stroke="#475272"/><path d="M10 14v10m-5-5h10" stroke="#234ea5" strokeWidth="3"/><circle cx="28" cy="16" r="2" fill="#e33d4c"/><circle cx="32" cy="22" r="2" fill="#36a956"/></>:<><path d="M3 8V3h13l5 6h16v23H3z" fill="#dca62c" stroke="#805923"/><path d="M3 12h34l-3 20H3z" fill="#ffdc69" stroke="#a87920"/><path d="M5 14h29" stroke="#fff0a8"/></>}</svg>}
export default function VentureOS({Game}){
 const [windows,setWindows]=useState([{id:'about',x:18,y:5,min:false,max:false,z:1}]),[active,setActive]=useState('about'),[start,setStart]=useState(false),[wall,setWall]=useState(()=>{const value=readLocal('venturex-os-wallpaper-v2','bloom');return ['bloom','blue','night'].includes(value)?value:'bloom'}),[clock,setClock]=useState(new Date()),[note,setNote]=useState(()=>{try{return localStorage.getItem('venturex-notepad')||'My next big idea…\n\n'}catch{return ''}})
 const pageVisible=usePageVisible()
 const [saved,setSaved]=useState(true)
 const desk=useRef(null),drag=useRef(null)
 useEffect(()=>{const timer=setInterval(()=>setClock(new Date()),10000);return()=>clearInterval(timer)},[])
 useEffect(()=>{setSaved(writeLocal('venturex-notepad',note))},[note])
 useEffect(()=>{writeLocal('venturex-os-wallpaper-v2',wall)},[wall])
 useEffect(()=>{const available=windows.filter(w=>!w.min);if(!available.some(w=>w.id===active)&&available.length){const next=available.reduce((a,b)=>a.z>b.z?a:b);setActive(next.id)}},[windows,active])
 const focus=id=>{setActive(id);setWindows(ws=>{const ordered=[...ws.filter(w=>w.id!==id).sort((a,b)=>a.z-b.z),...ws.filter(w=>w.id===id)];return ordered.map((w,i)=>({...w,z:i+1,min:w.id===id?false:w.min}))})}
 const open=id=>{setStart(false);setActive(id);setWindows(ws=>{const existing=ws.find(w=>w.id===id);const target=existing?{...existing,min:false}:{id,x:18+(ws.length%3)*4,y:5+(ws.length%3)*5,min:false,max:['mines','snake','game','paint','calculator'].includes(id)&&desk.current?.clientWidth<500};return [...ws.filter(w=>w.id!==id).sort((a,b)=>a.z-b.z),target].map((w,i)=>({...w,z:i+1}))})}
 const update=(id,patch)=>setWindows(ws=>ws.map(w=>w.id===id?{...w,...patch}:w))
 const begin=(e,w)=>{if(e.target.closest('button')||w.max)return;const r=desk.current.getBoundingClientRect();drag.current={id:w.id,x:e.clientX,y:e.clientY,left:w.x,top:w.y,width:r.width,height:r.height};e.currentTarget.setPointerCapture(e.pointerId)}
 const move=e=>{const d=drag.current;if(!d)return;update(d.id,{x:Math.max(0,Math.min(32,d.left+(e.clientX-d.x)/d.width*100)),y:Math.max(0,Math.min(35,d.top+(e.clientY-d.y)/d.height*100))})}
 return <div className="venture-os" onKeyDown={e=>{if(e.key==='Escape'){setStart(false)}}}>
  <div className="os-monitor-bar"><span>VENTUREX PERSONAL COMPUTER</span></div>
  <div className={`os-desktop os-wall-${wall}`} ref={desk} onPointerDown={e=>{if(e.target===e.currentTarget)setStart(false)}}>
   <AsciiWallpaper/>
   <div className="os-icons">{apps.slice(0,6).map(a=><button key={a.id} onClick={()=>open(a.id)} aria-label={`Open ${a.label}`}><OSIcon type={a.icon}/><span>{a.label}</span></button>)}</div>
   {windows.map(w=>{const app=apps.find(a=>a.id===w.id);return <section key={w.id} aria-label={`${app.label} window`} className={`os-window ${w.max?'is-max':''} ${active===w.id?'is-active':''}`} hidden={w.min} style={{left:`${w.x}%`,top:`${w.y}%`,zIndex:w.z,maxWidth:w.max?"100%":`${100-w.x}%`,maxHeight:w.max?"100%":`${100-w.y}%`}} onPointerDown={()=>{if(active!==w.id)focus(w.id)}}>
    <div className="os-titlebar" onPointerDown={e=>begin(e,w)} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} onDoubleClick={()=>update(w.id,{max:!w.max})}><span><OSIcon type={app.icon}/>{app.label}</span><div><button aria-label={`Minimize ${app.label}`} onClick={()=>{update(w.id,{min:true});setActive(null)}}>_</button><button aria-label={`${w.max?'Restore':'Maximize'} ${app.label}`} onClick={()=>update(w.id,{max:!w.max})}>□</button><button aria-label={`Close ${app.label}`} onClick={()=>{setWindows(ws=>ws.filter(x=>x.id!==w.id));setActive(null)}}>×</button></div></div>
    <div className="os-menubar"><span>{w.id==='notes'?'Plain text document':'VentureX Explorer'}</span><span>{w.id==='notes'?(saved?'Auto-saved locally':'Session only'):'2026 edition'}</span></div>
    <div className="os-content"><Suspense fallback={<div className="os-loading" role="status"><span className="os-loading-icon" aria-hidden="true"/>Opening {app.label}…</div>}>
     {w.id==='about'&&<div className="os-about"><div className="os-about-hero"><span className="os-about-edition">E-CELL BMSIT&amp;M · 2026</span><h2>VENTURE<span>X</span></h2><p>Your idea. The next big thing.</p></div><div className="os-about-body"><p>A national stage for student founders to pitch their ventures directly to investors.</p><div className="os-about-facts"><div><strong>30 DEC</strong><span>Wednesday, 2026</span></div><div><strong>BMSIT&amp;M</strong><span>Yelahanka, Bengaluru</span></div><div><strong>ONLINE → LIVE</strong><span>Submit, get shortlisted, pitch</span></div></div><div className="os-about-actions"><button onClick={()=>open('timeline')}>Explore the timeline →</button><a href="#about">More about VentureX ↗</a></div></div></div>}
     {w.id==='computer'&&<><p>Explore VentureX</p><div className="os-explorer-files">{apps.filter(a=>a.id!=='computer').map(a=><button key={a.id} onClick={()=>open(a.id)}><OSIcon type={a.icon}/>{a.label}</button>)}</div></>}
     {w.id==='timeline'&&<><h2>From idea to live pitch</h2><ol className="os-timeline"><li><strong>Submit online</strong><p>Share your startup pitch and video demonstration.</p></li><li><strong>Get shortlisted</strong><p>Selected teams are invited to present in person.</p></li><li><strong>Pitch to investors</strong><p>30 December · 9 AM–4 PM IST<br/>BMSIT&amp;M, Bengaluru</p></li></ol><a href="#timeline">View event timeline ↗</a></>}
     {w.id==='games'&&<div className="os-arcade"><h2>Games</h2><p>Pick a game. Maximize its window for more room inside the screen.</p>{[['mines','Sweep the board. Flag the mines.'],['snake','Eat, grow, and beat your best.'],['game','Break every brick with your paddle.']].map(([id,desc])=>{const a=apps.find(a=>a.id===id);return <button key={id} onClick={()=>open(id)}><OSIcon type={a.icon}/><span><strong>{a.label}</strong><small>{desc}</small></span></button>})}</div>}
     {w.id==='mines'&&<Minesweeper active={active===w.id&&!w.min&&pageVisible}/>}
     {w.id==='snake'&&<Snake active={active===w.id&&!w.min&&pageVisible}/>}
     {w.id==='paint'&&<Paint/>}
     {w.id==='calculator'&&<Calculator/>}
     {w.id==='help'&&<Help/>}
     {w.id==='game'&&<Game active={active===w.id&&!w.min&&pageVisible}/>}
     {w.id==='notes'&&<textarea aria-label="Notepad document" value={note} onChange={e=>setNote(e.target.value)} spellCheck="false"/>}
     {w.id==='settings'&&<><h2>Display properties</h2><p>Choose your desktop background.</p><div className="os-wall-options">{['bloom','blue','night'].map(bg=><button key={bg} aria-pressed={wall===bg} onClick={()=>setWall(bg)}>{bg}</button>)}</div></>}
    </Suspense></div><div className="os-statusbar">{w.id==='notes'?`${note.length} characters · ${saved?"Saved on this device":"Storage unavailable — session only"}`:'VentureX · E-Cell BMSIT&M'}</div>
   </section>})}
   {start&&<div className="os-start-menu"><header><OSIcon type="pc"/>Student founder</header><div>{apps.map(a=><button key={a.id} onClick={()=>open(a.id)}><OSIcon type={a.icon}/>{a.label}</button>)}</div><footer><button onClick={()=>{setWindows(ws=>ws.map(w=>({...w,min:true})));setStart(false);setActive(null)}}>Show desktop</button></footer></div>}
  </div>
  <div className="os-taskbar"><button className="os-start" aria-expanded={start} onClick={()=>setStart(!start)}><span aria-hidden="true">▦</span> start</button><div className="os-tasks" role="group" aria-label="Open windows">{windows.map(w=><button key={w.id} className={w.min?"is-minimized":""} title={apps.find(a=>a.id===w.id).label} aria-label={`${apps.find(a=>a.id===w.id).label}${w.min?" (minimized)":""}`} aria-pressed={!w.min&&active===w.id} onClick={()=>{if(!w.min&&active===w.id){update(w.id,{min:true});setActive(null)}else focus(w.id)}}><OSIcon type={apps.find(a=>a.id===w.id).icon}/><span>{apps.find(a=>a.id===w.id).label}</span></button>)}</div><time>{clock.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Calcutta'})}</time></div>
 </div>
}
