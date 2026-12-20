'use strict';
const $=id=>document.getElementById(id),canvas=$('arena'),ctx=canvas.getContext('2d'),id=crypto.randomUUID(),channel=new BroadcastChannel('portaltab.v3'),peers=new Map();
let ball=null,drag=null,running=true,frame=0,last=performance.now(),handoffs=0,sent=0,pending=null,gen=null,clock=0,sequence=0;
function bounds(){const side=Math.max(0,(outerWidth-innerWidth)/2);return {id,x:window.screenX+side,y:window.screenY+Math.max(0,outerHeight-innerHeight-side),w:innerWidth,h:innerHeight}}
let own=bounds();function send(type,extra={}){channel.postMessage({type,id,gen,...extra})}
function adopt(g){if(!Engine.generation(g))return false;clock=Math.max(clock,g.n);if(Engine.compare(g,gen)<0)return false;if(Engine.compare(g,gen)>0){gen=g;ball=null;pending=null;sequence=0}return true}
function status(s){$('status').textContent=s}
function heartbeatMessage(){send('heartbeat',{bounds:own,hasBall:!!ball})}
function announce(){own=bounds();heartbeatMessage();for(const [pid,p] of peers)if(performance.now()-p.seen>1500)peers.delete(pid);if(pending){if(performance.now()-pending.started>2500){pending=null;status('Handoff not acknowledged. Reset ball to start a fresh session.')}else send('handoff',pending.payload)}}
channel.onmessage=({data:m})=>{
 if(!m||m.id===id||typeof m.id!=='string')return;
 if(m.type==='heartbeat'&&Engine.validBounds(m.bounds)&&m.bounds.id===m.id){const first=!peers.has(m.id);peers.set(m.id,{...m.bounds,seen:performance.now(),hasBall:!!m.hasBall});if(m.gen)adopt(m.gen);if(first)heartbeatMessage();return}
 if(m.type==='bye'){peers.delete(m.id);return}
 if(m.type==='reset'&&!Engine.generation(m.gen))return;
 if(m.type!=='reset'&&m.type!=='ack'&&m.type!=='handoff')return;
 if(m.type==='handoff'&&(m.to!==id||typeof m.token!=='string'||!Number.isSafeInteger(m.seq)||m.seq<1||!Engine.validBall(m.ball)))return;
 if(m.type==='ack'&&(!pending||m.to!==id||m.id!==pending.payload.to||m.token!==pending.payload.token))return;
 if(!adopt(m.gen))return;
 if(m.type==='reset'){if(!ball)status('Another window owns the new ball');return}
 if(m.type==='ack'&&pending&&m.to===id&&m.id===pending.payload.to&&m.token===pending.payload.token){pending=null;sent++;status('Transfer acknowledged');return}
 if(m.type==='handoff'&&m.to===id&&typeof m.token==='string'&&Engine.validBall(m.ball)){
  if(m.seq>sequence){if(pending){pending=null;sent++}sequence=m.seq;ball=Engine.fit(m.ball,innerWidth,innerHeight);handoffs++;status('Received transfer '+handoffs)}
  send('ack',{to:m.id,token:m.token});
 }
};
function newBall(b){gen={n:++clock,id};pending=null;sequence=0;ball=b;send('reset');heartbeatMessage()}
function spawn(){newBall({x:innerWidth/2,y:innerHeight/2,vx:260,vy:95});status('Ball spawned')}
$('spawn').onclick=spawn;$('open').onclick=()=>{const left=screen.availLeft??0,top=screen.availTop??0,sw=screen.availWidth,sh=screen.availHeight,width=Math.max(300,Math.floor(sw/2)-16),height=Math.max(300,sh-100);const hasRight=screenX+outerWidth+width<=left+sw;const x=hasRight?Math.round(screenX+outerWidth):left+Math.floor(sw/2);const p=window.open(location.href,'_blank','popup,width='+width+',height='+height+',left='+x+',top='+top);if(!p){status('Popup blocked. Open the same URL in another window.');return}status('Peer opened. Snap this window to the left half, and the peer to the right half.')};$('identity').textContent=id.slice(0,8);$('compact').onclick=()=>{const hidden=$('hud').classList.toggle('compact');$('compact').setAttribute('aria-expanded',String(!hidden));$('compact').textContent=hidden?'Show setup details':'Hide setup details'};
function resize(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);if(ball)ball=Engine.fit(ball,innerWidth,innerHeight);announce()}window.addEventListener('resize',resize);
canvas.addEventListener('pointerdown',e=>{if(drag||e.button!==0)return;drag={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){drag.px=e.clientX;drag.py=e.clientY}});
canvas.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;newBall(Engine.fit({x:drag.x,y:drag.y,vx:Math.max(-1200,Math.min(1200,dx===0&&dy===0?180:dx*5)),vy:Math.max(-1200,Math.min(1200,dy*5))},innerWidth,innerHeight));drag=null;status('Ball launched')});for(const t of ['pointercancel','lostpointercapture'])canvas.addEventListener(t,e=>{if(drag?.id===e.pointerId){drag=null;status('Launch cancelled')}});
const edges=Engine.EDGES;
function loop(now){
 if(!running)return;const dt=Math.max(0,Math.min(.033,(now-last)/1000));last=now;const w=innerWidth,h=innerHeight;own=bounds();
 const links=Object.fromEntries(edges.map(e=>[e,[...peers.values()].filter(p=>Engine.adjacent(own,p,e))]));
 if(ball){const step=Engine.step(ball,dt,w,h);ball=step.ball;if(step.edge){const target=Engine.chooseTarget(ball,own,links[step.edge],step.edge);if(target){const payload={to:target.p.id,token:crypto.randomUUID(),seq:++sequence,ball:target.b};ball=null;pending={payload,started:performance.now()};send('handoff',payload);status('Transfer pending acknowledgement')}else ball=Engine.fit(Engine.bounce(ball,step.edge,w,h),w,h)}}
 ctx.clearRect(0,0,w,h);ctx.strokeStyle='#213550';ctx.lineWidth=1;ctx.beginPath();for(let x=0;x<w;x+=40){ctx.moveTo(x,0);ctx.lineTo(x,h)}for(let y=0;y<h;y+=40){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke();
 for(const e of edges)for(const p of links[e]){const [from,to]=Engine.segment(own,p,e);ctx.fillStyle='#58a6ff';ctx.shadowColor='#58a6ff';ctx.shadowBlur=18;if(e==='left')ctx.fillRect(0,from,5,to-from);if(e==='right')ctx.fillRect(w-5,from,5,to-from);if(e==='top')ctx.fillRect(from,0,to-from,5);if(e==='bottom')ctx.fillRect(from,h-5,to-from,5);ctx.shadowBlur=0}
 if(ball){ctx.fillStyle='#83bcff';ctx.beginPath();ctx.arc(ball.x,ball.y,12,0,Math.PI*2);ctx.fill()}
 if(drag){ctx.strokeStyle='#f8c477';ctx.beginPath();ctx.moveTo(drag.x,drag.y);ctx.lineTo(drag.px,drag.py);ctx.stroke()}
 const info=peers.size+' peer(s) · '+(edges.filter(e=>links[e].length).join(', ')||'No adjacent edges')+(ball?' · ball here':pending?' · transfer pending':'');if($('connection').textContent!==info)$('connection').textContent=info;const geometry='Window '+Math.round(own.x)+', '+Math.round(own.y)+' · '+own.w+' × '+own.h+' px';if($('geometry').textContent!==geometry)$('geometry').textContent=geometry;
 const telemetry='Sent '+sent+' · Received '+handoffs+' · '+(ball?Math.round(Math.hypot(ball.vx,ball.vy))+' px/s':'No local ball');if($('telemetry').textContent!==telemetry)$('telemetry').textContent=telemetry;
 frame=requestAnimationFrame(loop)
}
const heartbeat=setInterval(announce,250);resize();setTimeout(()=>{if(!peers.size&&!ball&&!gen)spawn()},650);frame=requestAnimationFrame(loop);window.addEventListener('beforeunload',()=>{running=false;clearInterval(heartbeat);cancelAnimationFrame(frame);send('bye');channel.close()});
