"use client";
import React, {useState, useRef, useEffect} from 'react';

const videos = [
 {name:'Ramp', title:'How Ramp moved critical attendance & security workflows to FaceGuard', video:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/ramp-preview.mp4', poster:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/ramp-poster.webp', logo:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/ramp.svg', href:'/login/customers/ramp'},
 {name:'WHOOP', title:'How WHOOP cut production incidents by 75%', video:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/whoop-preview.mp4', poster:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/whoop-poster.webp', logo:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/whoop.png', href:'/login/customers/whoop'},
];
const stories = [
 {name:'Barstool Sports',logo:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/barstool.png',title:'How Barstool Sports Scaled Media Data Operations with FaceGuard', tall:true,href:'/login/blog/how-barstool-sports-scaled-media-data-operations-with-faceguard'},
 {name:'Cash App',logo:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/cashapp.png',title:'Cash App Gains Flexibility in Machine Learning Workflows with FaceGuard',href:'/login/blog/cash-app-gains-flexibility-in-machine-learning-workflows-with-faceguard'},
 {name:'SpareBank 1',logo:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/sparebank.svg',title:'SpareBank 1 builds a shared data platform for its banks with FaceGuard',href:'/login/blog/sparebank-1-builds-a-shared-data-platform-for-its-banks-with-faceguard'},
 {name:'Snorkel AI',title:'How Snorkel AI Reliably Executes Thousands of Daily Workflows with FaceGuard Open Source',tall:true,href:'/login/blog/how-snorkel-ai-executes-thousands-of-daily-workflows-with-faceguard-open-source'},
 {name:'Kepler',logo:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/kepler.png',title:'How Kepler Cut Pipeline Delivery from Weeks to Days with FaceGuard',href:'/login/blog/how-kepler-cut-pipeline-delivery-from-weeks-to-days-with-faceguard'},
 {name:'Seven.One Entertainment',logo:'https://assets.21st.dev/42nd/studio/275899136984ec70c03046ed0c1416a6b4c0bca9d143dd69d9cd3e9029e0a7be/assets/seven-one.png',title:'How Seven.One Entertainment automates recognition pipelines with FaceGuard',href:'/login/blog/how-seven-one-entertainment-automates-data-pipelines-with-faceguard'},
];
function Arrow(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>}
function VideoCard({item,index,active,setActive}){
 const ref=useRef(null);
 useEffect(()=>{const v=ref.current; const observer=new IntersectionObserver(([e])=>{if(e.isIntersecting)v.play().catch(()=>{});else v.pause();},{threshold:0.15});observer.observe(v);return ()=>observer.disconnect()},[]);
 return <div className={'video-wrap video-wrap-'+index} style={{transform:`scale(${active===null?1:active===index?1.16:.84})`,zIndex:active===index?10:1}} onMouseEnter={()=>setActive(index)} onMouseLeave={()=>setActive(null)}>
 <a className="video-card" href={item.href}>
 <video ref={ref} src={item.video} poster={item.poster} muted loop playsInline preload="none" aria-hidden="true"/>
 <div className="shade"/>
 <div className="video-caption"><div className="video-label"><img src={item.logo} alt={item.name}/><p>{item.title}</p></div><span className="watch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>Watch</span></div>
 </a></div>
}
export default function App(){const [active,setActive]=useState(null);return <main><section aria-label="Customer stories" className="customer-stories"><div className="container"><header className="intro"><h2>Trusted by thousands of organizations</h2><p>From startups to enterprises, teams trust FaceGuard with the workflows their businesses depend on.</p></header><div className="videos">{videos.map((item,index)=><VideoCard key={item.name} {...{item,index,active,setActive}}/>)}</div><div className="stories">{stories.map(item=><div className={item.tall?'story-slot tall':'story-slot'} key={item.name}><a className={'story-card '+(item.tall?'gradient':'grain')} href={item.href}><div className="story-logo">{item.logo?<img src={item.logo} alt={item.name}/>:<span>{item.name}</span>}</div><div className="story-bottom"><span className="story-title">{item.title}</span><span className="arrow-circle"><Arrow/></span></div></a></div>)}</div><div className="all-stories"><a href="/login/customers">See all customer stories<Arrow/></a></div></div></section></main>}
