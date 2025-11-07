import React, { useMemo } from 'react';

const ChristmasLights: React.FC = () => {
  const lights = useMemo(() => {
    const lightCount = 40;
    const colors = ['#ff5050', '#50a0ff', '#50ff50', '#ffff50', '#ff50ff', '#50ffff'];
    return Array.from({ length: lightCount }).map((_, i) => {
      const side = Math.floor(i / (lightCount / 4));
      const position = (i % (lightCount / 4)) * (100 / (lightCount / 4 -1));
      let style: React.CSSProperties = {};
      
      switch(side) {
        case 0: // Top
          style = { top: '10px', left: `${position}%` };
          break;
        case 1: // Right
          style = { top: `${position}%`, right: '10px' };
          break;
        case 2: // Bottom
          style = { bottom: '10px', right: `${position}%` };
          break;
        case 3: // Left
          style = { bottom: `${position}%`, left: '10px' };
          break;
      }

      return {
        id: i,
        style: {
          ...style,
          backgroundColor: colors[i % colors.length],
          animation: `blink ${1 + Math.random() * 2}s infinite`,
          animationDelay: `${Math.random() * 2}s`,
        }
      };
    });
  }, []);

  return (
    <>
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; box-shadow: 0 0 10px 2px currentColor; }
          50% { opacity: 0.4; box-shadow: none; }
        }
      `}</style>
      <div className="absolute inset-0 pointer-events-none w-full h-full z-20 overflow-hidden">
        {lights.map(light => (
          <div
            key={light.id}
            className="absolute w-3 h-3 rounded-full"
            style={light.style}
          />
        ))}
      </div>
    </>
  );
};

export default ChristmasLights;