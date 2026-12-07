import {useEffect,useRef,useState} from 'react'
import {createMines,revealMines,placeFood,stepSnake} from './rules.js'
import {readLocal,writeLocal,usePageVisible} from './state.js'
import PixelIcon from './PixelIcon.jsx'
import './apps.css'
const SIZE=8, MINES=10
export function Minesweeper({active}){
 const[board,setBoard]=useState(null),[status,setStatus]=useState('ready'),[flags,setFlags]=useState(false),[seconds,setSeconds]=useState(0)
 const visible=usePageVisible()
 useEffect(()=>{if(status!=='playing'||!active||!visible)return;const id=setInterval(()=>setSeconds(s=>s+1),1000);return()=>clearInterval(id)},[status,active,visible])
 const reset=()=>{setBoard(null);setStatus('ready');setSeconds(0)}
 const play=(index,flag=false)=>{
  if(status==='lost'||status==='won')return
  if(flag&&!board)return
  let next=board||createMines(SIZE,MINES,index)
  if(flag){if(next[index].open)return;next=next.map((c,i)=>i===index?{...c,flag:!c.flag}:c);setBoard(next);return}
  if(next[index].flag)return
  next=revealMines(next,index,SIZE);setBoard(next)
  setStatus(next[index].mine?'lost':next.every(c=>c.mine||c.open)?'won':'playing')
 }
 const cells=board||Array.from({length:SIZE*SIZE},()=>({open:false,flag:false,count:0,mine:false}))
 return <div className="retro-app mines-app"><div className="retro-toolbar"><output aria-label="Mines remaining" className="retro-led">{String(MINES-cells.filter(c=>c.flag).length).padStart(2,'0')}</output><button onClick={reset} aria-label="New Minesweeper game"><PixelIcon name="reload"/>New</button><button aria-pressed={flags} onClick={()=>setFlags(v=>!v)} aria-label="Flag mode"><PixelIcon name="flag"/>Flag</button><output aria-label="Elapsed seconds" className="retro-led">{String(seconds).padStart(3,'0')}</output></div><div className="mines-grid" aria-label="Minesweeper board">{cells.map((c,i)=><button key={i} className={`${c.open?'revealed':''} ${status==='lost'&&c.mine?'mine-hit':''}`} data-count={c.count} aria-label={`Row ${Math.floor(i/SIZE)+1}, column ${i%SIZE+1}: ${status==='lost'&&c.mine?'mine':c.flag?'flagged':c.open?`${c.count} adjacent mines`:'covered'}`} onClick={()=>play(i,flags)} onContextMenu={e=>{e.preventDefault();play(i,true)}} disabled={status==='won'||status==='lost'}>{c.flag&&!(status==='lost'&&c.mine)?<PixelIcon name="flag"/>:(c.open||status==='lost')&&c.mine?<PixelIcon name="bomb"/>:c.open&&c.count?c.count:null}</button>)}</div><p role="status">{status==='ready'?'Reveal a square to begin. First move is safe.':status==='lost'?'Mine hit. Start a new game!':status==='won'?'All clear! You found every safe square.':!active||!visible?'Timer paused.':`Reveal safe squares. Right-click or use Flag mode.`}</p></div>
}
const initialBody=()=>[{x:7,y:8},{x:6,y:8},{x:5,y:8}]
export function Snake({active}){
 const[body,setBody]=useState(initialBody),[food,setFood]=useState({x:11,y:8}),[status,setStatus]=useState('ready'),[score,setScore]=useState(0),[best,setBest]=useState(()=>Number(readLocal('venturex-os-snake-best','0'))||0)
 const dir=useRef({x:1,y:0}),nextDir=useRef({x:1,y:0}),turned=useRef(false),surface=useRef(null),visible=usePageVisible()
 const turn=(x,y)=>{if(turned.current||x===-dir.current.x&&y===-dir.current.y)return;nextDir.current={x,y};turned.current=true}
 const reset=()=>{setBody(initialBody());setFood({x:11,y:8});setScore(0);setStatus('ready');dir.current={x:1,y:0};nextDir.current={x:1,y:0};turned.current=false}
 useEffect(()=>{if((!active||!visible)&&status==='playing')setStatus('paused')},[active,visible,status])
 useEffect(()=>{if(status!=='playing'||!active||!visible)return;const id=setTimeout(()=>{dir.current=nextDir.current;turned.current=false;const step=stepSnake(body,dir.current,food,16);if(step.dead){setStatus('lost');return}setBody(step.body);if(step.eating){const newScore=score+10;setScore(newScore);if(newScore>best){setBest(newScore);writeLocal('venturex-os-snake-best',newScore)}const next=placeFood(step.body,16);setFood(next);if(!next)setStatus('won')}},150);return()=>clearTimeout(id)},[body,food,status,active,visible,score,best])
 const toggle=()=>{setStatus(s=>s==='playing'?'paused':'playing');surface.current?.focus({preventScroll:true})}
 const key=e=>{const moves={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};if(moves[e.key]){e.preventDefault();turn(...moves[e.key])}else if(e.key===' '){e.preventDefault();if(status!=='lost'&&status!=='won')toggle()}}
 useEffect(()=>{if(!active||status!=='playing')return;window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[active,status])
 return <div className="retro-app snake-app"><div className="retro-toolbar"><span>Score {score} · Best {best}</span><button disabled={status==='lost'||status==='won'} onClick={toggle}><PixelIcon name={status==='playing'?'pause':'play'}/>{status==='playing'?'Pause':status==='ready'?'Start':'Resume'}</button><button onClick={reset} aria-label="New Snake game"><PixelIcon name="reload"/></button></div><svg ref={surface} className="snake-board" viewBox="0 0 160 160" tabIndex={0} role="img" aria-label="Snake playfield. Use arrows or WASD. Space pauses."><rect width="160" height="160" fill="#b7c49b"/>{body.map((p,i)=><rect key={i} x={p.x*10+1} y={p.y*10+1} width="8" height="8" fill={i===0?'#132c20':'#365237'}/>)}{food&&<rect x={food.x*10+2} y={food.y*10+2} width="6" height="6" fill="#8a231f"/>}</svg><div className="snake-directions" aria-label="Snake direction controls">{[['left',-1,0],['up',0,-1],['down',0,1],['right',1,0]].map(([name,x,y])=><button key={name} onClick={()=>turn(x,y)} aria-label={`Move ${name}`}><PixelIcon name={`arrow-${name}`}/></button>)}</div><p role="status">{status==='lost'?'Game over. Start a new game.':status==='won'?'Perfect game! You filled the board.':status==='paused'?'Paused — press Resume when ready.':status==='ready'?'Press Start. Use arrows, WASD, or the buttons.':'Eat the red squares. Avoid walls and yourself.'}</p></div>
}
