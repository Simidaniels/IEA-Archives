// @ts-nocheck
'use client';
import { useEffect, useRef } from 'react';
import ParticleHead from './ParticleHead';

/**
 * MirrorBreak — a shattered mirror that folds on itself, then breaks open.
 * Lay it OVER the omniverse screen (parent needs an explicit height); that screen
 * shows through as the pieces fly away. onDone fires when it is clear: unmount it then.
 */
export default function MirrorBreak({ onDone }) {
  const canvasRef = useRef(null);
  const sourceRef = useRef(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const cv=canvasRef.current, src=sourceRef.current.querySelector('canvas');
    const ctx=cv.getContext('2d');
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
    const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const N=14, RINGS=[0,0.09,0.19,0.33,0.56,1.3];
    const BREAK=4.6, END=7.2;
    let W=1,H=1,DPR=1,ox=0,oy=0,verts=[],pieces=[];
    function resize(){
      DPR=Math.min(window.devicePixelRatio||1,1.5); W=cv.clientWidth||1; H=cv.clientHeight||1;
      cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR);
      ox=W*0.5; oy=H*0.36;
      const R=Math.hypot(W,H), ang=[];
      for(let i=0;i<N;i++) ang.push((i+(Math.random()-0.5)*0.6)/N*Math.PI*2);
      verts=RINGS.map(r=>ang.map(a=>{const rr=r*R*(0.82+Math.random()*0.36), aa=a+(Math.random()-0.5)*0.14; return [ox+Math.cos(aa)*rr,oy+Math.sin(aa)*rr];}));
      pieces=[];
      for(let j=0;j<RINGS.length-1;j++) for(let i=0;i<N;i++){
        const q=[verts[j][i],verts[j+1][i],verts[j+1][(i+1)%N],verts[j][(i+1)%N]];
        pieces.push({i,j,q,cx:(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy:(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4,
          dx:Math.random()-0.5,dy:Math.random()-0.5,spin:(Math.random()-0.5)*5,lag:j*0.06+Math.random()*0.12,out:0.5+Math.random()});
      }
    }
    const ro=new ResizeObserver(resize); ro.observe(cv); resize();

    // one facet of the mirror: its own folded, shifted reflection
    function facet(p,t){
      const fold=still?0:sm(0.6,3.8,t), turn=(p.j%2?1:-1)*fold*(0.18+p.j*0.11)+Math.sin(t*0.8+p.j)*0.05*fold;
      ctx.beginPath(); p.q.forEach((v,k)=>k?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1])); ctx.closePath();
      ctx.save(); ctx.clip();
      ctx.fillStyle='#01030a'; ctx.fill();
      ctx.translate(ox+p.dx*W*(0.035+0.05*fold), oy+p.dy*H*(0.025+0.04*fold));
      ctx.rotate(turn);
      const z=1+p.j*0.07*(1+fold);
      ctx.scale(((p.i+p.j)%2&&p.j>0)?-z:z, z);
      ctx.translate(-ox,-oy);
      ctx.drawImage(src,0,0,W,H);
      ctx.restore();
      // glass: light catching each facet differently, bright bevelled edges
      const glint=Math.pow(Math.max(0,Math.sin(t*1.7+p.i*0.9+p.j*1.6)),8);
      ctx.fillStyle='rgba(150,200,255,'+(0.025+((p.i*7+p.j*3)%5)*0.012+glint*0.16)+')'; ctx.fill();
      ctx.strokeStyle='rgba(120,170,255,0.2)'; ctx.lineWidth=5; ctx.stroke();
      ctx.strokeStyle='rgba(230,242,255,'+(0.55+glint*0.45)+')'; ctx.lineWidth=1.2; ctx.stroke();
    }

    let start=null, raf=0, done=false, frozen=null;
    function frame(ms){
      if(start===null) start=ms;
      const t=(ms-start)/1000;
      ctx.setTransform(DPR,0,0,DPR,0,0); ctx.clearRect(0,0,W,H);
      ctx.globalAlpha=1;
      if(t<BREAK){
        ctx.fillStyle='#01030a'; ctx.fillRect(0,0,W,H);
        const tense=still?0:sm(3.7,BREAK,t);
        ctx.save();
        ctx.translate((Math.random()-0.5)*14*tense,(Math.random()-0.5)*14*tense);
        for(const p of pieces) facet(p,t);
        ctx.restore();
        ctx.fillStyle='rgba(0,0,0,'+(1-sm(0,0.7,t))+')'; ctx.fillRect(0,0,W,H);
      } else {
        // freeze the mirror once, then throw the pieces; whatever is behind shows through
        if(!frozen){frozen=document.createElement('canvas'); frozen.width=cv.width; frozen.height=cv.height; 
          ctx.fillStyle='#01030a'; ctx.fillRect(0,0,W,H); for(const p of pieces) facet(p,BREAK);
          frozen.getContext('2d').drawImage(cv,0,0); ctx.clearRect(0,0,W,H);}
        const e=t-BREAK;
        for(const p of pieces){
          const u=Math.max(0,e-p.lag), fly=still?0:u*u;
          const a=1-(still?sm(0,1,u):sm(1.1,2.2,u));
          if(a<=0) continue;
          const grow=1+fly*0.6*p.out;
          ctx.save(); ctx.globalAlpha=a;
          ctx.translate(ox+(p.cx-ox)*(1+fly*1.3*p.out), oy+(p.cy-oy)*(1+fly*1.3*p.out)+fly*H*0.08);
          ctx.rotate(p.spin*fly*0.35);
          ctx.scale(grow*Math.max(0.12,Math.abs(Math.cos(fly*p.spin*0.5))),grow);
          ctx.translate(-p.cx,-p.cy);
          ctx.beginPath(); p.q.forEach((v,k)=>k?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1])); ctx.closePath();
          ctx.save(); ctx.clip(); ctx.drawImage(frozen,0,0,W,H); ctx.restore();
          ctx.strokeStyle='rgba(230,242,255,0.85)'; ctx.lineWidth=1.2; ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle='rgba(230,242,255,'+(still?0:Math.exp(-e*7)*0.8)+')'; ctx.fillRect(0,0,W,H);
      }
      if(t<END) raf=requestAnimationFrame(frame);
      else { ctx.clearRect(0,0,W,H); if(!done){done=true; if(onDoneRef.current) onDoneRef.current();} }
    }
    raf=requestAnimationFrame(frame);
    return ()=>{cancelAnimationFrame(raf); ro.disconnect();};
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* drawn into the mirror, never shown directly */}
      <div ref={sourceRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, opacity: 0 }}>
        <ParticleHead burst={false} />
      </div>
      <canvas ref={canvasRef} role="img" aria-label="A shattered mirror breaks open" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
    </div>
  );
}
