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
  const base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;
  base.getContext('2d').drawImage(canvas,0,0);
  const rows=[['1','2','3','4','5','6','7','8','9','0','-','=','Backspace'],['Tab','q','w','e','r','t','y','u','i','o','p','[',']'],['Caps','a','s','d','f','g','h','j','k','l',';','Enter'],['Shift','z','x','c','v','b','n','m',',','.','/','Shift'],['Ctrl','Alt','Space','Left','Right']];
  const keys=[];
  rows.forEach((row,r)=>{
   const widths=row.map(k=>k==='Space'?7:k==='Backspace'||k==='Enter'||k==='Shift'?1.6:1);
   const total=widths.reduce((a,b)=>a+b,0);let x=0;
   row.forEach((label,i)=>{const w=widths[i]/total*420;keys.push({label,x,y:r*30,w:w-3,h:25});x+=w});
  });
  const active=new Map();let caps=false,shift=false;
  const normalize=k=>({' ':'Space',ArrowLeft:'Left',ArrowRight:'Right',Control:'Ctrl',CapsLock:'Caps'}[k]||k.toLowerCase());
  const screenOutline=new Path2D('M319 390 L578 372 582 574 335 602Z');
  const render=()=>{
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(base,0,0);ctx.restore();
   ctx.save();ctx.clip(screenOutline);ctx.fillStyle='#2100b8';ctx.fillRect(310,360,290,260);
   ctx.transform(1,-.075,.055,1,330,400);ctx.fillStyle='#fff';ctx.font='bold 13px monospace';ctx.fillText('VENTUREX OS',6,12);
   ctx.font='10px monospace';ctx.fillStyle='#c5c2ff';ctx.fillText('CLICK SCREEN & TYPE YOUR IDEA',6,29);ctx.fillRect(6,37,224,1);
   const value=input.value||'Your next big idea starts here.';
   const lines=[];let line='';for(const c of value){if(c==='\n'){lines.push(line);line=''}else{line+=c;if(line.length===25){lines.push(line);line=''}}}lines.push(line);
   const caret=input.selectionStart||0;
   const before=input.value.slice(0,caret).split('\n');let caretRow=0;before.forEach((l,i)=>{caretRow+=Math.floor(l.length/25)+(i<before.length-1?1:0)});
   const offset=Math.max(0,caretRow-6);ctx.font='14px monospace';ctx.fillStyle=input.value?'#fff':'#c5c2ff';
   lines.slice(offset,offset+7).forEach((l,i)=>ctx.fillText(l,6,59+i*18));
   if(document.activeElement===input&&Math.floor(Date.now()/550)%2===0){ctx.fillStyle='white';ctx.fillRect(6+(before.at(-1).length%25)*8.43,47+(caretRow-offset)*18,7,14)}
   ctx.restore();
   // The original halftone keyboard stays visible. Only pressed keys get
   // a temporary stippled shadow and blue ink, never a smooth keycap.
   ctx.save();ctx.transform(1,-63/426,142/150,171/150,298,759);
   keys.forEach(k=>{
    if((active.get(normalize(k.label))||0)<=performance.now())return;
    ctx.save();ctx.beginPath();ctx.rect(k.x,k.y-3,k.w,k.h+3);ctx.clip();
    for(let y=k.y-3;y<k.y+k.h;y+=3){
     for(let x=k.x;x<k.x+k.w;x+=3){
      ctx.fillStyle=y<k.y+3?'#050505':'#5134ff';
      ctx.beginPath();ctx.arc(x,y,y<k.y+3?1.5:1.1,0,Math.PI*2);ctx.fill();
     }
    }
    ctx.restore();
   });ctx.restore();
  };
  const pulse=key=>{active.set(normalize(key),performance.now()+170);render()};
  const onKey=e=>{pulse(e.key)};
  const onInput=()=>{render()};
  const insert=text=>{input.setRangeText(text,input.selectionStart,input.selectionEnd,'end');render()};
  const onPointer=e=>{
   const rect=canvas.getBoundingClientRect();const scale=Math.min(rect.width/960,rect.height/900);
   const x=(e.clientX-rect.left-(rect.width-960*scale)/2)/scale;
   const y=(e.clientY-rect.top-(rect.height-900*scale)/2)/scale+170;
   input.focus({preventScroll:true});
   const dx=x-298,dy=y-759,det=171/150+(63/426)*(142/150);
   const u=((171/150)*dx-(142/150)*dy)/det,v=((63/426)*dx+dy)/det;
   const k=keys.find(k=>u>=k.x&&u<=k.x+k.w&&v>=k.y-4&&v<=k.y+k.h);
   if(!k){render();return}pulse(k.label);
   if(k.label==='Backspace'){const a=input.selectionStart,b=input.selectionEnd;input.setRangeText('',a===b?Math.max(0,a-1):a,b,'end')}
   else if(k.label==='Enter')insert('\n');else if(k.label==='Space')insert(' ');
   else if(k.label==='Tab')insert('  ');else if(k.label==='Caps')caps=!caps;else if(k.label==='Shift')shift=!shift;
   else if(k.label==='Left'||k.label==='Right'){const pos=Math.max(0,Math.min(input.value.length,input.selectionStart+(k.label==='Left'?-1:1)));input.setSelectionRange(pos,pos)}
   else if(k.label.length===1){insert(caps||shift?k.label.toUpperCase():k.label);shift=false}
   render();
  };
  canvas.addEventListener('pointerdown',onPointer);input.addEventListener('keydown',onKey);input.addEventListener('input',onInput);
  const timer=window.setInterval(render,80);render();
  return ()=>{clearInterval(timer);canvas.removeEventListener('pointerdown',onPointer);input.removeEventListener('keydown',onKey);input.removeEventListener('input',onInput)};
 },[])
 return <><canvas ref={ref} className="retro-computer" aria-hidden="true"/><textarea ref={inputRef} className="computer-input" aria-label="Type your idea on the VentureX computer. Click the computer screen or use this text field." spellCheck="false" maxLength={2000}/></>
}

export default RetroComputer;


