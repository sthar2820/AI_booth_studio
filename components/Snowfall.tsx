import React from 'react';

const Snowfall: React.FC = () => {
  // This component renders empty divs that are styled by CSS in index.html
  // to create a highly performant, multi-layered snow effect using box-shadows.
  // This avoids rendering hundreds of individual DOM/SVG elements.
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <div className="snow-layer-perf layer-1-perf"></div>
      <div className="snow-layer-perf layer-2-perf"></div>
      <div className="snow-layer-perf layer-3-perf"></div>
      <div className="snow-blur-overlay"></div>
    </div>
  );
};

export default Snowfall;