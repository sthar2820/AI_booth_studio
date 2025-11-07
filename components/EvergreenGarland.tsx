
import React from 'react';
import type { GarlandData } from '../services/garlandService';

const PINECONE_SCALES = 100;

interface EvergreenGarlandProps {
  data: GarlandData;
}

// Helper component to render a list of ornaments
const OrnamentLayer: React.FC<{ ornaments: GarlandData['ornamentData'] }> = ({ ornaments }) => (
  <>
    {ornaments.map(({ x, y, scale, color }, i) => (
      <g key={i} transform={`translate(${x},${y}) scale(${scale})`}>
        {/* Ornament cap */}
        <rect x="-3" y="-18" width="6" height="4" fill="#8b7355" rx="1" />
        <line x1="0" y1="-18" x2="0" y2="-24" stroke="#8b7355" strokeWidth="1.5" />
        {/* Metallic sphere with enhanced lighting */}
        <circle cx="0" cy="0" r="16" fill={`url(#${color}Grad)`} filter="url(#shadow)" opacity="0.85" />
        {/* Reflected light on bottom right */}
        <ellipse cx="6" cy="7" rx="4" ry="5" fill="white" opacity="0.15" />
        {/* Main catchlight - bright spot top left */}
        <ellipse cx="-5" cy="-6" rx="5" ry="7" fill="white" opacity="0.65" filter="url(#ornamentShine)" />
        {/* Four-pointed star sparkle */}
        <use href="#fourPointStar" transform="translate(-5, -6) scale(0.7)" opacity="0.9" />
        <use href="#fourPointStar" transform="translate(-5, -6) scale(0.5)" opacity="1" />
      </g>
    ))}
  </>
);

// Helper component to render a list of pinecones
const ConeLayer: React.FC<{ cones: GarlandData['coneData'] }> = ({ cones }) => (
  <>
    {cones.map((c, i) => (
      <use key={i} href="#cone" transform={c.transform} opacity={c.opacity} />
    ))}
  </>
);

const EvergreenGarland: React.FC<EvergreenGarlandProps> = ({ data }) => {
  const { branchData, coneData, ornamentData, boughPaths } = data;

  // Split needles for 3D layering effect
  const needleMidpoint = Math.floor(branchData.length / 2);
  const needlesBack = branchData.slice(0, needleMidpoint);
  const needlesFront = branchData.slice(needleMidpoint);

  // Split decorations for layering: 30% behind the front needles, 70% on top
  const coneSplitIndex = Math.floor(coneData.length * 0.3);
  const conesBack = coneData.slice(0, coneSplitIndex);
  const conesFront = coneData.slice(coneSplitIndex);

  const ornamentSplitIndex = Math.floor(ornamentData.length * 0.3);
  const ornamentsBack = ornamentData.slice(0, ornamentSplitIndex);
  const ornamentsFront = ornamentData.slice(ornamentSplitIndex);

  return (
    <div className="absolute inset-0 pointer-events-none z-10" aria-hidden="true">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="goldGrad" cx="35%" cy="35%">
            <stop offset="0%" stopColor="#fffef0" />
            <stop offset="15%" stopColor="#fff4b0" />
            <stop offset="40%" stopColor="#ffd700" />
            <stop offset="75%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#8b6914" />
          </radialGradient>

          <radialGradient id="silverGrad" cx="35%" cy="35%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="15%" stopColor="#f5f5f5" />
            <stop offset="40%" stopColor="#d3d3d3" />
            <stop offset="75%" stopColor="#a9a9a9" />
            <stop offset="100%" stopColor="#6b6b6b" />
          </radialGradient>

          <radialGradient id="redGrad" cx="35%" cy="35%">
            <stop offset="0%" stopColor="#ffb3b3" />
            <stop offset="15%" stopColor="#ff6b6b" />
            <stop offset="40%" stopColor="#dc143c" />
            <stop offset="75%" stopColor="#a01010" />
            <stop offset="100%" stopColor="#660000" />
          </radialGradient>

          <radialGradient id="purpleGrad" cx="35%" cy="35%">
            <stop offset="0%" stopColor="#f0d8ff" />
            <stop offset="15%" stopColor="#d8b0ff" />
            <stop offset="40%" stopColor="#9370db" />
            <stop offset="75%" stopColor="#6a0dad" />
            <stop offset="100%" stopColor="#4b0082" />
          </radialGradient>
          
          <radialGradient id="blueGrad" cx="35%" cy="35%">
            <stop offset="0%" stopColor="#e6f7ff" />
            <stop offset="15%" stopColor="#b3e0ff" />
            <stop offset="40%" stopColor="#4da6ff" />
            <stop offset="75%" stopColor="#005c99" />
            <stop offset="100%" stopColor="#003366" />
          </radialGradient>

          <radialGradient id="greenGrad" cx="35%" cy="35%">
            <stop offset="0%" stopColor="#e6f2e6" />
            <stop offset="15%" stopColor="#a4cda4" />
            <stop offset="40%" stopColor="#478c47" />
            <stop offset="75%" stopColor="#225322" />
            <stop offset="100%" stopColor="#112a11" />
          </radialGradient>

          <radialGradient id="whiteGrad" cx="35%" cy="35%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="15%" stopColor="#fafafa" />
            <stop offset="40%" stopColor="#e0e0e0" />
            <stop offset="75%" stopColor="#c0c0c0" />
            <stop offset="100%" stopColor="#a0a0a0" />
          </radialGradient>

          <path id="fourPointStar" d="M0,-8 L-1.5,-2 L-8,0 L-1.5,2 L0,8 L1.5,2 L8,0 L1.5,-2 Z" fill="white" />

          <filter id="ornamentShine">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" />
            <feOffset dx="1" dy="1" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="soft"><feGaussianBlur stdDeviation="0.6" /></filter>
          <filter id="shadow"><feDropShadow dx="2" dy="3" stdDeviation="3" floodOpacity="0.4" /></filter>
          <filter id="glow"><feGaussianBlur stdDeviation="5" result="glow" /><feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge></filter>

          <linearGradient id="needleLight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2d5016" stopOpacity="1" />
            <stop offset="50%" stopColor="#4a7c2a" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#3a681f" stopOpacity="0.85" />
          </linearGradient>

          <path id="needle" d="M0,0 C15,-1.5 35,-1.5 50,0 C35,1.5 15,1.5 0,0 Z" fill="url(#needleLight)" filter="url(#soft)" />

          {/* PRECOMPUTED KITE SCALES (cached for performance) */}
          <g id="scale-kite-0">
            <polygon points="0,0 -4,8 0,14 4,8" fill="#6b4a2b" filter="url(#shadow)" />
          </g>
          <g id="scale-kite-1">
            <polygon points="0,0 -4,8 0,14 4,8" fill="#5a3820" filter="url(#shadow)" />
          </g>
          <g id="scale-kite-2">
            <polygon points="0,0 -4,8 0,14 4,8" fill="#7b5a3b" filter="url(#shadow)" />
          </g>

          {/* REALISTIC OPEN PINECONE: Blooming Spiral of Kite Scales */}
          <g id="cone">
            {Array.from({ length: PINECONE_SCALES }, (_, i) => {
              const goldenAngle = 137.508; // degrees
              const t = i / (PINECONE_SCALES - 1); // Normalized from 0 to 1
              const angle = i * goldenAngle;
              const shapeFactor = Math.sin(t * Math.PI);
              const spiralRadius = shapeFactor * 22;
              const x = spiralRadius * Math.cos(angle * Math.PI / 180);
              const y = spiralRadius * Math.sin(angle * Math.PI / 180) * 1.8 - t * 60; // drop down + stretch
              const openness = Math.pow(shapeFactor, 0.5) * 85;
              const tiltX = Math.sin(openness * Math.PI / 180) * 8; // lift away from center
              const tiltY = -Math.cos(openness * Math.PI / 180) * 4; // slight upward curl
              const scaleSize = 0.3 + shapeFactor * 1.3;
              const jitter = (Math.random() - 0.5) * 15;
              const variant = i % 3;

              return (
                <use
                  key={i}
                  href={`#scale-kite-${variant}`}
                  transform={`
                    translate(${x + tiltX}, ${y + tiltY - 15})
                    rotate(${angle + 90 + openness * 0.5 + jitter})
                    scale(${scaleSize})
                  `}
                  opacity="0.96"
                  style={{ filter: t > 0.7 ? 'brightness(0.95)' : '' }} // subtle shadow on lower scales
                />
              );
            })}
          </g>

          <g id="branch">
            {Array.from({ length: 14 }, (_, i) => (
              <use
                key={i}
                href="#needle"
                transform={`translate(${i * 5 + (Math.random() - 0.5) * 6}, ${(Math.random() - 0.5) * 8}) rotate(${(Math.random() - 0.5) * 90}) scale(${0.7 + Math.random() * 0.6})`}
              />
            ))}
          </g>
        </defs>

        {/* --- RENDER LAYERS --- */}
        
        {/* Layer 0: Boughs (the thick branches) */}
        <g id="boughs">{boughPaths.map((d, i) => <path key={i} d={d} stroke="#3d2817" strokeWidth="7" strokeLinecap="round" fill="none" filter="url(#soft)" />)}</g>
        
        {/* Layer 1: Back layer of needles */}
        <g id="needles-back">{needlesBack.map((b, i) => <use key={i} href="#branch" transform={b.transform} opacity={b.opacity} />)}</g>
        
        {/* Layer 2: 30% of decorations, nestled inside the garland */}
        <g id="cones-back"><ConeLayer cones={conesBack} /></g>
        <g id="ornaments-back"><OrnamentLayer ornaments={ornamentsBack} /></g>

        {/* Layer 3: Front layer of needles */}
        <g id="needles-front">{needlesFront.map((b, i) => <use key={i} href="#branch" transform={b.transform} opacity={b.opacity} />)}</g>

        {/* Layer 4: 70% of decorations, sitting on top */}
        <g id="cones-front"><ConeLayer cones={conesFront} /></g>
        <g id="ornaments-front"><OrnamentLayer ornaments={ornamentsFront} /></g>
        
      </svg>
    </div>
  );
};

export default EvergreenGarland;
