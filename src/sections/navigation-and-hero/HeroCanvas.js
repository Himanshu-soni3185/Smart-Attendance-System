"use client";
import {useEffect,useRef} from 'react';

// An independently authored shader: animated light travels along both sides of a square.
const fragment = `precision highp float;
uniform vec2 resolution,origin; uniform float spacing,time;
uniform vec4 copyBox,routes[8]; uniform float phase[8],enabled[8],fresh[8]; uniform vec3 colors[8];
uniform vec3 hoverPoint; uniform vec3 clickPoint;
float ease(float x){return smoothstep(0.,1.,x);}
float beam(vec2 p,vec2 a,vec2 b,float head){
 vec2 v=b-a; float len=length(v); vec2 dir=v/len; float along=dot(p-a,dir); float across=abs(dot(p-a,vec2(-dir.y,dir.x)));
 float t=clamp(along,0.,len); float tail=exp(-max(head-t,0.)/(spacing*.9))*step(t,head);
 float tip=exp(-pow((t-head)/(spacing*.12),2.));
 float edge=step(-1.,along)*step(along,len+1.);
 float beyond=exp(-max(max(-along,along-len),0.)/(spacing*1.2))*.25*clamp(head/len,0.,1.);
 return (exp(-across/1.1)+.3*exp(-across/5.))*(tail*.75+tip)*edge+exp(-across)*beyond;
}
float corner(vec2 p,vec2 at,vec2 dir,float amount){
 vec2 q=(p-at)*dir; if(min(q.x,q.y)<-1.5 || max(q.x,q.y)>spacing)return 0.;q=max(q,0.);
 float near=min(q.x,q.y),far=max(q.x,q.y);
 return amount*(1.5*exp(-near/1.3-far/(spacing*.9))+exp(-near/(spacing*.11)-far/(spacing*.6))+.35*exp(-length(q)/(spacing*.12)));
}
void main(){
 vec2 p=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y);
 vec2 g=abs(mod(p-origin+spacing*.5,spacing)-spacing*.5);
 vec3 bg=vec3(6.,0.,14.)/255.; vec3 base=vec3(.07,.065,.09)*exp(-min(g.x,g.y)/.7);vec3 light=vec3(0.);
 for(int i=0;i<8;i++){
  if(enabled[i]<.5)continue;
  vec2 a=routes[i].xy,b=a+routes[i].zw*spacing,dir=routes[i].zw;float t=phase[i];float h=smoothstep(.12,.9,t)*2.*spacing;
  float line=beam(p,a,vec2(b.x,a.y),h)+beam(p,vec2(b.x,a.y),b,h-spacing)+beam(p,a,vec2(a.x,b.y),h)+beam(p,vec2(a.x,b.y),b,h-spacing);
  float glow=corner(p,a,-dir,(1.-smoothstep(0.,.7,t))*(1.-fresh[i]))+corner(p,a,dir,(.5+.5*ease(t/.14))*(1.-smoothstep(.22,.55,t)))+corner(p,b,-dir,smoothstep(.62,1.,t));
  float white=exp(-pow(t/.09,2.))*exp(-distance(p,a)/8.)+exp(-pow((t-1.)/.09,2.))*exp(-distance(p,b)/8.);
  light+=(colors[i]*(glow+line*(1.-smoothstep(.92,1.25,t)))+vec3(white))*.72;
 }
 vec2 d=abs(p-hoverPoint.xy);float cross=(exp(-min(d.x,d.y)/1.2-max(d.x,d.y)/(spacing*.2))*.9+.22*exp(-length(d)/(spacing*.07)))*hoverPoint.z;
 light+=mix(vec3(.28,.71,.89),vec3(1.),exp(-length(d)/6.)*.7)*cross;
 light+=vec3(.9,.92,1.)*exp(-(time-clickPoint.z)/.18)*(.6*exp(-distance(p,clickPoint.xy)/5.)+.12*exp(-distance(p,clickPoint.xy)/30.));
 float dist=length(max(max(copyBox.xy-p,p-copyBox.zw),0.));
 vec3 col=bg+base+light*smoothstep(4.,28.,dist)*(1.-smoothstep(resolution.y*.8,resolution.y*.97,p.y));
 col=mix(col,bg,.85*exp(-dist/120.));gl_FragColor=vec4(col,1.);
}`;
const palette=[[.278,.714,.89],[1,.294,.741],[.996,.588,.333],[.996,.698,.333]];
export default function HeroCanvas(){const ref=useRef();useEffect(()=>{
 const canvas=ref.current, gl=canvas.getContext('webgl',{alpha:false,antialias:false}); if(!gl)return;
 function compile(type,src){const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(shader));return shader;}
 const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,'attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}'));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const attr=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 const uniforms={};const u=n=>uniforms[n]??(uniforms[n]=gl.getUniformLocation(program,n));
 let w,h,s,ox,oy,box,raf,now=0,pointer=null,hover=[-1000,-1000,0],lastKey='',entered=0,launched='',count=0,click=[-10000,-10000,-1000];let routes=[];
 function clearOfCopy(x,y){return x+s<box[0]-32||x>box[2]+32||y+s<box[1]-32||y>box[3]+32;}
 let serial=0;
 function randomRoute(i){const candidates=[];const valid=(x,y)=>x>0&&x<w&&y>100&&y<h-24;for(let gx=-2;gx<Math.ceil(w/s)+2;gx++)for(let gy=-2;gy<Math.ceil(h/s)+2;gy++){let x=ox+gx*s,y=oy+gy*s;if(!clearOfCopy(x,y))continue;for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){let ax=x+(dx<0?s:0),ay=y+(dy<0?s:0);if(!valid(ax,ay)&&valid(ax+dx*s,ay+dy*s))candidates.push([ax,ay,dx,dy]);}}const p=candidates[(i*19+serial++*7)%candidates.length]||[ox,oy,1,1];return {x:p[0],y:p[1],dx:p[2],dy:p[3],start:now-[0,.27,.27,.6][i%4]*4.8,color:i%4,extra:false,fresh:1};}
 function resize(){w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w;canvas.height=h;s=Math.max(110,Math.min(170,Math.max(w/9.5,h/7)));ox=w/2-s/2;oy=h/2-.62*s;const r=document.querySelector('.hero-copy').getBoundingClientRect();box=[r.left,r.top,r.right,r.bottom];routes=palette.map((_,i)=>randomRoute(i));gl.viewport(0,0,w,h);}
 function launch(x,y){let bx=ox+Math.floor((x-ox)/s)*s,by=oy+Math.floor((y-oy)/s)*s;if(!clearOfCopy(bx,by))return;let sx=ox+Math.round((x-ox)/s)*s,sy=oy+Math.round((y-oy)/s)*s;const extra={x:sx,y:sy,dx:sx===bx?1:-1,dy:sy===by?1:-1,start:now,color:count++%4,extra:true,steps:0,fresh:1};routes.push(extra);if(routes.length>8)routes.splice(4,1);click=[sx,sy,now];}
 function move(e){const inside=e.clientX>box[0]-32&&e.clientX<box[2]+32&&e.clientY>box[1]-32&&e.clientY<box[3]+32;pointer=inside?null:[e.clientX,e.clientY];}
 function leave(){pointer=null;}
 function tap(e){if(!e.target.closest('a,button,input'))launch(e.clientX,e.clientY);}
 const start=performance.now();function draw(t){now=(t-start)/1000;if(pointer){let x=ox+Math.round((pointer[0]-ox)/s)*s,y=oy+Math.round((pointer[1]-oy)/s)*s,key=x+','+y;if(key!==lastKey){entered=now;lastKey=key;}hover[0]=x;hover[1]=y;hover[2]+=(1-hover[2])*.08;if(now-entered>.55&&launched!==key){launch(...pointer);launched=key;}}else hover[2]*=.92;
 const coords=[],phases=[],on=[],colors=[],fresh=[];routes=routes.filter(r=>!r.extra||now-r.start<14.4);
 routes.forEach((r,i)=>{if(now-r.start>=4.8){let nx=r.x+r.dx*s,ny=r.y+r.dy*s;let bx=Math.min(nx,nx+r.dx*s),by=Math.min(ny,ny+r.dy*s);if(clearOfCopy(bx,by)&&nx>0&&nx<w&&ny>100&&ny<h-24){r.x=nx;r.y=ny;r.start+=4.8;r.fresh=0;}else if(!r.extra){Object.assign(r,randomRoute(i),{start:now});}else r.start=-100;}
 fresh.push(r.fresh);coords.push(r.x,r.y,r.dx,r.dy);phases.push(Math.max(0,(now-r.start)/4.8));on.push(1);colors.push(...palette[r.color]);});while(on.length<8){fresh.push(1);coords.push(0,0,1,1);phases.push(0);on.push(0);colors.push(0,0,0);}
 gl.uniform2f(u('resolution'),w,h);gl.uniform2f(u('origin'),ox,oy);gl.uniform1f(u('spacing'),s);gl.uniform1f(u('time'),now);gl.uniform4fv(u('copyBox'),box);gl.uniform4fv(u('routes'),coords);gl.uniform1fv(u('phase'),phases);gl.uniform1fv(u('fresh'),fresh);gl.uniform1fv(u('enabled'),on);gl.uniform3fv(u('colors'),colors);gl.uniform3fv(u('hoverPoint'),hover);gl.uniform3fv(u('clickPoint'),click);gl.drawArrays(gl.TRIANGLES,0,3);raf=requestAnimationFrame(draw);}
 resize();document.fonts.ready.then(resize);window.addEventListener('resize',resize);window.addEventListener('pointermove',move);document.documentElement.addEventListener('pointerleave',leave);window.addEventListener('click',tap);raf=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);document.documentElement.removeEventListener('pointerleave',leave);window.removeEventListener('click',tap);};
 },[]);return <canvas ref={ref} aria-hidden="true" className="hero-canvas"/>;}
