// @ts-nocheck
/* eslint-disable */
'use client';
import { useEffect, useRef } from 'react';

/**
 * ParticleHead — canvas-2D point-cloud HEAD ONLY (short hair, no neck, no shoulders).
 * TRANSPARENT canvas (no background): the page behind it shows through.
 * It must fill the WHOLE hero (position: absolute; inset: 0), because the burst animation flies
 * particles across the entire area; any smaller wrapper would clip it.
 *   headX / headY : head centre as a fraction of the canvas width / height (top-right = 0.86 / 0.37)
 *   scale         : head size multiplier (1 = about 0.24 of the canvas height per head-unit)
 *   lookAngle     : direction the FACE points, in screen degrees (0=right, 90=up, 180=left, 270=down); 210 = bottom-left
 *   lookTurn      : 0-1, how strongly the head turns toward lookAngle
 */
export default function ParticleHead({ className = '', headX = 0.86, headY = 0.37, scale = 1, lookAngle = 210, lookTurn = 0.8 }) {
  const canvasRef = useRef(null);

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
      const o0=norm(p.x+(Math.random()-0.5)*1.4,p.y+0.2+(Math.random()-0.5)*1.4,p.z+(Math.random()-0.5)*1.4), o=norm(o0[0]-0.55,o0[1]-0.30,o0[2]*0.5);
      const d=3+Math.random()*9;
      p.bx=o[0]*d;p.by=o[1]*d;p.bz=o[2]*d*0.2;p.dl=Math.random();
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
          let px=P[0],py=P[1],pz=P[2],tn=S.feat&&P[3]>0.3?T_(P[0],P[1]):S.tone;
          if(S.hair&&py>S.hair(P[3])){ // hair: lift the scalp layer outward, streaky brightness
            const th=0.02+0.05*Math.pow(Math.random(),1.3)+0.05*sm(0.5,1.1,py)*Math.random();
            px+=n[0]*th;py+=n[1]*th;pz+=n[2]*th;
            tn=0.4+0.9*Math.abs(Math.sin(Math.atan2(P[0],P[2]-S.zc)*28+P[1]*6));
          }
          if(S.fade){const fd=S.fade(P[1]); if(fd<0.03) continue; tn*=fd;}
          add({x:px+(Math.random()-.5)*jit,y:py+(Math.random()-.5)*jit,z:pz+(Math.random()-.5)*jit,
               nx:n[0],ny:n[1],nz:n[2],grp:S.grp,tone:tn});
        }
      }
    }

    const hairY=cp=>cp>=0?0.30+0.36*sm(0.05,0.9,cp):0.30-0.85*sm(0,0.7,-cp);
    // ring heights spaced by equal arc length (uniform mesh, no seams)
    function ringYs(y0,y1,step,rf){ const out=[y0]; const dy=0.002; let pr=rf(y0),acc=0;
      for(let y=y0+dy;y<=y1;y+=dy){ const r=rf(y); acc+=Math.hypot(dy,r-pr); pr=r; if(acc>=step){out.push(y);acc=0;} }
      out.push(y1-0.001); return out; }
    const headYs=ringYs(-1.08,1.178,0.0175,HW);
    buildSurface(headYs,{na:230,sp:0.027,hair:hairY,hw:HW,df:DF,db:DB,ex:EX,zc:0,feat:true,grp:0,tone:1});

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

    // hair strands: flow down from the crown over the skull, lifting away from the scalp
    function hairNrm(x,y,z){ if(y>0.4) return norm(x/0.689,(y-0.4)/0.6084,z/(z>=0?0.8464:1.0));
      const hw=HW(y),dd=z>=0?DF(y):DB(y); return norm(x/(hw*hw),0.08,z/(dd*dd)); }
    for(let k=0;k<430;k++){
      let ph=R()*6.2832, y=0.5+0.67*Math.pow(R(),0.8); const drift=(R()-0.5)*0.02+0.008, len=0.04*(0.8+0.5*R());
      for(let st=0;st<28;st++){
        y-=0.032; ph+=drift; const cp=Math.cos(ph),sp=Math.sin(ph);
        if(y<hairY(cp)) break;
        const hw=HW(y),n=EX(y),d=cp>=0?DF(y):DB(y);
        const x=hw*Math.sign(sp)*Math.pow(Math.abs(sp),2/n), z=d*Math.sign(cp)*Math.pow(Math.abs(cp),2/n);
        const nv=hairNrm(x,y,z), th=0.05+0.10*(st/28)+0.03*R();
        add({x:x+nv[0]*th,y:y+nv[1]*th,z:z+nv[2]*th,nx:nv[0],ny:nv[1],nz:nv[2],grp:0,tone:0.7+0.9*Math.abs(Math.sin(ph*28+k))});
      }
    }

    // ---------- DISSOLVING BACK: mark points that stream away ----------
    for(const p of pts){
      const zl=p.grp===0?p.z:p.z+0.12;
      p.zf=clamp((-zl-0.05)/0.7,0,1)*(p.grp===0?1:sm(-3,-1.0,p.y)*0.6);
      if(p.zf>0.12 && R()<p.zf*0.38){p.st=1;p.sp=0.05+R()*0.11;}
    }

    // ---------- RENDER STATE ----------
    const NB=16, buckets=[];
    for(let i=0;i<NB;i++) buckets.push({x:new Float32Array(pts.length*2),y:new Float32Array(pts.length*2),s:new Float32Array(pts.length*2),n:0});

    let mx=0,my=0,tx=0,ty=0;
    const onMove=(e)=>{const r=cv.getBoundingClientRect();tx=clamp(((e.clientX-r.left)/r.width-0.5)*2,-1.5,1.5);ty=clamp(((e.clientY-r.top)/r.height-0.5)*2,-1.5,1.5);};
    window.addEventListener('pointermove',onMove);
    const CY=10.5; let origin=0;
    const onDown=(e)=>{ // click near the head = burst now
          const r=cv.getBoundingClientRect(), S0=Math.min(r.height*0.24,r.width*0.2)*scale;
          const dx=e.clientX-(r.left+r.width*headX), dy=e.clientY-(r.top+r.height*headY);
          if(Math.hypot(dx,dy)<S0*1.6) origin=performance.now()/1000-4;
        };
    window.addEventListener('pointerdown',onDown);
    const eo=x=>1-Math.pow(1-x,3), eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
    function burstAmt(ph){ if(ph<4)return 0; if(ph<5.2)return eo((ph-4)/1.2); if(ph<6.4)return 1; if(ph<9)return 1-eio((ph-6.4)/2.6); return 0; }

    // look direction: angle in screen space (0=right, 90=up, 180=left, 270=down). 210 = down-left. lookTurn = how strongly the face turns toward it (0-1)
      const _la=lookAngle*Math.PI/180, _kx=lookTurn*Math.cos(_la), _ky=lookTurn*Math.sin(_la);
      const baseTilt=Math.asin(clamp(-_ky,-0.9,0.9)), baseYaw=Math.asin(clamp(_kx/Math.cos(baseTilt),-0.95,0.95));
      let raf=0, visible=true;
      function frame(ms){
        if(!visible){raf=0;return;}
      const t=ms/1000; mx+=(tx-mx)*0.05; my+=(ty-my)*0.05;
      ctx.globalCompositeOperation='source-over';
      ctx.clearRect(0,0,W,H);
      const cx=W*headX, cy=H*headY, S=Math.min(H*0.24,W*0.2)*scale, D=6, sc=Math.max(0.6,H/900)*(0.6+0.4*scale);
      const E=burstAmt((((t-origin)%CY)+CY)%CY);
      const yawH=baseYaw+Math.sin(t*0.35)*0.07+mx*0.28, yawB=yawH*0.42, tilt=baseTilt+my*0.10+Math.sin(t*0.5)*0.02;
      const cH=Math.cos(yawH),sH=Math.sin(yawH),cB=Math.cos(yawB),sB=Math.sin(yawB),ct=Math.cos(tilt),st=Math.sin(tilt);
      const L=[-0.55,0.45,0.70];
      for(const b of buckets) b.n=0;

      for(const p of pts){
        if(p.zf>0&&p.sk<p.zf*0.5) { if(!p.st) continue; }
        let x=p.x,y=p.y,z=p.z,nx=p.nx,ny=p.ny,nz=p.nz;
        if(p.gz){x+=mx*0.016;y-=my*0.009;}
        let q=Math.max(0,Math.min(1,E*1.5-p.dl*0.5)); q=q*q*(3-2*q);
        if(q>0){
          x+=p.bx*q; y+=p.by*q; z+=p.bz*q;
          const sw=q*(1-q)*2.4, cs=Math.cos(sw), sn=Math.sin(sw);
          const xs=x*cs+z*sn; z=-x*sn+z*cs; x=xs;
        }
        let c1,s1;
        if(p.grp===0){
          const yy=y+0.7, zz=z+0.1; const y2=yy*ct-zz*st, z2=yy*st+zz*ct; y=y2-0.7; z=z2-0.1;
          const ny2=ny*ct-nz*st, nz2=ny*st+nz*ct; ny=ny2; nz=nz2; c1=cH;s1=sH;
        } else {c1=cB;s1=sB;}
        const x3=x*c1+z*s1, z3=-x*s1+z*c1; x=x3; z=z3;
        const nx3=nx*c1+nz*s1, nz3=-nx*s1+nz*c1; nx=nx3; nz=nz3;
        const k=D/Math.max(1.5,D-z), sx=cx+x*S*k, sy=cy-y*S*k;
        const diff=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);
        const rim=Math.pow(1-Math.min(1,Math.abs(nz)),3);
        let b=(0.15+0.70*diff+0.85*rim)*(nz>=0?1:0.22)*p.tone;
        b*=0.8+0.2*clamp((z+1.2)/2.4,0,1);
        b=b*(1+1.8*q)+0.3*q; b=Math.min(b,2.2);
        if(!(p.zf>0&&p.sk<p.zf*0.5)&&b>0.035){
          const bi=Math.max(0,Math.min(NB-1,(b*NB*0.55)|0)), bk=buckets[bi];
          bk.x[bk.n]=sx; bk.y[bk.n]=sy; bk.s[bk.n]=Math.min(k,1.4)*(1+0.9*q); bk.n++;
        }
        if(p.st){ // particle drifting away from the back of the head
          const u=((t*p.sp+p.ph)%1), fade=1-u;
          const bb=(0.22+0.6*diff+0.5*rim)*fade*fade*1.4;
          if(bb>0.035){
            const X=sx+u*S*(0.35+1.7*p.dl), Y=sy-u*S*(0.12+0.5*(p.dl-0.3))+Math.sin(t*0.9+p.ph*20)*u*S*0.05;
            const bi=Math.max(0,Math.min(NB-1,(bb*NB*0.55)|0)), bk=buckets[bi];
            bk.x[bk.n]=X; bk.y[bk.n]=Y; bk.s[bk.n]=Math.min(k,1.4)*0.8; bk.n++;
          }
        }
      }
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<NB;i++){
        const f=(i+1)/NB, bk=buckets[i];
        const r=Math.round(90+Math.pow(f,1.1)*165), gg=Math.round(38+Math.pow(f,1.6)*168), bl=Math.round(10+Math.pow(f,2.2)*55);
        ctx.fillStyle=`rgba(${r},${gg},${bl},${0.34+0.60*f})`;
        const sz=(0.85+1.4*f)*sc;
        for(let j=0;j<bk.n;j++){const s=sz*bk.s[j];ctx.fillRect(bk.x[j]-s*0.5,bk.y[j]-s*0.5,s,s);}
        if(i>=NB-2){ // soft bloom on the brightest dots
          ctx.fillStyle='rgba(255,170,50,0.06)';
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
  }, [headX, headY, scale, lookAngle, lookTurn]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: 'block', width: '100%', height: '100%', background: 'transparent' }}
    />
  );
}
