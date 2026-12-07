import {useEffect,useRef,useState} from 'react'
import {calculate} from './rules.js'
import PixelIcon from './PixelIcon.jsx'
import './apps.css'
export function Calculator(){
 const[display,setDisplay]=useState('0'),[stored,setStored]=useState(null),[operator,setOperator]=useState(null),[fresh,setFresh]=useState(true),[error,setError]=useState('')
 const clear=()=>{setDisplay('0');setStored(null);setOperator(null);setFresh(true);setError('')}
 const enter=value=>{
  if(value==='C'){clear();return}
  if(error){if(/^\d$/.test(value)){setError('');setDisplay(value);setStored(null);setOperator(null);setFresh(false)}return}
  if(/^\d$/.test(value)||value==='.'){if(fresh){setDisplay(value==='.'?'0.':value);setFresh(false)}else if(display.length<14&&!(value==='.'&&display.includes('.')))setDisplay(display==='0'&&value!=='.'?value:display+value);return}
  if(value==='⌫'){setDisplay(display.length>1&&display.slice(0,-1)!=='-'?display.slice(0,-1):'0');setFresh(false);return}
  if(value==='±'){if(Number(display)!==0)setDisplay(display.startsWith('-')?display.slice(1):'-'+display);return}
  if(['+','−','×','÷','='].includes(value)){
   try{let result=display;if(operator&&stored!==null&&!fresh){result=calculate(stored,Number(display),operator);setDisplay(result)}
    if(value==='='){setStored(null);setOperator(null)}else{setStored(Number(result));setOperator(value)}setFresh(true)
   }catch(err){setError(err.message);setStored(null);setOperator(null);setFresh(true)}
  }
 }
 const key=e=>{const mapped={'Enter':'=','Escape':'C','Backspace':'⌫','*':'×','/':'÷','-':'−'};const value=mapped[e.key]||e.key;if(/^[0-9.]$/.test(value)||['=','C','⌫','×','÷','−','+'].includes(value)){e.preventDefault();enter(value)}}
 return <div className="retro-app calculator-app" onKeyDown={key}><div className="calculator-display" aria-live="polite"><small>{operator!==null?`${stored} ${operator}`:'Calculator'}</small><output>{error||display}</output></div><div className="calculator-keys">{['C','⌫','±','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='].map(value=><button className={value==='='?'calculator-equals':''} key={value} onClick={()=>enter(value)} aria-label={value==='⌫'?'Backspace':value==='±'?'Change sign':value==='C'?'Clear calculator':value}>{value}</button>)}</div><p>Keyboard: numbers, + − * /, Enter. Esc clears.</p></div>
}
const palette=['#101820','#ffffff','#e33c37','#f4b943','#fcdf53','#3d9949','#277dd0','#263fb9','#8d4c9f','#e884b6']
export function Paint(){
 const canvas=useRef(null),drawing=useRef(false),history=useRef([]),previous=useRef(null)
 const[color,setColor]=useState('#263fb9'),[size,setSize]=useState(4),[tool,setTool]=useState('pencil'),[undoCount,setUndoCount]=useState(0),[message,setMessage]=useState('Draw with your mouse, pen, or finger.')
 useEffect(()=>{const ctx=canvas.current.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,480,300)},[])
 const saveUndo=()=>{history.current.push(canvas.current.getContext('2d').getImageData(0,0,480,300));if(history.current.length>12)history.current.shift();setUndoCount(history.current.length)}
 const point=e=>{const r=canvas.current.getBoundingClientRect();return{x:(e.clientX-r.left)*480/r.width,y:(e.clientY-r.top)*300/r.height}}
 const stroke=(from,to)=>{const ctx=canvas.current.getContext('2d');ctx.strokeStyle=tool==='eraser'?'#ffffff':color;ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=size;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();ctx.beginPath();ctx.arc(to.x,to.y,size/2,0,Math.PI*2);ctx.fill()}
 const down=e=>{if(e.button!==0)return;e.preventDefault();saveUndo();drawing.current=true;previous.current=point(e);canvas.current.setPointerCapture(e.pointerId);stroke(previous.current,previous.current)}
 const move=e=>{if(!drawing.current)return;const p=point(e);stroke(previous.current,p);previous.current=p}
 const undo=()=>{const snapshot=history.current.pop();if(snapshot){canvas.current.getContext('2d').putImageData(snapshot,0,0);setUndoCount(history.current.length);setMessage('Last stroke undone.')}}
 const clear=()=>{saveUndo();const ctx=canvas.current.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,480,300);setMessage('Canvas cleared. Undo restores it.')}
 const download=()=>canvas.current.toBlob(blob=>{if(!blob){setMessage('Could not export. Try again.');return}const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='venturex-paint.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setMessage('PNG exported. Drawing stays here.')},'image/png')
 return <div className="retro-app paint-app"><div className="retro-toolbar"><button aria-pressed={tool==='pencil'} onClick={()=>setTool('pencil')}><PixelIcon name="brush"/>Pencil</button><button aria-pressed={tool==='eraser'} onClick={()=>setTool('eraser')}>Eraser</button><label>Size <select aria-label="Brush size" value={size} onChange={e=>setSize(Number(e.target.value))}>{[2,4,8,16].map(n=><option key={n}>{n}</option>)}</select></label></div><div className="paint-palette" aria-label="Paint colors">{palette.map(c=><button key={c} aria-label={`Color ${c}`} aria-pressed={color===c} style={{background:c}} onClick={()=>{setColor(c);setTool('pencil')}}/>)}</div><canvas ref={canvas} className="paint-canvas" width="480" height="300" aria-label="Paint drawing canvas. Draw using a mouse, pen, or touch." onPointerDown={down} onPointerMove={move} onPointerUp={()=>drawing.current=false} onPointerCancel={()=>drawing.current=false}/><div className="retro-toolbar"><button onClick={undo} disabled={!undoCount}><PixelIcon name="undo"/>Undo</button><button onClick={clear}>Clear</button><button onClick={download}><PixelIcon name="save"/>Save PNG</button></div><p role="status">{message}</p></div>
}
export function Help(){return <div className="retro-app os-help"><h2>Welcome to VentureX OS</h2><p>A little desktop inside the presentation screen.</p><h3>Find your way</h3><p>Click a desktop icon, use Start, or browse My Computer. Games contains Minesweeper, Snake, and Brick Breaker. Paint and Calculator live in Start and My Computer.</p><h3>Manage windows</h3><p>Drag the blue title bar. Minimize sends an app to the taskbar; click its taskbar button to restore it. Maximize uses only this presentation screen. Close ends that app's current session.</p><h3>Play</h3><p>Minesweeper: reveal safe squares; use Flag mode or right-click to mark mines. Snake: Start, then arrows, WASD, or direction buttons. Brick Breaker: Start, then focus the playfield to use arrow keys or drag the paddle.</p><h3>Your files</h3><p>Notepad, wallpaper, and your Snake best score are saved on this browser when local storage is available. Paint stays during this session; use Save PNG to keep a copy. Nothing is uploaded.</p><h3>Take a break</h3><p>Games pause when another app is active, minimized, or the browser tab is hidden. Use Resume when you return to an action game.</p></div>}
