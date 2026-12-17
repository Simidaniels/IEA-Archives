"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

const gwN = (v: number) => Math.round(v * 1000) / 1000;
function DimensionalGatewayIcon({ reduced }: { reduced: boolean }) {
  const a = reduced ? "none" : undefined;
  return (
    <svg
      viewBox="0 0 120 120"
      width="72"
      height="72"
      role="img"
      aria-hidden="true"
      className="gateway-icon overflow-visible"
    >
      <defs>
        <filter id="gw-glow-gold" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="gw-glow-cyan" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="gw-glow-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="gw-core-bg" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#1a1408" />
          <stop offset="60%" stopColor="#0a0908" />
          <stop offset="100%" stopColor="#020304" />
        </radialGradient>
        <radialGradient id="gw-core-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#A5F3FF" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#38E8FF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#00BFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gw-beam-h" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00BFFF" stopOpacity="0" />
          <stop offset="20%" stopColor="#18D5E5" stopOpacity="0.7" />
          <stop offset="45%" stopColor="#A5F3FF" stopOpacity="1" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="55%" stopColor="#A5F3FF" stopOpacity="1" />
          <stop offset="80%" stopColor="#18D5E5" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#00BFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="gw-beam-v" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#00BFFF" stopOpacity="0" />
          <stop offset="20%" stopColor="#168BFF" stopOpacity="0.65" />
          <stop offset="45%" stopColor="#38E8FF" stopOpacity="1" />
          <stop offset="50%" stopColor="#E0FAFF" stopOpacity="1" />
          <stop offset="55%" stopColor="#38E8FF" stopOpacity="1" />
          <stop offset="80%" stopColor="#168BFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#00BFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      <style>{`
        .gateway-icon .gw-outer { transform-origin: 60px 60px; animation: gw-spin 22s linear infinite; }
        .gateway-icon .gw-outer-rev { transform-origin: 60px 60px; animation: gw-spin-rev 34s linear infinite; }
        .gateway-icon .gw-mid { transform-origin: 60px 60px; animation: gw-spin 16s linear infinite; }
        .gateway-icon .gw-mid-rev { transform-origin: 60px 60px; animation: gw-spin-rev 12s linear infinite; }
        .gateway-icon .gw-nucleus-ring { transform-origin: 60px 60px; animation: gw-spin-rev 10s linear infinite; }
        .gateway-icon .gw-nucleus-ring2 { transform-origin: 60px 60px; animation: gw-spin 14s linear infinite; }
        .gateway-icon .gw-frags { transform-origin: 60px 60px; animation: gw-spin 28s linear infinite; }
        .gateway-icon .gw-frags2 { transform-origin: 60px 60px; animation: gw-spin-rev 20s linear infinite; }
        .gateway-icon .gw-pulse { transform-origin: 60px 60px; animation: gw-pulse 2.8s ease-in-out infinite; }
        .gateway-icon .gw-core-glow { animation: gw-core 2.4s ease-in-out infinite; }
        .gateway-icon .gw-beam-h { animation: gw-beam 2.1s ease-in-out infinite; }
        .gateway-icon .gw-beam-v { animation: gw-beam 2.6s ease-in-out infinite 0.4s; }
        .gateway-icon .gw-seg-glow { animation: gw-seg 3.6s ease-in-out infinite; }
        .gateway-icon .gw-seg-glow2 { animation: gw-seg 3.6s ease-in-out infinite 1.2s; }
        .gateway-icon .gw-seg-glow3 { animation: gw-seg 3.6s ease-in-out infinite 2.4s; }
        .gateway-launch:hover .gw-outer { animation-duration: 10s; }
        .gateway-launch:hover .gw-outer-rev { animation-duration: 14s; }
        .gateway-launch:hover .gw-mid { animation-duration: 8s; }
        .gateway-launch:hover .gw-mid-rev { animation-duration: 7s; }
        .gateway-launch:hover .gw-core-glow { animation-duration: 1.2s; }
        .gateway-launch:hover .gw-beam-h, .gateway-launch:hover .gw-beam-v { animation-duration: 1s; filter: url(#gw-glow-cyan); }
        .gateway-launch:hover .gw-icon-wrap { filter: drop-shadow(0 0 10px rgba(255,157,0,0.55)) drop-shadow(0 0 18px rgba(0,191,255,0.25)); transform: scale(1.06); }
        .gw-icon-wrap { transition: transform 300ms ease, filter 300ms ease; transform-origin: center; }
        @keyframes gw-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes gw-spin-rev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes gw-pulse { 0%,100% { opacity: 0.55; transform: scale(0.96); } 50% { opacity: 1; transform: scale(1.04); } }
        @keyframes gw-core { 0%,100% { opacity: 0.7; } 50% { opacity: 1; } }
        @keyframes gw-beam { 0%,100% { opacity: 0.45; } 50% { opacity: 1; } }
        @keyframes gw-seg { 0%,100% { opacity: 0.25; } 20% { opacity: 1; } 40% { opacity: 0.35; } }
        @media (prefers-reduced-motion: reduce) {
          .gateway-icon .gw-outer, .gateway-icon .gw-outer-rev, .gateway-icon .gw-mid, .gateway-icon .gw-mid-rev,
          .gateway-icon .gw-nucleus-ring, .gateway-icon .gw-nucleus-ring2, .gateway-icon .gw-frags, .gateway-icon .gw-frags2,
          .gateway-icon .gw-pulse, .gateway-icon .gw-core-glow, .gateway-icon .gw-beam-h, .gateway-icon .gw-beam-v,
          .gateway-icon .gw-seg-glow, .gateway-icon .gw-seg-glow2, .gateway-icon .gw-seg-glow3 { animation: none !important; }
        }
      `}</style>

      <g className="gw-icon-wrap" style={reduced ? { filter: "drop-shadow(0 0 6px rgba(255,157,0,0.35))" } : { filter: "drop-shadow(0 0 6px rgba(255,157,0,0.35))" }}>
        {/* ambient outer glow */}
        <circle cx="60" cy="60" r="52" fill="none" stroke="#FF9D00" strokeOpacity="0.08" strokeWidth="10" />
        <circle cx="60" cy="60" r="54" fill="none" stroke="#FF6A00" strokeOpacity="0.06" strokeWidth="1" />

        {/* OUTER SEGMENTED RING */}
        <g className="gw-outer" style={{ animation: a }}>
          {/* main segmented arc ring */}
          {([
            [-20, 35], [50, 78], [95, 130], [145, 165], [185, 220], [235, 265], [285, 320],
          ] as [number, number][]).map(([s, e], i) => {
            const r = 49;
            const gap = 2;
            const s1 = ((s + gap) * Math.PI) / 180;
            const e1 = ((e - gap) * Math.PI) / 180;
            const x1 = gwN(60 + r * Math.cos(s1));
            const y1 = gwN(60 + r * Math.sin(s1));
            const x2 = gwN(60 + r * Math.cos(e1));
            const y2 = gwN(60 + r * Math.sin(e1));
            const large = e - s > 180 ? 1 : 0;
            return (
              <path key={i} d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`}
                fill="none" stroke={i % 2 === 0 ? "#FF9D00" : "#FFB000"} strokeWidth="2.4" strokeLinecap="butt" filter="url(#gw-glow-gold)" opacity="0.95" />
            );
          })}
          {/* outer mechanical blocks */}
          {[0,30,60,90,120,150,180,210,240,270,300,330].map((deg, i) => {
            const rad = (deg * Math.PI) / 180;
            const r = 52.5;
            const x = gwN(60 + r * Math.cos(rad));
            const y = gwN(60 + r * Math.sin(rad));
            const w = i % 3 === 0 ? 5 : 3.5;
            const h = i % 3 === 0 ? 3.2 : 2.2;
            return (
              <g key={deg} transform={`translate(${x} ${y}) rotate(${deg + 90})`}>
                <rect x={-w/2} y={-h/2} width={w} height={h} fill={i % 2 === 0 ? "#FFB000" : "#FF6A00"} opacity={i % 3 === 0 ? 0.95 : 0.55} />
                {i % 3 === 0 && <rect x={-w/2 - 1} y={-0.4} width={w + 2} height={0.8} fill="#FFC247" opacity="0.5" />}
              </g>
            );
          })}
          {/* segmented ticks */}
          {Array.from({ length: 72 }).map((_, i) => {
            const deg = i * 5;
            const rad = (deg * Math.PI) / 180;
            const major = i % 6 === 0;
            const r1 = major ? 46.5 : 47.5;
            const r2 = 49.5;
            return <line key={i} x1={gwN(60 + r1 * Math.cos(rad))} y1={gwN(60 + r1 * Math.sin(rad))} x2={gwN(60 + r2 * Math.cos(rad))} y2={gwN(60 + r2 * Math.sin(rad))} stroke={major ? "#FFC247" : "#FF9D00"} strokeWidth={major ? 1 : 0.5} opacity={major ? 0.85 : 0.35} />;
          })}
          {/* glow accent segments */}
          <path d={`M ${gwN(60 + 49*Math.cos(-0.35))} ${gwN(60 + 49*Math.sin(-0.35))} A 49 49 0 0 1 ${gwN(60 + 49*Math.cos(0.55))} ${gwN(60 + 49*Math.sin(0.55))}`} fill="none" stroke="#FFC247" strokeWidth="3.2" className="gw-seg-glow" style={{ animation: a }} filter="url(#gw-glow-gold)" />
          <path d={`M ${gwN(60 + 49*Math.cos(2.5))} ${gwN(60 + 49*Math.sin(2.5))} A 49 49 0 0 1 ${gwN(60 + 49*Math.cos(3.2))} ${gwN(60 + 49*Math.sin(3.2))}`} fill="none" stroke="#FF6A00" strokeWidth="3.2" className="gw-seg-glow2" style={{ animation: a }} filter="url(#gw-glow-gold)" />
          <path d={`M ${gwN(60 + 49*Math.cos(4.2))} ${gwN(60 + 49*Math.sin(4.2))} A 49 49 0 0 1 ${gwN(60 + 49*Math.cos(4.8))} ${gwN(60 + 49*Math.sin(4.8))}`} fill="none" stroke="#FFB000" strokeWidth="3" className="gw-seg-glow3" style={{ animation: a }} filter="url(#gw-glow-gold)" />
        </g>

        {/* secondary outer mechanical ring (counter-rotate) */}
        <g className="gw-outer-rev" style={{ animation: a }}>
          <circle cx="60" cy="60" r="44.5" fill="none" stroke="#FF9D00" strokeWidth="0.8" opacity="0.45" strokeDasharray="8 4 2 4" />
          <circle cx="60" cy="60" r="42.5" fill="none" stroke="#C87912" strokeWidth="0.6" opacity="0.35" />
          {[15,75,135,195,255,315].map((deg, i) => {
            const rad = (deg * Math.PI) / 180;
            const r = 43.5;
            return (
              <g key={deg} transform={`translate(${gwN(60 + r*Math.cos(rad))} ${gwN(60 + r*Math.sin(rad))}) rotate(${deg})`}>
                <rect x="-4" y="-2" width="8" height="4" fill="none" stroke="#FFB000" strokeWidth="0.7" opacity="0.7" />
                <rect x="-1.5" y="-1" width="3" height="2" fill={i % 2 === 0 ? "#FF9D00" : "#18D5E5"} opacity="0.6" />
              </g>
            );
          })}
        </g>

        {/* mid ring */}
        <g className="gw-mid" style={{ animation: a }}>
          <circle cx="60" cy="60" r="37" fill="none" stroke="#FF6A00" strokeWidth="1.2" opacity="0.35" strokeDasharray="18 6 4 6" />
          {[0,90,180,270].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return <circle key={deg} cx={gwN(60 + 37*Math.cos(rad))} cy={gwN(60 + 37*Math.sin(rad))} r="1.5" fill="#FFC247" opacity="0.7" />;
          })}
        </g>
        <g className="gw-mid-rev" style={{ animation: a }}>
          <circle cx="60" cy="60" r="33" fill="none" stroke="#FFB000" strokeWidth="0.7" opacity="0.3" strokeDasharray="2 6" />
          {[45,135,225,315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return <rect key={deg} x={gwN(60 + 33*Math.cos(rad)-1.5)} y={gwN(60 + 33*Math.sin(rad)-1.5)} width="3" height="3" fill="#FF9D00" opacity="0.55" transform={`rotate(${deg} ${gwN(60 + 33*Math.cos(rad))} ${gwN(60 + 33*Math.sin(rad))})`} />;
          })}
        </g>

        {/* floating fragments */}
        <g className="gw-frags" style={{ animation: a }}>
          {[
            { x: 60, y: 6, w: 2.5, h: 2.5, c: "#FFC247", o: 0.9 },
            { x: 108, y: 38, w: 2, h: 3, c: "#FF9D00", o: 0.7 },
            { x: 102, y: 92, w: 3, h: 1.5, c: "#18D5E5", o: 0.6 },
            { x: 18, y: 88, w: 2, h: 2, c: "#FFB000", o: 0.8 },
            { x: 10, y: 42, w: 1.5, h: 2.5, c: "#FF6A00", o: 0.65 },
          ].map((f, i) => (
            <rect key={i} x={f.x - f.w/2} y={f.y - f.h/2} width={f.w} height={f.h} fill={f.c} opacity={f.o} />
          ))}
        </g>
        <g className="gw-frags2" style={{ animation: a }}>
          {[
            { x: 60, y: 112, s: 2, c: "#FF9D00" },
            { x: 14, y: 60, s: 1.8, c: "#38E8FF" },
            { x: 106, y: 60, s: 1.8, c: "#FFC247" },
            { x: 28, y: 22, s: 1.5, c: "#FFB000" },
            { x: 92, y: 20, s: 2.2, c: "#FF6A00" },
          ].map((f, i) => (
            <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${i * 20})`}>
              <rect x={-f.s/2} y={-f.s/2} width={f.s} height={f.s} fill="none" stroke={f.c} strokeWidth="0.6" opacity="0.8" />
              <circle cx="0" cy="0" r={f.s*0.2} fill={f.c} opacity="0.9" />
            </g>
          ))}
        </g>

        {/* ENERGY CROSS */}
        <g className="gw-beam-h" style={{ animation: a }}>
          <line x1="8" y1="60" x2="112" y2="60" stroke="url(#gw-beam-h)" strokeWidth="2.2" filter="url(#gw-glow-cyan)" />
          <line x1="16" y1="60" x2="104" y2="60" stroke="#38E8FF" strokeWidth="0.6" opacity="0.8" />
          {/* energy ticks on horizontal */}
          {[22,32,42,78,88,98].map((x, i) => (
            <g key={x}>
              <line x1={x} y1={57.5} x2={x} y2={62.5} stroke="#18D5E5" strokeWidth="0.6" opacity={0.5 + (i%2)*0.2} />
              <circle cx={x} cy="60" r="0.7" fill="#A5F3FF" opacity="0.5" />
            </g>
          ))}
        </g>
        <g className="gw-beam-v" style={{ animation: a }}>
          <line x1="60" y1="8" x2="60" y2="112" stroke="url(#gw-beam-v)" strokeWidth="1.8" filter="url(#gw-glow-cyan)" />
          <line x1="60" y1="18" x2="60" y2="102" stroke="#00BFFF" strokeWidth="0.5" opacity="0.7" />
          {[22,32,42,78,88,98].map((y, i) => (
            <g key={y}>
              <line x1={57.8} y1={y} x2={62.2} y2={y} stroke="#168BFF" strokeWidth="0.5" opacity={0.45 + (i%2)*0.2} />
              <circle cx="60" cy={y} r="0.6" fill="#38E8FF" opacity="0.45" />
            </g>
          ))}
        </g>

        {/* central intersection flare */}
        <circle cx="60" cy="60" r="11" fill="url(#gw-core-glow)" className="gw-core-glow" style={{ animation: a }} />
        <circle cx="60" cy="60" r="5" fill="#071318" stroke="#38E8FF" strokeWidth="0.5" opacity="0.9" />

        {/* CENTRAL NUCLEUS */}
        <g className="gw-pulse" style={{ animation: a }}>
          <circle cx="60" cy="60" r="18" fill="url(#gw-core-bg)" stroke="#FF9D00" strokeWidth="1.1" opacity="0.95" />
          <circle cx="60" cy="60" r="18" fill="none" stroke="#FFB000" strokeWidth="0.5" opacity="0.35" filter="url(#gw-glow-soft)" />
        </g>
        <g className="gw-nucleus-ring" style={{ animation: a }}>
          <circle cx="60" cy="60" r="15.5" fill="none" stroke="#FFC247" strokeWidth="0.8" strokeDasharray="10 3 2 3" opacity="0.8" />
          <circle cx="60" cy="60" r="13" fill="none" stroke="#FF9D00" strokeWidth="0.5" opacity="0.45" />
          {[0,60,120,180,240,300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return <line key={deg} x1={gwN(60 + 10*Math.cos(rad))} y1={gwN(60 + 10*Math.sin(rad))} x2={gwN(60 + 15.5*Math.cos(rad))} y2={gwN(60 + 15.5*Math.sin(rad))} stroke="#FFB000" strokeWidth="0.5" opacity="0.35" />;
          })}
        </g>
        <g className="gw-nucleus-ring2" style={{ animation: a }}>
          <circle cx="60" cy="60" r="10.5" fill="none" stroke="#FF6A00" strokeWidth="0.9" strokeDasharray="4 2" opacity="0.7" />
          <circle cx="60" cy="60" r="8.2" fill="none" stroke="#18D5E5" strokeWidth="0.5" opacity="0.45" />
          {[30,90,150,210,270,330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return <circle key={deg} cx={gwN(60 + 10.5*Math.cos(rad))} cy={gwN(60 + 10.5*Math.sin(rad))} r="0.8" fill="#FFC247" opacity="0.7" />;
          })}
        </g>
        {/* core center */}
        <circle cx="60" cy="60" r="6.2" fill="#050a0d" stroke="#38E8FF" strokeWidth="0.7" opacity="0.95" />
        <circle cx="60" cy="60" r="4.2" fill="none" stroke="#FF9D00" strokeWidth="0.5" opacity="0.6" />
        <circle cx="60" cy="60" r="2.4" fill="#A5F3FF" className="gw-core-glow" style={{ animation: a }} filter="url(#gw-glow-cyan)" />
        <circle cx="60" cy="60" r="1.1" fill="#FFFFFF" opacity="0.95" />
      </g>
    </svg>
  );
}

export function UnwrittenLauncher() {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="fixed right-4 bottom-4 z-[60] sm:right-6 sm:bottom-6"
    >
      <motion.div
        animate={reduced ? undefined : { y: [0, -3, 0] }}
        transition={reduced ? undefined : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <Link
          href="/omniverse/core"
          aria-label="Open Omniverse Core"
          title="Open Omniverse Core"
          onClick={() => { try { sessionStorage.setItem("iea.omniverse.core.activateAudio", "1"); } catch {} }}
          className="gateway-launch group relative inline-flex items-center justify-center rounded-full p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38E8FF]"
        >
          <span className="sr-only">Open Omniverse Core</span>
          <DimensionalGatewayIcon reduced={reduced} />
        </Link>
      </motion.div>
    </motion.div>
  );
}
