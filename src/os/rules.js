export const adjacent = (index, size) => {
 const row=Math.floor(index/size), col=index%size, cells=[]
 for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) if((dx||dy)&&row+dy>=0&&row+dy<size&&col+dx>=0&&col+dx<size) cells.push((row+dy)*size+col+dx)
 return cells
}
export function createMines(size, count, first, random=Math.random){
 const safe=new Set([first,...adjacent(first,size)])
 const pool=Array.from({length:size*size},(_,i)=>i).filter(i=>!safe.has(i))
 if(count>pool.length) throw new Error('Too many mines')
 const mines=new Set()
 for(let n=0;n<count;n++){const pick=Math.floor(random()*pool.length);mines.add(pool.splice(pick,1)[0])}
 return Array.from({length:size*size},(_,i)=>({mine:mines.has(i),count:adjacent(i,size).filter(n=>mines.has(n)).length,open:false,flag:false}))
}
export function revealMines(board,index,size){
 if(board[index].flag||board[index].open)return board
 const next=board.map(c=>({...c})), queue=[index]
 while(queue.length){const i=queue.pop(),cell=next[i];if(cell.open||cell.flag)continue;cell.open=true;if(!cell.mine&&cell.count===0)queue.push(...adjacent(i,size))}
 return next
}
export function placeFood(body,size,random=Math.random){
 const used=new Set(body.map(p=>p.y*size+p.x)),free=[]
 for(let i=0;i<size*size;i++)if(!used.has(i))free.push(i)
 if(!free.length)return null
 const i=free[Math.floor(random()*free.length)];return{x:i%size,y:Math.floor(i/size)}
}
export function stepSnake(body,dir,food,size){
 const head={x:body[0].x+dir.x,y:body[0].y+dir.y},eating=head.x===food?.x&&head.y===food?.y
 const occupied=eating?body:body.slice(0,-1)
 if(head.x<0||head.y<0||head.x>=size||head.y>=size||occupied.some(p=>p.x===head.x&&p.y===head.y))return{body,dead:true,eating:false}
 return{body:[head,...(eating?body:body.slice(0,-1))],dead:false,eating}
}
export function calculate(a,b,operator){
 if(operator==='÷'&&b===0)throw new Error('Cannot divide by zero')
 const result=operator==='+'?a+b:operator==='−'?a-b:operator==='×'?a*b:a/b
 if(!Number.isFinite(result))throw new Error('Result is too large')
 return Number(result.toPrecision(12)).toString()
}
