"use client";
import {useEffect, useRef, useState} from 'react';

const verbs = ['detect', 'verify', 'enroll', 'track', 'audit', 'sync', 'report', 'alert'];
const portraits = [
  {src:'https://assets.21st.dev/42nd/studio/2b6ae33841effd7992bc7f06000e352932143647ae10492db41cbccd01f64335/assets/trent.webp', name:'Trent'},
  {src:'https://assets.21st.dev/42nd/studio/2b6ae33841effd7992bc7f06000e352932143647ae10492db41cbccd01f64335/assets/darren.webp', name:'Darren'},
  {src:'https://assets.21st.dev/42nd/studio/2b6ae33841effd7992bc7f06000e352932143647ae10492db41cbccd01f64335/assets/zoe.webp', name:'Zoe'},
  {src:'https://assets.21st.dev/42nd/studio/2b6ae33841effd7992bc7f06000e352932143647ae10492db41cbccd01f64335/assets/sam-garcia.webp', name:'Sam Garcia'},
  {src:'https://assets.21st.dev/42nd/studio/2b6ae33841effd7992bc7f06000e352932143647ae10492db41cbccd01f64335/assets/fokke-dekker.webp', name:'Fokke Dekker'},
  {src:'https://assets.21st.dev/42nd/studio/2b6ae33841effd7992bc7f06000e352932143647ae10492db41cbccd01f64335/assets/tanner-lafrance.webp', name:'Tanner LaFrance'},
  {src:'https://assets.21st.dev/42nd/studio/2b6ae33841effd7992bc7f06000e352932143647ae10492db41cbccd01f64335/assets/colin-beangan.webp', name:'Colin Beangan'},
  {src:'https://assets.21st.dev/42nd/studio/2b6ae33841effd7992bc7f06000e352932143647ae10492db41cbccd01f64335/assets/austin-cinalli.webp', name:'Austin Cinalli'},
];
function Portraits(){
  const [visible,setVisible] = useState([0,1,2]);
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let step=0;
    const timer=setInterval(()=>setVisible(current=>{
      const slot=step++%3;
      let next=(current[slot]+3)%portraits.length;
      while(current.includes(next)) next=(next+1)%portraits.length;
      return current.map((value,i)=>i===slot?next:value);
    }),2800);
    return ()=>clearInterval(timer);
  },[]);
  return <span className="portraits">{visible.map((value,slot)=><span className="portrait" role="img" aria-label={portraits[value].name} key={slot}>{portraits.map((person,index)=><img key={person.name} src={person.src} alt="" aria-hidden="true" className={value===index?'visible':''}/>)}</span>)}</span>;
}
function VerbList({hidden=false}){
  return <div className="verb-list" aria-hidden={hidden || undefined}>{verbs.map(verb=><span className="verb-item" key={verb}><span className="verb">{verb}</span><span className="dot" aria-hidden="true">·</span></span>)}</div>;
}
function Ticker(){
  const [paused,setPaused]=useState(false);
  const [inView,setInView]=useState(true);
  const root=useRef(null);
  const skew=useRef(null);
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting));
    observer.observe(root.current);
    let previous=window.scrollY, last=performance.now(),frame;
    const update=()=>{
      const now=performance.now(),y=scrollY,velocity=(y-previous)/Math.max(1,now-last)*1000;
      if(skew.current)skew.current.style.transform=`skewX(${Math.max(-5,Math.min(5,-velocity/320))}deg)`;
      previous=y;last=now;frame=requestAnimationFrame(update);
    };
    frame=requestAnimationFrame(update);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
  },[]);
  return <div className="ticker" ref={root}><div className="ticker-mask"><div ref={skew} className="ticker-skew">{paused||!inView?<div className="ticker-static"><VerbList/></div>:<div className="ticker-track" key="moving"><VerbList/></div>}</div></div><button type="button" aria-label={paused?'Play verb ticker':'Pause verb ticker'} aria-pressed={paused} onClick={()=>setPaused(!paused)}><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paused?<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>:<><rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/></>}</svg></button></div>;
}
export default function App(){
  return <main><section className="closing-cta" aria-labelledby="cta-title"><div className="cta-content"><h2 id="cta-title">Attendance tracking <br/>you actually <span className="gradient">trust</span>.</h2><Ticker/><div className="actions"><a className="start" href="/login">Log in</a><a className="demo" href="/login"><Portraits/><span>Open Dashboard</span></a></div></div></section></main>;
}
