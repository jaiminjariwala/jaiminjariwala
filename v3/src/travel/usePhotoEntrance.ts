"use client";

import {useEffect,useRef} from "react";
import {animate} from "framer-motion";
import type {AnimationPlaybackControls} from 'framer-motion';

// Reveal each tile once as it enters the viewport.
export default function usePhotoEntrance(){
  const ref=useRef<HTMLAnchorElement>(null);
  useEffect(()=>{
    const card=ref.current;
    if(!card||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let progress=0,animation:AnimationPlaybackControls|undefined;
    const render=(value:number)=>{
      progress=Math.max(0,Math.min(1,value));
      const remaining=1-progress;
      card.style.opacity=String(.4+progress*.6);
      card.style.scale=String(1-remaining*.06);
    };
    render(0);
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        // Reveal each print once. Swiping it out of view must not restart
        // blur/scale compositing every time it crosses the scrollport edge.
        observer.unobserve(card);
        animation?.stop();
        animation=animate(progress,1,{
          duration:.2,
          ease:[.16,1,.3,1],
          onUpdate:render,
          onComplete:()=>{card.style.removeProperty('opacity');card.style.removeProperty('scale');},
        });
      }
    },{threshold:.01,rootMargin:'0px'});
    observer.observe(card);
    return()=>{observer.disconnect();animation?.stop();card.style.removeProperty('opacity');card.style.removeProperty('scale');};
  },[]);
  return ref;
}
