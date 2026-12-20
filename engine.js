'use strict';
const Engine=(()=>{
 const R=12;
 function adjacent(a,b,edge){const overlapY=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y),overlapX=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);if(edge==='right')return Math.abs(a.x+a.w-b.x)<=70&&b.x>a.x&&overlapY>2*R;if(edge==='left')return Math.abs(b.x+b.w-a.x)<=70&&b.x<a.x&&overlapY>2*R;if(edge==='bottom')return Math.abs(a.y+a.h-b.y)<=110&&b.y>a.y&&overlapX>2*R;return Math.abs(b.y+b.h-a.y)<=110&&b.y<a.y&&overlapX>2*R}
 function transfer(ball,a,b,edge){let x=a.x+ball.x-b.x,y=a.y+ball.y-b.y;if(edge==='right'||edge==='left'){if(y<R||y>b.h-R)return null;x=edge==='right'?R:b.w-R}else{if(x<R||x>b.w-R)return null;y=edge==='bottom'?R:b.h-R}return {x,y,vx:ball.vx,vy:ball.vy}}
 function step(ball,dt,w,h){const b={...ball,x:ball.x+ball.vx*dt,y:ball.y+ball.vy*dt};let edge=null;if(b.x<R&&b.vx<0)edge='left';else if(b.x>w-R&&b.vx>0)edge='right';else if(b.y<R&&b.vy<0)edge='top';else if(b.y>h-R&&b.vy>0)edge='bottom';return {ball:b,edge}}
 function bounce(b,e,w,h){if(e==='left'||e==='right'){b.x=Math.max(R,Math.min(w-R,b.x));b.vx*=-1}else{b.y=Math.max(R,Math.min(h-R,b.y));b.vy*=-1}return b}
 return {R,adjacent,transfer,step,bounce};
})();if(typeof module!=='undefined')module.exports=Engine;
