// @ts-nocheck
/* eslint-disable */
'use client';
import { useEffect, useRef } from 'react';

/**
 * ParticleHead — canvas-2D point-cloud portrait (bald human head + neck + shoulders, 3/4 view).
 * Fills its parent (parent MUST have an explicit height). No dependencies.
 * expression = 'auto' (cycles) | 'neutral' | 'smile' | 'surprised' | 'sad' | 'thinking' | 'wink'.
 * headX = horizontal position of the head as a fraction of the canvas width (0.5 = centred).
 */
export default function ParticleHead({ className = '', headX = 0.5, expression = 'auto' }) {
  const canvasRef = useRef(null);
  // ref, so changing the expression never rebuilds the point cloud
  const exprRef = useRef(expression);
  exprRef.current = expression;

  useEffect(() => {
    const cv = canvasRef.current;
        if (!cv) return;
        const ctx = cv.getContext('2d');
        if (!ctx) return;
        let W = 1, H = 1, DPR = 1;
        function resize() {
          DPR = Math.min(window.devicePixelRatio || 1, 2);
          W = cv.clientWidth || 1; H = cv.clientHeight || 1;
          cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
          ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        }
        const ro = new ResizeObserver(resize);
        ro.observe(cv);
        resize();

    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
    const g=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
    const norm=(a,b,c)=>{const l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l];};
    function lin(k,y){ if(y<=k[0][0])return k[0][1]; const L=k.length-1; if(y>=k[L][0])return k[L][1];
      for(let i=0;i<L;i++){ if(y<=k[i+1][0]){ const t=(y-k[i][0])/(k[i+1][0]-k[i][0]); return k[i][1]+(k[i+1][1]-k[i][1])*t; } } }
    function prof(k,y){ let s=0; for(let j=-2;j<=2;j++) s+=lin(k,y+j*0.04); return s/5; }

    // ---------- HEAD SHAPE (y: chin -1.08 … crown 1.18, face looks along +z) ----------
    const HWk=[[-1.08,0.05],[-1.0,0.20],[-0.9,0.36],[-0.75,0.50],[-0.55,0.64],[-0.35,0.71],[-0.1,0.78],[0.15,0.82],[0.4,0.83]];
    const DFk=[[-1.08,0.22],[-1.0,0.42],[-0.9,0.58],[-0.75,0.72],[-0.55,0.80],[-0.3,0.85],[0,0.89],[0.4,0.92]];
    const DBk=[[-1.08,0.05],[-1.0,0.20],[-0.9,0.33],[-0.8,0.46],[-0.55,0.78],[-0.25,0.94],[0.1,1.0],[0.4,1.0]];
    const dome=y=>Math.sqrt(Math.max(0,1-((y-0.4)/0.78)**2));
    const HW=y=>y>0.4?0.83*dome(y):prof(HWk,y);
    const DF=y=>y>0.4?0.92*dome(y):prof(DFk,y);
    const DB=y=>y>0.4?1.0*dome(y):prof(DBk,y);
    const EX=y=>y>0.3?2.1:prof([[-1.08,3.0],[-0.5,2.7],[0.3,2.1]],y);

    // Facial relief (depth offsets on the front of the face)
    function H_(x,y){
      let h=0;
      h+=0.12*g(x,y,0,0.0,0.05,0.22);            // nose bridge
      h+=0.22*g(x,y,0,-0.34,0.10,0.07);          // nose tip
      h+=0.04*g(x,y,0,-0.2,0.09,0.12);
      h+=0.03*(g(x,y,-0.3,0.27,0.22,0.04)+g(x,y,0.3,0.27,0.22,0.04));           // brow ridge
      h+=0.05*g(x,y,0,-0.59,0.20,0.035);         // upper lip
      h+=0.07*g(x,y,0,-0.68,0.17,0.045);         // lower lip
      h-=0.06*g(x,y,0,-0.625,0.22,0.010);        // mouth line
      h-=0.03*g(x,y,0,-0.79,0.20,0.03);          // under-lip groove
      h+=0.07*g(x,y,0,-0.93,0.18,0.10);          // chin
      h-=0.015*g(x,y,0,-0.49,0.03,0.05);         // philtrum
      for(const s of [-1,1]){
        h-=0.07*g(x,y,s*0.31,0.10,0.13,0.06);    // eye sockets
        h+=0.05*g(x,y,s*0.52,-0.15,0.15,0.12);   // cheekbones
        h+=0.07*g(x,y,s*0.15,-0.32,0.06,0.06);   // nose wings
        h-=0.07*g(x,y,s*0.078,-0.395,0.035,0.025); // nostrils
        h-=0.02*g(x,y,s*0.23,-0.5,0.04,0.12);    // nasolabial folds
        h-=0.03*g(x,y,s*0.21,-0.63,0.035,0.035); // mouth corners
      }
      return h;
    }
    // Brightness "paint": nose tip / lips glow, nostrils + eye sockets dark
    function T_(x,y){
      let t=1;
      t+=0.6*g(x,y,0,-0.34,0.10,0.055)+0.35*g(x,y,0,-0.58,0.2,0.03)+0.4*g(x,y,0,-0.69,0.16,0.04);
      for(const s of [-1,1]){
        t+=0.4*g(x,y,s*0.15,-0.32,0.06,0.05);
        t*=1-0.85*g(x,y,s*0.078,-0.395,0.04,0.025);
        t*=1-0.5*g(x,y,s*0.31,0.10,0.14,0.06);
      }
      t*=1-0.6*g(x,y,0,-0.625,0.23,0.008);
      return Math.max(0.05,t);
    }
    function frontZ(x,y){
      const hw=HW(y),d=DF(y),n=EX(y);
      const s=Math.pow(clamp(Math.abs(x)/hw,0,0.999),n/2), c2=1-s*s;
      return d*Math.pow(c2,1/n)+H_(x,y)*sm(0.05,0.5,Math.sqrt(c2));
    }

    // ---------- POINT STORE ----------
    const pts=[];
    function add(p){
      const o=norm(p.x+(Math.random()-0.5)*1.2,p.y+0.2+(Math.random()-0.5)*1.2,p.z+(Math.random()-0.5)*1.2);
      const d=1.4+Math.random()*3.4;
      p.bx=o[0]*d;p.by=o[1]*d;p.bz=o[2]*d;p.dl=Math.random();
      if(p.tone===undefined)p.tone=1;
      p.zf=0;p.sk=Math.random();p.st=0;p.sp=0;p.ph=Math.random();
      pts.push(p);
    }

    // Ring-grid surface (gives the mesh-like rows of dots) with normals from the grid
    function buildSurface(ys,S){
      const NA=S.na,G=[];
      for(const y of ys){
        const hw=S.hw(y),d=S.df(y),b=S.db(y),n=S.ex(y),row=[];
        for(let i=0;i<NA;i++){
          const ph=i/NA*Math.PI*2, sp=Math.sin(ph), cp=Math.cos(ph);
          const x=hw*Math.sign(sp)*Math.pow(Math.abs(sp),2/n);
          let z=(cp>=0?d:b)*Math.sign(cp)*Math.pow(Math.abs(cp),2/n)+S.zc;
          if(S.feat&&cp>0) z+=H_(x,y)*sm(0.05,0.5,cp);
          row.push([x,y,z,cp]);
        }
        G.push(row);
      }
      for(let j=0;j<ys.length;j++){
        const y=ys[j], circ=Math.PI*(S.hw(y)+(S.df(y)+S.db(y))/2);
        const stride=Math.max(1,Math.round(NA*S.sp/Math.max(circ,0.05)));
        const j0=Math.max(0,j-1), j1=Math.min(ys.length-1,j+1);
        for(let i=0;i<NA;i++){
          if((i+j*7)%stride!==0) continue;
          const P=G[j][i], A=G[j][(i+1)%NA], B=G[j][(i+NA-1)%NA], U=G[j1][i], D=G[j0][i];
          const tu=[A[0]-B[0],A[1]-B[1],A[2]-B[2]], tv=[U[0]-D[0],U[1]-D[1],U[2]-D[2]];
          let n=[tu[1]*tv[2]-tu[2]*tv[1],tu[2]*tv[0]-tu[0]*tv[2],tu[0]*tv[1]-tu[1]*tv[0]];
          if(Math.hypot(n[0],n[1],n[2])<1e-7) n=[P[0],P[1]-0.3,P[2]-S.zc];
          n=norm(n[0],n[1],n[2]);
          const jit=0.003;
          add({x:P[0]+(Math.random()-.5)*jit,y:P[1]+(Math.random()-.5)*jit,z:P[2]+(Math.random()-.5)*jit,
               nx:n[0],ny:n[1],nz:n[2],grp:S.grp,tone:S.feat&&P[3]>0.3?T_(P[0],P[1]):S.tone});
        }
      }
    }

    // ring heights spaced by equal arc length (uniform mesh, no seams)
    function ringYs(y0,y1,step,rf){ const out=[y0]; const dy=0.002; let pr=rf(y0),acc=0;
      for(let y=y0+dy;y<=y1;y+=dy){ const r=rf(y); acc+=Math.hypot(dy,r-pr); pr=r; if(acc>=step){out.push(y);acc=0;} }
      out.push(y1-0.001); return out; }
    const headYs=ringYs(-1.08,1.178,0.0175,HW);
    buildSurface(headYs,{na:230,sp:0.0255,hw:HW,df:DF,db:DB,ex:EX,zc:0,feat:true,grp:0,tone:1});

    // neck + shoulders (group 1): natural neck, sloping trapezius, broad shoulders
    const BHW=[[-3.0,2.5],[-2.6,2.2],[-2.25,1.7],[-2.05,1.2],[-1.9,0.75],[-1.75,0.52],[-1.3,0.45],[-0.85,0.42]];
    const BRZ=[[-3.0,0.95],[-2.5,0.8],[-2.2,0.65],[-1.9,0.45],[-1.3,0.45],[-0.85,0.42]];
    const bodyYs=ringYs(-3.0,-0.85,0.03,y=>prof(BHW,y));
    buildSurface(bodyYs,{na:300,sp:0.03,hw:y=>prof(BHW,y),df:y=>prof(BRZ,y),db:y=>prof(BRZ,y),ex:()=>2.3,zc:-0.12,feat:false,grp:1,tone:0.8});

    // ---------- DETAIL CURVES (thin, evenly spaced lines) ----------
    function dotF(x,y,dz,tone,gz){
      const e=0.01,hx=(H_(x+e,y)-H_(x-e,y))/(2*e),hy=(H_(x,y+e)-H_(x,y-e))/(2*e);
      const n=norm(x/HW(y)*0.9-hx*0.6,-hy*0.6,1);
      add({x,y,z:frontZ(x,y)+dz,nx:n[0],ny:n[1],nz:n[2],grp:0,tone,gz:gz?1:0});
    }
    const R=Math.random;
    const lerpN=(n,f)=>{for(let k=0;k<n;k++)f(n>1?k/(n-1):0,k);};
    for(const s of [-1,1]){
      const ex=s*0.31, ey=0.10, rx=0.125;
      const up=u=>ey+0.055*Math.pow(Math.max(0,1-u*u),0.7)+0.015*u*s;
      const lo=u=>ey-0.032*Math.pow(Math.max(0,1-u*u),0.8)+0.015*u*s;
      lerpN(44,t=>{const u=-1+2*t;dotF(ex+u*rx,up(u),0.014,1.9);});                         // upper lid
      lerpN(34,t=>{const u=-1+2*t;dotF(ex+u*rx,lo(u),0.012,1.3);});                          // lower lid
      lerpN(30,t=>{const u=-0.85+1.7*t;dotF(ex+u*rx*1.05,up(u)+0.04,0.01,0.95);});          // lid crease
      lerpN(26,t=>{const u=-0.7+1.4*t;dotF(ex+u*rx,lo(u)-0.05-0.012*(1-u*u),0.008,0.8);});  // under-eye line
      dotF(ex-s*rx*1.02,ey-0.004,0.012,1.7); dotF(ex-s*rx*0.92,ey+0.002,0.012,1.5);          // tear duct
      const irisRing=(r,n,tone)=>lerpN(n,t=>{const a=t*6.2832,x=ex+Math.cos(a)*r,y=ey+0.004+Math.sin(a)*r,u=(x-ex)/rx;
        if(y>up(u)-0.006||y<lo(u)+0.004)return; dotF(x,y,0.022,tone,true);});
      irisRing(0.05,52,1.7); irisRing(0.043,44,1.1); irisRing(0.035,34,0.9); irisRing(0.027,24,0.8);
      lerpN(3,t=>dotF(ex+0.016+t*0.008,ey+0.022+(t%2)*0.004,0.026,2.6,true));               // catchlight
      for(let k=0;k<40;k++){ const x=ex+(R()*2-1)*rx*0.95,u=(x-ex)/rx,y=lo(u)+R()*(up(u)-lo(u));
        if(Math.hypot(x-ex,y-ey)<0.054)continue; dotF(x,y,0.008,0.6); }                      // sclera
      for(const off of [0,0.018]) lerpN(44,t=>dotF(s*(0.11+t*0.45),0.28+off+0.065*Math.sin(t*2.4),0.03,1.2)); // brow
      lerpN(26,t=>{const a=t*6.2832;dotF(s*0.078+Math.cos(a)*0.036,-0.395+Math.sin(a)*0.02,0.01,1.5);});     // nostril rim
      lerpN(34,t=>dotF(s*(0.165-0.065*t),-0.31-0.095*Math.sin(t*1.57),0.02,1.5));                            // nose wing
      lerpN(26,t=>dotF(s*(0.075+0.04*t),0.12-0.4*t,0.015,0.9));                                              // nose bridge side
      lerpN(32,t=>dotF(s*(0.15+0.10*t),-0.34-0.26*t,0.012,0.9));                                             // nasolabial fold
      lerpN(8,t=>dotF(s*0.026,-0.43-0.11*t,0.012,1.0));                                                      // philtrum
    }
    lerpN(76,t=>{const u=-1+2*t,x=u*0.2;dotF(x,-0.625+0.02*u*u,0.012,1.9);});                                     // mouth line
    lerpN(60,t=>{const u=-1+2*t;dotF(u*0.19,-0.627+0.02*u*u,0.012,1.9);pts[pts.length-1].low=1;}); // inner lower lip
    lerpN(66,t=>{const u=-1+2*t,x=u*0.2;dotF(x,-0.585+0.032*Math.sqrt(1-u*u)-0.014*Math.exp(-((x/0.035)**2)),0.014,1.4);}); // upper lip edge
    lerpN(60,t=>{const u=-1+2*t,x=u*0.17;dotF(x,-0.66-0.05*Math.sqrt(1-u*u),0.016,1.3);});                         // lower lip edge
    lerpN(24,t=>{const a=t*Math.PI;dotF(Math.cos(a)*0.06,-0.37-0.01*Math.sin(a),0.03,1.4);});                     // nose base
    lerpN(30,t=>{const u=-1+2*t;dotF(u*0.14,-0.79+0.015*u*u,0.01,0.8);});                                         // under-lip groove

    // ears: helix, inner fold, concha + soft fill
    for(const s of [-1,1]){
      const cx=s*0.81, cy=-0.08, cz=-0.12;
      const ep=(u,v,out,tone)=>{const n=norm(s,v*0.8,u*0.8);add({x:cx+s*out,y:cy+v,z:cz+u-v*0.12,nx:n[0],ny:n[1],nz:n[2],grp:0,tone});};
      lerpN(110,t=>{const a=t*6.2832;ep(Math.cos(a)*0.12,Math.sin(a)*0.27,0.065,1.4);});
      lerpN(80,t=>{const a=0.4+t*5.2;ep(Math.cos(a)*0.075,0.03+Math.sin(a)*0.18,0.05,1.0);});
      lerpN(46,t=>{const a=t*6.2832;ep(Math.cos(a)*0.04,0.04+Math.sin(a)*0.07,0.025,0.9);});
      for(let i=0;i<260;i++){const a=R()*6.283,r=Math.sqrt(R());ep(Math.cos(a)*r*0.12,Math.sin(a)*r*0.27,0.015+0.05*Math.pow(r,3),0.55+1.0*Math.pow(r,3));}
    }

    // neck + chest anatomy
    function bodyZ(x,y){ const hw=prof(BHW,y),d=prof(BRZ,y),q=Math.pow(clamp(Math.abs(x)/hw,0,0.999),1.15); return -0.12+d*Math.pow(1-q*q,1/2.3); }
    function bodyDot(x,y,dz,tone){ const hw=prof(BHW,y),n=norm(x/hw,0.15,1); add({x,y,z:bodyZ(x,y)+dz,nx:n[0],ny:n[1],nz:n[2],grp:1,tone}); }
    for(const s of [-1,1]){
      lerpN(40,t=>bodyDot(s*(0.10+0.17*t),-1.12-0.8*t,0.01,1.5));                                   // neck muscle
      lerpN(70,t=>bodyDot(s*(0.08+0.95*t),-2.02-0.10*t+0.04*Math.sin(t*3.1),0.012,1.5));            // collarbone
    }
    lerpN(14,t=>{const a=t*6.2832;bodyDot(Math.cos(a)*0.04,-1.45+Math.sin(a)*0.05,0.015,1.3);});    // Adam's apple

    // ---------- DISSOLVING BACK: mark points that stream away ----------
    for(const p of pts){
      const zl=p.grp===0?p.z:p.z+0.12;
      p.zf=clamp((-zl-0.05)/0.7,0,1)*(p.grp===0?1:sm(-3,-1.0,p.y)*0.6);
      if(p.zf>0.12 && R()<p.zf*0.38){p.st=1;p.sp=0.05+R()*0.11;}
    }

    // ---------- EXPRESSIONS ----------
    // smile: mouth corners up(+)/down(-) · open: jaw drop · brow: raise · inner: inner brow raise
    // skew: left/right brow difference · eye: lid opening (1 = rest) · wink · gx,gy: gaze
    const KEYS=['smile','open','brow','inner','skew','eye','wink','gx','gy'];
    const EXPR={
      neutral:  [0,   0,   0,    0,    0,   1,   0, 0,     0],
      smile:    [1,   0.12,0.2,  0,    0,   0.8, 0, 0,     0],
      surprised:[0,   1,   1,    0.2,  0,   1.3, 0, 0,     0.004],
      sad:      [-0.8,0,   -0.1, 1,    0,   0.78,0, 0,    -0.012],
      thinking: [-0.2,0,   0.1,  0,    1,   0.9, 0, 0.022, 0.014],
      wink:     [0.85,0.08,0.15, 0,    0,   0.95,1, 0,     0],
    };
    const ORDER=['neutral','smile','thinking','surprised','neutral','sad','wink'];
    const cur={}; KEYS.forEach((k,i)=>cur[k]=EXPR.neutral[i]);
    // influence weights are fixed per point, so compute them once
    for(const p of pts){
      if(p.grp!==0||p.z<0.2) continue;
      const f=sm(0.2,0.55,p.z), x=p.x, y=p.y, s=x<0?-1:1;
      const mouth=g(x,y,0,-0.63,0.27,0.13)*f;
      const jaw=(p.low||y<-0.625?g(x,y,0,-0.76,0.30,0.24):0)*f;
      const lipUp=(!p.low&&y>=-0.625?g(x,y,0,-0.59,0.17,0.06):0)*f;
      const corner=clamp(Math.abs(x)/0.2,0,1.3);
      const cheek=g(x,y,s*0.36,-0.25,0.2,0.16)*f;
      const brow=g(x,y,s*0.3,0.32,0.24,0.085)*f;
      const inner=g(x,y,s*0.12,0.31,0.13,0.09)*f;
      const eye=g((x-s*0.31)**4,(y-0.10)**4,0,0,0.17**4,0.09**4)*f;
      if(mouth+jaw+lipUp+cheek+brow+inner+eye>0.02) p.fx={s,mouth,jaw,lipUp,corner,cheek,brow,inner,eye};
    }

    // ---------- RENDER STATE ----------
    const NB=16, buckets=[];
    for(let i=0;i<NB;i++) buckets.push({x:new Float32Array(pts.length*2),y:new Float32Array(pts.length*2),s:new Float32Array(pts.length*2),n:0});

    let mx=0,my=0,tx=0,ty=0;
    const onMove=(e)=>{const r=cv.getBoundingClientRect();tx=clamp(((e.clientX-r.left)/r.width-0.5)*2,-1.5,1.5);ty=clamp(((e.clientY-r.top)/r.height-0.5)*2,-1.5,1.5);};
    window.addEventListener('pointermove',onMove);
    const CY=10.5; let origin=0;
    const onDown=(e)=>{const r=cv.getBoundingClientRect(); if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom) origin=performance.now()/1000-4;};
    window.addEventListener('pointerdown',onDown);
    const eo=x=>1-Math.pow(1-x,3), eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
    function burstAmt(ph){ if(ph<4)return 0; if(ph<5.2)return eo((ph-4)/1.2); if(ph<6.4)return 1; if(ph<9)return 1-eio((ph-6.4)/2.6); return 0; }

    // bokeh
    const spr=document.createElement('canvas'); spr.width=spr.height=128;
    { const b=spr.getContext('2d'), gr=b.createRadialGradient(64,64,0,64,64,62);
      gr.addColorStop(0,'rgba(90,140,255,0.50)');gr.addColorStop(0.75,'rgba(90,140,255,0.70)');gr.addColorStop(0.92,'rgba(130,175,255,0.9)');gr.addColorStop(1,'rgba(90,140,255,0)');
      b.fillStyle=gr;b.beginPath();b.arc(64,64,62,0,6.3);b.fill(); }
    const bokeh=[]; for(let i=0;i<34;i++) bokeh.push({x:R(),y:R(),r:0.012+Math.pow(R(),2)*0.07,a:0.03+0.09*R(),vx:(R()-.5)*0.004,vy:-(0.001+0.004*R())});

    let raf=0, visible=true;
      function frame(ms){
        if(!visible){raf=0;return;}
      const t=ms/1000; mx+=(tx-mx)*0.05; my+=(ty-my)*0.05;
      ctx.globalCompositeOperation='source-over';
      ctx.clearRect(0,0,W,H);
      const cx=W*headX, cy=H*0.36, S=Math.min(H*0.22,W*0.2), D=6, sc=Math.max(0.6,H/900);
      for(const b of bokeh){
        b.x+=b.vx*0.016; b.y+=b.vy*0.016; if(b.y<-0.1)b.y=1.1; if(b.x<-0.1)b.x=1.1; if(b.x>1.1)b.x=-0.1;
        const r=b.r*H; ctx.globalAlpha=b.a; ctx.drawImage(spr,b.x*W+mx*r*2.5-r,b.y*H+my*r*1.5-r,r*2,r*2);
      }
      ctx.globalAlpha=1;

      const E=burstAmt((((t-origin)%CY)+CY)%CY);
      const yawH=-0.55+Math.sin(t*0.35)*0.07+mx*0.28, yawB=yawH*0.42, tilt=-0.04+my*0.10;
      const cH=Math.cos(yawH),sH=Math.sin(yawH),cB=Math.cos(yawB),sB=Math.sin(yawB),ct=Math.cos(tilt),st=Math.sin(tilt);
      const L=[-0.55,0.45,0.70];
      for(const b of buckets) b.n=0;

      // ease toward the target expression, plus a natural blink
      const want=exprRef.current;
      const target=EXPR[want]||EXPR[ORDER[Math.floor(t/3.2)%ORDER.length]];
      KEYS.forEach((k,i)=>{cur[k]+=(target[i]-cur[k])*0.07;});
      const bt=t%4.3, blink=bt<0.22?Math.sin(bt/0.22*Math.PI):0;

      for(const p of pts){
        if(p.zf>0&&p.sk<p.zf*0.5) { if(!p.st) continue; }
        let x=p.x,y=p.y,z=p.z,nx=p.nx,ny=p.ny,nz=p.nz;
        if(p.gz){x+=mx*0.016+cur.gx;y+=-my*0.009+cur.gy;}
        const fx=p.fx; let glow=1;
        if(fx){
          const {s}=fx, c=fx.corner*fx.corner;
          y+=fx.mouth*cur.smile*(0.11*c-0.018);
          x+=s*fx.mouth*Math.max(0,cur.smile)*0.05*fx.corner;
          x*=1-fx.mouth*cur.open*0.22;                  // rounded "oh"
          y+=fx.lipUp*cur.open*0.018-fx.jaw*cur.open*0.12;
          y+=fx.cheek*Math.max(0,cur.smile)*0.04;
          y+=fx.brow*(cur.brow*0.06+(s>0?1:-0.35)*cur.skew*0.06)+fx.inner*cur.inner*0.065-fx.brow*cur.inner*0.012;
          if(fx.eye>0.01){
            const shut=Math.max(blink,s>0?cur.wink:0), open=cur.eye*(1-shut);
            const lid=0.10-0.022;                        // lids meet just below eye centre
            y+=(lid+(y-lid)*Math.max(0.06,open)-y)*Math.min(1,fx.eye);
            if(p.gz) glow=clamp(open*1.6-0.4,0,1);       // iris hides when lids close
          }
          if(p.z>0.5) glow*=1+0.25*fx.mouth*Math.abs(cur.smile);
        }
        let q=Math.max(0,Math.min(1,E*1.5-p.dl*0.5)); q=q*q*(3-2*q);
        if(q>0){
          x+=p.bx*q; y+=p.by*q; z+=p.bz*q;
          const sw=q*(1-q)*2.4, cs=Math.cos(sw), sn=Math.sin(sw);
          const xs=x*cs+z*sn; z=-x*sn+z*cs; x=xs;
        }
        let c1,s1;
        if(p.grp===0){
          const yy=y+1; const y2=yy*ct-z*st, z2=yy*st+z*ct; y=y2-1; z=z2;
          const ny2=ny*ct-nz*st, nz2=ny*st+nz*ct; ny=ny2; nz=nz2; c1=cH;s1=sH;
        } else {c1=cB;s1=sB;}
        const x3=x*c1+z*s1, z3=-x*s1+z*c1; x=x3; z=z3;
        const nx3=nx*c1+nz*s1, nz3=-nx*s1+nz*c1; nx=nx3; nz=nz3;
        const k=D/(D-z), sx=cx+x*S*k, sy=cy-y*S*k;
        const diff=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);
        const rim=Math.pow(1-Math.min(1,Math.abs(nz)),3);
        let b=(0.15+0.70*diff+0.85*rim)*(nz>=0?1:0.22)*p.tone;
        b*=0.8+0.2*clamp((z+1.2)/2.4,0,1);
        if(p.low) glow*=clamp(cur.open*1.5,0,1);
        b=Math.min(b*glow,1.6);
        if(!(p.zf>0&&p.sk<p.zf*0.5)&&b>0.035){
          const bi=Math.max(0,Math.min(NB-1,(b*NB*0.55)|0)), bk=buckets[bi];
          bk.x[bk.n]=sx; bk.y[bk.n]=sy; bk.s[bk.n]=k; bk.n++;
        }
        if(p.st){ // particle drifting away from the back of the head
          const u=((t*p.sp+p.ph)%1), fade=1-u;
          const bb=(0.22+0.6*diff+0.5*rim)*fade*fade*1.4;
          if(bb>0.035){
            const X=sx+u*S*(0.35+1.7*p.dl), Y=sy-u*S*(0.12+0.5*(p.dl-0.3))+Math.sin(t*0.9+p.ph*20)*u*S*0.05;
            const bi=Math.max(0,Math.min(NB-1,(bb*NB*0.55)|0)), bk=buckets[bi];
            bk.x[bk.n]=X; bk.y[bk.n]=Y; bk.s[bk.n]=k*0.8; bk.n++;
          }
        }
      }
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<NB;i++){
        const f=(i+1)/NB, bk=buckets[i];
        const r=Math.round(20+Math.pow(f,2.4)*215), gg=Math.round(55+Math.pow(f,1.5)*180), bl=Math.round(130+f*125);
        ctx.fillStyle=`rgba(${r},${gg},${bl},${0.34+0.60*f})`;
        const sz=(0.85+1.4*f)*sc;
        for(let j=0;j<bk.n;j++){const s=sz*bk.s[j];ctx.fillRect(bk.x[j]-s*0.5,bk.y[j]-s*0.5,s,s);}
        if(i>=NB-2){ // soft bloom on the brightest dots
          ctx.fillStyle='rgba(90,150,255,0.05)';
          for(let j=0;j<bk.n;j++){const s=sz*bk.s[j]*3.0;ctx.fillRect(bk.x[j]-s*0.5,bk.y[j]-s*0.5,s,s);}
        }
      }
      ctx.globalCompositeOperation='source-over';
      raf=requestAnimationFrame(frame);
    }
    raf=requestAnimationFrame(frame);
    const io=new IntersectionObserver((en)=>{visible=en[0].isIntersecting; if(visible&&!raf) raf=requestAnimationFrame(frame);});
    io.observe(cv);

    return ()=>{ visible=false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove',onMove); window.removeEventListener('pointerdown',onDown); };
  }, [headX]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  );
}
