"use client";

import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {videoPosition,videoTime} from './projectMedia.ts';
import styles from './PortfolioV2.module.css';
import type {ProjectMedia} from './portfolioProjects';

export default function ProjectVideoPlayer({item,title}:{item:ProjectMedia;title:string}){
  const player=useRef<HTMLDivElement>(null!),video=useRef<HTMLVideoElement>(null!);
  const [playing,setPlaying]=useState(false),[time,setTime]=useState(0),[duration,setDuration]=useState(0),[fullscreen,setFullscreen]=useState(false),[error,setError]=useState('');
  const [controlsVisible,setControlsVisible]=useState(true);
  const hideTimer=useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pointerHeld=useRef(false);
  const fallbackAttempted=useRef(false);
  const manuallyPaused=useRef(false);
  const visibleForMobilePlayback=useRef(false);
  const [mobilePlayback,setMobilePlayback]=useState(false);
  const showControls=()=>{
    clearTimeout(hideTimer.current);
    setControlsVisible(true);
    if(!pointerHeld.current)hideTimer.current=setTimeout(()=>setControlsVisible(false),1500);
  };
  const hideControls=()=>{
    clearTimeout(hideTimer.current);
    pointerHeld.current=false;
    setControlsVisible(false);
  };
  useEffect(()=>()=>clearTimeout(hideTimer.current),[]);
  useEffect(()=>{
    const element=video.current;
    let progressFrame=0;
    const syncProgress=()=>{
      setTime(element.currentTime);
      setDuration(Number.isFinite(element.duration) ? element.duration : 0);
      setPlaying(!element.paused && !element.ended);
      if(element.videoWidth && element.videoHeight){
        player.current.style.setProperty('--native-video-width', `${element.videoWidth / window.devicePixelRatio}px`);
        player.current.style.setProperty('--native-video-height', `${element.videoHeight / window.devicePixelRatio}px`);
      }
    };
    const tick=()=>{
      syncProgress();
      if(!element.paused && !element.ended) progressFrame=requestAnimationFrame(tick);
    };
    const startProgress=()=>{
      cancelAnimationFrame(progressFrame);
      tick();
    };
    const progressEvents=['loadedmetadata','durationchange','timeupdate','seeked','pause','ended'];
    progressEvents.forEach(name=>element.addEventListener(name,syncProgress));
    element.addEventListener('playing',startProgress);
    syncProgress();
    if(!element.paused) startProgress();
    const update=()=>setFullscreen(document.fullscreenElement===player.current||!!element.webkitDisplayingFullscreen);
    document.addEventListener('fullscreenchange',update);
    element.addEventListener('webkitbeginfullscreen',update);
    element.addEventListener('webkitendfullscreen',update);
    return()=>{
      cancelAnimationFrame(progressFrame);
      progressEvents.forEach(name=>element.removeEventListener(name,syncProgress));
      element.removeEventListener('playing',startProgress);
      document.removeEventListener('fullscreenchange',update);element.removeEventListener('webkitbeginfullscreen',update);element.removeEventListener('webkitendfullscreen',update);element.pause();};
  },[item.autoPlay]);
  useEffect(()=>{
    const element=video.current;
    const mobile=window.matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 500px)');
    let observer:IntersectionObserver | undefined;
    const start=()=>{
      if(manuallyPaused.current)return;
      void element.play().then(()=>{
        if(manuallyPaused.current || (mobile.matches && !visibleForMobilePlayback.current))element.pause();
      }).catch(()=>{});
    };
    const configure=()=>{
      observer?.disconnect();
      setMobilePlayback(mobile.matches);
      manuallyPaused.current=false;
      visibleForMobilePlayback.current=false;
      if(mobile.matches){
        element.muted=true;
        element.pause();
        observer=new IntersectionObserver(([entry])=>{
          const visible=entry.isIntersecting && entry.intersectionRatio>=0.75;
          visibleForMobilePlayback.current=visible;
          if(visible)start();
          else{
            element.pause();
            manuallyPaused.current=false;
          }
        },{threshold:[0,0.75]});
        observer.observe(element);
      }else if(item.autoPlay){
        element.muted=true;
        start();
      }else element.pause();
    };
    configure();
    mobile.addEventListener('change',configure);
    return()=>{observer?.disconnect();mobile.removeEventListener('change',configure);};
  },[item.autoPlay]);
  const togglePlay=async()=>{
    const element=video.current;
    if(!element.paused){manuallyPaused.current=true;element.pause();return;}
    manuallyPaused.current=false;
    setError('');
    try{await element.play();}catch{setError('Could not play this video. Please try again.');}
  };
  const toggleFullscreen=async()=>{
    try{
      if(document.fullscreenElement===player.current)await document.exitFullscreen();
      else if(player.current.requestFullscreen)await player.current.requestFullscreen();
      else if(video.current.webkitEnterFullscreen)video.current.webkitEnterFullscreen();
      else setError('Fullscreen is not available in this browser.');
    }catch{setError('Could not open fullscreen. Please try again.');}
  };
  return <div ref={player} className={styles.projectVideoPlayer} data-controls-free={item.controls === false ? true : undefined} data-controls-visible={!playing||controlsVisible}
    onPointerMove={showControls} onPointerLeave={hideControls}
    onPointerDown={()=>{pointerHeld.current=true;showControls();}}
    onPointerUp={()=>{pointerHeld.current=false;showControls();}}
    onPointerCancel={hideControls}>
    <video ref={video} poster={item.poster} playsInline preload="metadata" muted={item.autoPlay || mobilePlayback} loop={item.autoPlay}
      role={item.controls === false ? "button" : undefined} tabIndex={item.controls === false ? 0 : undefined}
      aria-label={item.controls === false ? `${playing ? 'Pause' : 'Play'} ${title} video` : `${title}: ${item.label}`} aria-pressed={item.controls === false ? playing : undefined}
      onClick={togglePlay}
      onKeyDown={event=>{if(item.controls === false && (event.key === ' ' || event.key === 'Enter')){event.preventDefault();void togglePlay();}}}
      onPlay={()=>{setPlaying(true);showControls();}} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}
      onTimeUpdate={event=>setTime(event.currentTarget.currentTime)}
      onDurationChange={event=>{const value=event.currentTarget.duration;setDuration(Number.isFinite(value)&&value>0?value:0);}}
      onLoadedMetadata={()=>setError('')}
      onError={event=>{
        const element=event.currentTarget;
        if(item.fallbackSrc && !fallbackAttempted.current && element.currentSrc !== new URL(item.fallbackSrc, window.location.href).href){
          fallbackAttempted.current=true;
          element.src=item.fallbackSrc;
          element.load();
          return;
        }
        setError('This video could not load. Please try again.');
      }}>
      <source src={item.src} type={item.mimeType}/>
      {item.fallbackSrc && <source src={item.fallbackSrc} type="video/mp4"/>}
    </video>

    {item.controls !== false && <div className={styles.projectVideoControls} role="group" aria-label={`${title} video controls`}>
      <button type="button" onClick={togglePlay} aria-label={`${playing?'Pause':'Play'} ${title}: ${item.label}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{playing?<path d="M7 5h4v14H7Zm7 0h4v14h-4Z" fill="currentColor"/>:<path d="m8 4 12 8-12 8Z" fill="currentColor"/>}</svg>
      </button>
      <input type="range" min="0" max={duration||1} step=".01" value={videoPosition(time,duration)} disabled={!duration} style={{"--video-progress":`${duration>0?videoPosition(time,duration)/duration*100:0}%`} as CSSProperties} aria-label={`Seek ${title}: ${item.label}`} aria-valuetext={`${videoTime(time)} of ${videoTime(duration)}`} onChange={event=>{const next=videoPosition(Number(event.target.value),duration);video.current.currentTime=next;setTime(next);}}/>
      <button type="button" onClick={toggleFullscreen} aria-label={`${fullscreen?'Exit':'Enter'} fullscreen ${title}: ${item.label}`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{fullscreen?<path d="m4 4 6 6m-6 0h6V4m10 16-6-6m6 0h-6v6"/>:<path d="m14 10 6-6m-6 0h6v6M10 14l-6 6m0-6v6h6"/>}</svg>
      </button>
    </div>}
    {error&&<p className={styles.projectVideoError} role="status">{error}</p>}
  </div>;
}
