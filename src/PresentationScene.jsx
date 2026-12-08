import {useEffect, useRef, useState} from 'react'
import presenter from './inspo/design/Presenting Lady.svg'
import listeners from './inspo/design/Listeners.svg'
import board from './inspo/design/Board.svg'
import './PresentationScene.css'

function HalftoneFigure({src,className}){
 const ref=useRef(null)
 useEffect(()=>{
  let cancelled=false
  const image=new Image()
  image.onload=()=>{
   if(cancelled)return
   const canvas=ref.current,w=720,h=Math.round(w*image.height/image.width)
   canvas.width=w;canvas.height=h
   const ctx=canvas.getContext('2d'),plate=document.createElement('canvas')
   plate.width=w;plate.height=h
   const p=plate.getContext('2d');p.drawImage(image,0,0,w,h)
   const data=p.getImageData(0,0,w,h).data
   ctx.drawImage(plate,0,0)
   ctx.globalCompositeOperation='source-in';ctx.fillStyle='#f1f1e9';ctx.fillRect(0,0,w,h)
   ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#08090d'
   const step=5.6
   for(let row=0,y=0;y<h;y+=step,row++)for(let x=row%2*step/2;x<w;x+=step){
    const i=(Math.floor(y)*w+Math.floor(x))*4
    if(data[i+3]<80)continue
    const light=(data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722)/255
    ctx.beginPath();ctx.arc(x,y,step*.59*Math.sqrt((1-light)*.85),0,Math.PI*2);ctx.fill()
   }
  }
  image.src=src
  return()=>{cancelled=true}
 },[src])
 return <canvas ref={ref} className={className} aria-hidden="true"/>
}

function BrickGame({active=true}){
 const activity=useRef(false),[running,setRunning]=useState(false)
 const paddleTarget=useRef(160)
 useEffect(()=>{if(!active)setRunning(false)},[active])
 activity.current=active&&running
 const ref=useRef(null),[round,setRound]=useState(0),[status,setStatus]=useState('Move with arrows or drag. Break every brick.')
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas.getContext('2d')
  let paddle=paddleTarget.current,ball={x:160,y:145,vx:115,vy:-115},score=0,ended=false,frame,last=0
  const bricks=Array.from({length:24},(_,i)=>({x:10+(i%8)*38,y:27+Math.floor(i/8)*17,alive:true}))
  const move=e=>{const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/320,r.height/205),left=r.left+(r.width-320*scale)/2;paddleTarget.current=Math.max(23,Math.min(297,(e.clientX-left)/scale))}
  const down=e=>{e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);move(e)}
  const key=e=>{if(activity.current&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();paddleTarget.current=Math.max(23,Math.min(297,paddleTarget.current+(e.key==='ArrowLeft'?-22:22)))}}
  window.addEventListener('keydown',key)
  const draw=time=>{
   const dt=Math.min((time-last)/1000||0,.025);last=time
   paddle=paddleTarget.current
   if(!ended&&activity.current){
    ball.x+=ball.vx*dt;ball.y+=ball.vy*dt
    if(ball.x<4||ball.x>316)ball.vx=(ball.x<4?1:-1)*Math.abs(ball.vx)
    if(ball.y<19)ball.vy=Math.abs(ball.vy)
    if(ball.vy>0&&ball.y>=174&&ball.y<184&&Math.abs(ball.x-paddle)<26){ball.vy=-Math.abs(ball.vy);ball.vx+=(ball.x-paddle)*2}
    for(const b of bricks)if(b.alive&&ball.x>b.x-3&&ball.x<b.x+36&&ball.y>b.y-3&&ball.y<b.y+15){b.alive=false;ball.vy*=-1;score+=10;break}
    if(ball.y>204||bricks.every(b=>!b.alive)){ended=true;setStatus(ball.y>204?'Game over. Play again?':'All clear! You broke every brick.')}
   }
   ctx.fillStyle='#090e46';ctx.fillRect(0,0,320,205)
   ctx.fillStyle='#dce7ff';ctx.font='10px monospace';ctx.fillText(`SCORE ${String(score).padStart(3,'0')}`,10,13)
   bricks.forEach(b=>{if(b.alive){ctx.fillStyle='#91b5ff';ctx.fillRect(b.x,b.y,33,12);ctx.fillStyle='#fff';ctx.fillRect(b.x,b.y,33,2)}})
   ctx.fillStyle='#fff';ctx.fillRect(paddle-23,180,46,4);ctx.fillStyle='#caff67';ctx.fillRect(ball.x-3,ball.y-3,6,6)
   if(!ended)frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
  const release=e=>{if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)}
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('keydown',key)
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('keydown',key);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',release);canvas.removeEventListener('pointercancel',release)}
 },[round])
 return <div className="pitch-game"><div className="retro-toolbar"><button onClick={()=>{setRunning(v=>!v);ref.current?.focus({preventScroll:true})}}>{running?'Pause':'Start / Resume'}</button><span>{!active?'Paused while inactive':running?'Playing':'Ready when you are'}</span></div><canvas ref={ref} width="320" height="205" tabIndex={0} aria-label="Brick breaker. Use left and right arrow keys or drag to move the paddle."/><div className="pitch-game-controls"><button onPointerDown={()=>paddleTarget.current=Math.max(23,paddleTarget.current-40)} aria-label="Move paddle left">◀</button><span role="status">{status}</span><button onPointerDown={()=>paddleTarget.current=Math.min(297,paddleTarget.current+40)} aria-label="Move paddle right">▶</button><button onClick={()=>{paddleTarget.current=160;setRound(r=>r+1);setRunning(false);setStatus('Move with arrows or drag. Break every brick.')}}>Restart</button></div></div>
}

export default function PresentationScene(){
 return <div className="presentation-scene" aria-label="Interactive VentureX presentation">
  <div className="presentation-board"><img src={board} alt="VentureX presentation board" /><div className="board-message"><div className="board-copy"><span className="board-kicker">A STAGE FOR WHAT COMES NEXT</span><h2>IDEAS INTO<br/><em>IMPACT.</em></h2><p>WHERE STUDENT FOUNDERS GET THE OPPORTUNITY TO PRESENT THEIR VENTURES TO INVESTORS, ENGAGE WITH INDUSTRY LEADERS AND EXPLORE WHAT COMES NEXT.</p></div></div></div>
  <img src={presenter} className="pitch-presenter" alt="Presenter pointing at the board"/>
  <img src={listeners} className="pitch-listeners" alt="Two seated listeners"/>
 </div>
}





