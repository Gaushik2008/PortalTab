'use strict';
const Engine=(()=>{
 const R=12, EDGES=['left','right','top','bottom'];
 function adjacent(a,b,edge){const overlapY=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y),overlapX=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);if(edge==='right')return Math.abs(a.x+a.w-b.x)<=70&&b.x>a.x&&overlapY>2*R;if(edge==='left')return Math.abs(b.x+b.w-a.x)<=70&&b.x<a.x&&overlapY>2*R;if(edge==='bottom')return Math.abs(a.y+a.h-b.y)<=110&&b.y>a.y&&overlapX>2*R;return edge==='top'&&Math.abs(b.y+b.h-a.y)<=110&&b.y<a.y&&overlapX>2*R}
 function transfer(ball,a,b,edge){let x=a.x+ball.x-b.x,y=a.y+ball.y-b.y;if(edge==='right'||edge==='left'){if(y<R||y>b.h-R)return null;x=edge==='right'?R:b.w-R}else{if(x<R||x>b.w-R)return null;y=edge==='bottom'?R:b.h-R}return {x,y,vx:ball.vx,vy:ball.vy}}
 function chooseTarget(ball,a,peers,edge){const distance=b=>edge==='right'?Math.abs(a.x+a.w-b.x):edge==='left'?Math.abs(b.x+b.w-a.x):edge==='bottom'?Math.abs(a.y+a.h-b.y):Math.abs(b.y+b.h-a.y);return peers.filter(b=>adjacent(a,b,edge)).map(p=>({p,b:transfer(ball,a,p,edge)})).filter(x=>x.b).sort((u,v)=>distance(u.p)-distance(v.p)||String(u.p.id).localeCompare(String(v.p.id)))[0]||null}
 function step(ball,dt,w,h){const b={...ball,x:ball.x+ball.vx*dt,y:ball.y+ball.vy*dt};let edge=null;if(b.x<R&&b.vx<0)edge='left';else if(b.x>w-R&&b.vx>0)edge='right';else if(b.y<R&&b.vy<0)edge='top';else if(b.y>h-R&&b.vy>0)edge='bottom';return {ball:b,edge}}
 function bounce(b,e,w,h){if(e==='left'||e==='right'){b.x=Math.max(R,Math.min(w-R,b.x));b.vx*=-1}else{b.y=Math.max(R,Math.min(h-R,b.y));b.vy*=-1}return b}
 function fit(b,w,h){return {...b,x:Math.max(R,Math.min(Math.max(R,w-R),b.x)),y:Math.max(R,Math.min(Math.max(R,h-R),b.y))}}
 function validBall(b){return !!b&&['x','y','vx','vy'].every(k=>Number.isFinite(b[k]))&&Math.abs(b.vx)<=2000&&Math.abs(b.vy)<=2000}
 function validBounds(b){return !!b&&['x','y','w','h'].every(k=>Number.isFinite(b[k]))&&b.w>2*R&&b.h>2*R&&typeof b.id==='string'}
 function compare(a,b){if(!a)return b?-1:0;if(!b)return 1;return a.n-b.n||(a.id<b.id?-1:a.id>b.id?1:0)}
 function generation(g){return !!g&&Number.isSafeInteger(g.n)&&g.n>=0&&typeof g.id==='string'&&g.id.length<=128}
 function segment(a,b,e){if(!adjacent(a,b,e))return null;const horizontal=e==='left'||e==='right',lo=Math.max(horizontal?a.y:a.x,horizontal?b.y:b.x),hi=Math.min(horizontal?a.y+a.h:a.x+a.w,horizontal?b.y+b.h:b.x+b.w),origin=horizontal?a.y:a.x;return [lo-origin,hi-origin]}
 return {R,EDGES,adjacent,transfer,chooseTarget,step,bounce,fit,validBall,validBounds,compare,generation,segment};
})();if(typeof module!=='undefined')module.exports=Engine;
