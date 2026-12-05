import {useEffect,useRef} from 'react'

// Procedural geometry and lighting. No reference image is loaded or sampled.
function RetroComputer(){
 const ref=useRef(null), inputRef=useRef(null)
 useEffect(()=>{
  const canvas=ref.current, ctx=canvas.getContext('2d');
  const surface=document.createElement('canvas');surface.width=960;surface.height=1200;
  const s=surface.getContext('2d');
  const shape=(path,fill)=>{s.fillStyle=fill;s.fill(new Path2D(path))};
  const gradient=(x,y,x2,y2,stops)=>{const g=s.createLinearGradient(x,y,x2,y2);stops.forEach(([p,c])=>g.addColorStop(p,c));return g};
  // The bottom case, its front thickness, and the sloped keyboard deck.
  shape('M47 680 L646 630 Q696 639 739 688 L941 845 Q961 864 937 891 L431 1027 Q405 1035 375 1015 L58 856 Q40 832 47 680Z',gradient(100,650,500,1040,[[0,'#777'],[.6,'#555'],[1,'#151515']]));
  shape('M48 674 L638 627 Q674 625 704 650 L935 842 Q956 862 927 875 L422 989 Q403 993 383 981 L55 826Z',gradient(200,640,680,1010,[[0,'#bbb'],[.32,'#eee'],[.65,'#999'],[1,'#ddd']]));
  // Monitor: rounded rear shell, dark left face, lit top and front bevel.
  shape('M107 304 Q346 263 596 287 Q646 291 666 321 L687 605 Q690 629 669 635 L133 665 Q103 658 99 625 L91 337 Q91 315 107 304Z',gradient(90,350,690,540,[[0,'#777'],[.22,'#444'],[.38,'#ddd'],[.8,'#eee'],[1,'#888']]));
  shape('M107 303 Q352 266 599 290 L655 320 280 350 97 326Z',gradient(0,275,0,355,[[0,'#fafafa'],[1,'#aaa']]));
  shape('M280 349 L655 318 681 621 283 655Z',gradient(280,350,680,640,[[0,'#eee'],[.4,'#bbb'],[.76,'#eee'],[1,'#aaa']]));
  shape('M304 376 L595 349 628 591 323 622Z','#161616');
  shape('M305 377 L319 391 334 602 323 622Z','#666');
  shape('M594 349 L628 365 628 591 584 575Z','#080808');
  shape('M315 386 L579 366 585 575 334 605Z','#eeeeee');
  // Lower bezel, ventilation and monitor base cast shadow.
  shape('M130 637 L671 613 653 660 180 700 109 676Z',gradient(0,625,0,705,[[0,'#ddd'],[.55,'#777'],[1,'#222']]));
  shape('M166 692 L605 656 657 681 228 731 120 710Z','#222');
  for(let i=0;i<11;i++)shape(`M${132+i*10} 570 l4 -1 2 42 -4 1Z`,'#333');
  // Recessed keyboard, then individual key tops and their dark lower edges.
  shape('M298 759 L724 696 872 822 440 930Z','#555');
  const point=(u,v)=>[298+426*u+142*v,759-63*u+171*v];
  const key=(u,v,w,h)=>{const a=point(u,v),b=point(u+w,v),c=point(u+w,v+h),d=point(u,v+h);shape(`M${a} L${b} L${c} L${d}Z`,'#292929');shape(`M${a[0]+2},${a[1]-5} L${b[0]-2},${b[1]-5} L${c[0]-3},${c[1]-9} L${d[0]+2},${d[1]-9}Z`,'#d8d8d8')};
  for(let row=0;row<5;row++)for(let col=0;col<14;col++)key(.025+col*.068,.025+row*.175,.058,.14);
  key(.22,.9,.46,.08);
  // Render the shaded geometry as variable-size black halftone dots.
  const pixels=s.getImageData(0,0,960,1200).data;
  canvas.width=1440;canvas.height=1350;
  ctx.fillStyle='#000';ctx.fillRect(0,0,1440,1350);
  ctx.scale(1.5,1.5);ctx.translate(0,-170);
  // Keep the case white while leaving the space around its silhouette black.
  s.globalCompositeOperation='source-in';s.fillStyle='#fff';s.fillRect(0,0,960,1200);
  ctx.drawImage(surface,0,0);ctx.fillStyle='#080808';
  const spacing=6.3;
  for(let row=0,y=175;y<1070;y+=spacing,row++)for(let x=(row%2)*spacing/2;x<960;x+=spacing){const i=(Math.floor(y)*960+Math.floor(x))*4;const darkness=1-pixels[i]/255;if(pixels[i+3]<128||darkness<.025)continue;const radius=spacing*.62*Math.sqrt(darkness);ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill()}
  // Electric-blue graphic accents sit above the printed halftone.
  ctx.fillStyle='#2900f5';
  ['M319 390 L578 372 582 574 335 602Z','M574 208 L615 214 562 348Z','M718 225 L750 226 727 361 624 327 597 351 615 305 699 327Z','M85 619 L270 609 90 649Z','M77 844 L159 708 279 720 322 626 287 750 189 746 130 864Z','M345 656 L355 883 323 884Z'].forEach(p=>ctx.fill(new Path2D(p)));

  const input=inputRef.current;
  let mode='menu', command='', score=0, paddle=112, ball={x:125,y:155,vx:1.7,vy:-2}, bricks=[];
  const resetGame=()=>{score=0;paddle=112;ball={x:125,y:155,vx:1.7,vy:-2};bricks=Array.from({length:4},(_,row)=>Array.from({length:7},(_,col)=>({x:8+col*34,y:51+row*17,alive:true}))).flat();mode='game'};
  const pages={ABOUT:['A national stage for','student founders to pitch','directly to investors.'],TIMELINE:['01  SUBMIT ONLINE','02  GET SHORTLISTED','03  PITCH LIVE','30 DEC 2026 / BENGALURU'],FAQ:['Who can join?','Student founders with a','startup idea or venture.']};
  const navigate=()=>{const target=command==='ABOUT'?'about':command==='TIMELINE'?'timeline':'faqs';document.getElementById(target)?.scrollIntoView({behavior:'smooth'})};
  const runCommand=raw=>{command=raw.trim().toUpperCase();input.value='';if(command==='GAME'){resetGame();if(window.matchMedia('(pointer: coarse)').matches)input.blur();else input.focus({preventScroll:true});return}if(command==='REGISTER'){window.open('https://unstop.com/o/z50C9nJ?lb=8XwWIxhy&utm_medium=Share&utm_source=competitions&utm_campaign=Ecell-bmsitm','_blank','noopener,noreferrer');mode='menu';return}mode=pages[command]?'page':'menu'};
  const base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;
  base.getContext('2d').drawImage(canvas,0,0);
  const screenOutline=new Path2D('M319 390 L578 372 582 574 335 602Z');
  const keyboardDragArea=new Path2D('M260 690 L745 640 L930 845 L430 990Z');
  let dragPointer=null, dragArea='screen';
  const setPaddleFromX=(x,area)=>{paddle=Math.max(23,Math.min(228,area==='keyboard'?23+(x-300)/550*205:x-330))};
  const render=()=>{
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(base,0,0);ctx.restore();
   ctx.save();ctx.clip(screenOutline);ctx.fillStyle='#2100b8';ctx.fillRect(310,360,290,260);
   ctx.transform(1,-.075,.055,1,330,400);ctx.fillStyle='#fff';ctx.font='bold 13px monospace';ctx.fillText('VENTUREX OS',6,12);
   ctx.font='10px monospace';ctx.fillStyle='#c5c2ff';ctx.fillText(mode==='game'?'BRICK BREAKER':mode==='page'?`${command}  /  ESC TO MENU`:'TYPE A COMMAND + ENTER',6,29);ctx.fillRect(6,37,224,1);
   if(mode!=='menu'){ctx.fillStyle='#fff';ctx.font='bold 10px monospace';ctx.fillText('[MENU]',195,12)}
   if(mode==='game'||mode==='lost'||mode==='won'){
    ctx.font='11px monospace';ctx.fillStyle='#fff';ctx.fillText(`SCORE ${String(score).padStart(3,'0')}`,8,48);
    bricks.forEach(b=>{if(!b.alive)return;ctx.fillStyle='#aaa9cf';ctx.fillRect(b.x,b.y,29,11);ctx.fillStyle='#dedcff';ctx.fillRect(b.x,b.y,29,3)});
    ctx.fillStyle='#ff9d29';ctx.fillRect(ball.x-3,ball.y-3,6,6);ctx.fillRect(paddle-17,185,34,5);
    ctx.fillStyle='#c5c2ff';ctx.font='9px monospace';ctx.fillText('ARROWS OR DRAG TO MOVE',6,202);
    if(mode!=='game'){ctx.fillStyle='#2100b8';ctx.fillRect(32,111,190,51);ctx.fillStyle='#fff';ctx.font='bold 13px monospace';ctx.fillText(mode==='won'?'YOU CLEARED IT!':'GAME OVER',63,132);ctx.font='9px monospace';ctx.fillText('TAP TO RETRY / MENU TO EXIT',43,150)}
   }else if(mode==='page'){
    ctx.font='12px monospace';ctx.fillStyle='#fff';pages[command].forEach((line,i)=>ctx.fillText(line,7,61+i*18));
    ctx.fillStyle='#c5c2ff';ctx.font='10px monospace';ctx.fillText('ENTER: VIEW SECTION',7,174)
   }else{
    ctx.font='12px monospace';ctx.fillStyle='#fff';['> ABOUT      > TIMELINE','> FAQ        > REGISTER','> GAME'].forEach((line,i)=>ctx.fillText(line,7,63+i*24));
    ctx.fillStyle='#c5c2ff';ctx.font='10px monospace';ctx.fillText('BREAK BRICKS. PITCH BIG.',7,153);
    ctx.fillText('> '+input.value.slice(-23),7,181);
    if(document.activeElement===input&&Math.floor(Date.now()/550)%2===0){ctx.fillStyle='#fff';ctx.fillRect(19+Math.min(input.value.length,23)*6,170,6,13)}
   }
   ctx.restore();
  };
  const onInput=()=>{input.value=input.value.replace(/[^a-zA-Z]/g,'').slice(0,12).toUpperCase();render()};
  const onKey=e=>{if(e.key==='Escape'){mode='menu';input.value='';render()}else if(e.key==='Enter'){e.preventDefault();if(mode==='menu')runCommand(input.value);else if(mode==='page'){navigate();mode='menu'}else if(mode==='lost'||mode==='won')resetGame();render()}else if(mode==='game'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();paddle=Math.max(23,Math.min(228,paddle+(e.key==='ArrowLeft'?-18:18)))}};
  const onPointer=e=>{
   const rect=canvas.getBoundingClientRect();
   const scale=Math.min(rect.width/canvas.width,rect.height/canvas.height);
   const x=(e.clientX-rect.left-(rect.width-canvas.width*scale)/2)/scale/1.5;
   const y=(e.clientY-rect.top-(rect.height-canvas.height*scale)/2)/scale/1.5+170;
   const onScreen=s.isPointInPath(screenOutline,x,y);
   const onKeyboard=mode==='game'&&s.isPointInPath(keyboardDragArea,x,y);
   if(!onScreen&&!onKeyboard)return;
   // Keep the canvas's default pointer action from blurring the text field.
   e.preventDefault();
   if(onScreen&&mode!=='menu'&&x>=525&&x<=580&&y>=380&&y<=422){mode='menu';dragPointer=null;input.value='';input.blur();render();return}
   if(mode==='menu'){
    const sy=y-400, sx=x-330;
    const row=Math.round((sy-63)/24);
    if(sx>=0&&sx<245&&row>=0&&row<3&&Math.abs(sy-(63+row*24))<12){
     const choices=[['ABOUT','TIMELINE'],['FAQ','REGISTER'],['GAME']];const selected=choices[row][sx<120?0:1];if(selected)runCommand(selected);
    }
    if(mode==='menu')input.focus({preventScroll:true});
   }else if(mode==='lost'||mode==='won')resetGame();
   else if(mode==='game'){dragPointer=e.pointerId;dragArea=onKeyboard?'keyboard':'screen';canvas.setPointerCapture(e.pointerId);setPaddleFromX(x,dragArea);if(e.pointerType==='mouse')input.focus({preventScroll:true})}
   render();
  };
  const onMove=e=>{if(mode!=='game'||dragPointer!==e.pointerId)return;const rect=canvas.getBoundingClientRect();const scale=Math.min(rect.width/canvas.width,rect.height/canvas.height);const x=(e.clientX-rect.left-(rect.width-canvas.width*scale)/2)/scale/1.5;setPaddleFromX(x,dragArea);render()};
  const onPointerUp=e=>{if(dragPointer===e.pointerId)dragPointer=null};
  const tick=()=>{if(mode==='game'&&ball.vy!==0){ball.x+=ball.vx;ball.y+=ball.vy;if(ball.x<7||ball.x>243)ball.vx*=-1;if(ball.y<46)ball.vy=Math.abs(ball.vy);if(ball.y>181&&ball.y<191&&Math.abs(ball.x-paddle)<21){ball.vy=-Math.abs(ball.vy);ball.vx+=(ball.x-paddle)*.025}if(ball.y>207){ball.vy=0;mode='lost'}for(const b of bricks){if(b.alive&&ball.x>b.x-3&&ball.x<b.x+32&&ball.y>b.y-3&&ball.y<b.y+14){b.alive=false;ball.vy*=-1;score+=10;break}}if(bricks.every(b=>!b.alive)){ball.vy=0;mode='won'}}render()};
  canvas.addEventListener('pointerdown',onPointer);canvas.addEventListener('pointermove',onMove);canvas.addEventListener('pointerup',onPointerUp);canvas.addEventListener('pointercancel',onPointerUp);input.addEventListener('input',onInput);input.addEventListener('keydown',onKey);
  const timer=window.setInterval(tick,32);render();
  return ()=>{clearInterval(timer);canvas.removeEventListener('pointerdown',onPointer);canvas.removeEventListener('pointermove',onMove);canvas.removeEventListener('pointerup',onPointerUp);canvas.removeEventListener('pointercancel',onPointerUp);input.removeEventListener('input',onInput);input.removeEventListener('keydown',onKey)};
 },[])
 return <><canvas ref={ref} className="retro-computer" aria-hidden="true"/><textarea ref={inputRef} className="computer-input" aria-label="VentureX computer. Type ABOUT, TIMELINE, FAQ, REGISTER, or GAME and press Enter. Drag on the blue game screen or keyboard illustration to move the paddle; Escape returns to the menu." spellCheck="false" maxLength={12}/></>
}

export default RetroComputer;


