import React, { useState, useEffect, useMemo } from 'react';
import { generateSnowflakeDesigns } from '../services/garlandService';

const NUM_SNOWFLAKES = 80;
const VIEW_W = 1920;
const VIEW_H = 1080;

interface FallingSnowflakesProps {
  landingSpots: { x: number; y: number }[];
}

interface SnowflakeState {
  id: number;
  style: React.CSSProperties;
  designIndex: number;
}

const FallingSnowflakes: React.FC<FallingSnowflakesProps> = ({ landingSpots }) => {
  const [snowflakes, setSnowflakes] = useState<SnowflakeState[]>([]);
  const designs = useMemo(() => generateSnowflakeDesigns(), []);

  useEffect(() => {
    if (landingSpots.length === 0 || designs.length === 0) return;

    const newSnowflakes: SnowflakeState[] = [];
    for (let i = 0; i < NUM_SNOWFLAKES; i++) {
      const landingSpot = landingSpots[Math.floor(Math.random() * landingSpots.length)];
      
      // SET X TO FALL STRAIGHT DOWN
      const endX = landingSpot.x;
      const startX = endX;
      const startY = -50;
      const endY = landingSpot.y;
      
      // REDUCE SCALE BY 400%
      const scale = 0.125 + Math.random() * 0.2; // (0.5 / 4) + Math.random() * (0.8 / 4)
      const fallDuration = 8 + Math.random() * 17;
      const delay = Math.random() * 10;
      const stickDuration = 3 + Math.random() * 4;
      const meltDuration = 1.5 + Math.random() * 1.5;
      
      const meltDelay = delay + fallDuration + stickDuration;
      
      // REMOVE ROTATION FOR STRAIGHT FALL
      const constantRot = Math.random() * 360;
      
      const newSnowflake: SnowflakeState = {
        id: i,
        designIndex: i % designs.length,
        style: {
          '--start-x': `${startX}px`,
          '--start-y': `${startY}px`,
          '--end-x': `${endX}px`,
          '--end-y': `${endY}px`,
          '--start-rot': `${constantRot}deg`,
          '--end-rot': `${constantRot}deg`,
          '--scale': scale,
          animationDuration: `${fallDuration}s, ${meltDuration}s`,
          animationDelay: `${delay}s, ${meltDelay}s`,
        } as React.CSSProperties,
      };
      newSnowflakes.push(newSnowflake);
    }

    setSnowflakes(newSnowflakes);

    // This component is designed to run its animation once and then be removed
    // when the user navigates away, so we don't need complex cleanup logic.
  }, [landingSpots, designs]);

  if (snowflakes.length === 0) {
    return null;
  }

  return (
    <div className="falling-snowflake-container" aria-hidden="true">
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {designs.map((d, i) => (
            <g key={i} id={`snowflake-design-${i}`}>
              {Array.from({ length: 6 }).map((_, j) => (
                <path key={j} d={d} transform={`rotate(${j * 60})`} />
              ))}
            </g>
          ))}
        </defs>

        {snowflakes.map(flake => (
          <g key={flake.id} className="falling-snowflake" style={flake.style}>
            <g>
                <use href={`#snowflake-design-${flake.designIndex}`} />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
};

export default FallingSnowflakes;
