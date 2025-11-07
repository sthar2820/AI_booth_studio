import React, { useState, useEffect, useRef } from 'react';
import { WINTER_SPINNING_WHEEL_PROMPTS } from '../constants';
import './SpinningWheel.css';

interface SpinningWheelProps {
  onPromptSelected: (prompt: string) => void;
}

const SpinningWheel: React.FC<SpinningWheelProps> = ({ onPromptSelected }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [displayedPrompt, setDisplayedPrompt] = useState("Click spin to get your random holiday card scene.");
  const spinInterval = useRef<number | null>(null);

  const startSpin = () => {
    if (isSpinning) return;
    
    setIsSpinning(true);

    const finalPrompt = WINTER_SPINNING_WHEEL_PROMPTS[Math.floor(Math.random() * WINTER_SPINNING_WHEEL_PROMPTS.length)];

    // Start rapidly cycling through prompts for a visual effect
    spinInterval.current = window.setInterval(() => {
      const randomIndex = Math.floor(Math.random() * WINTER_SPINNING_WHEEL_PROMPTS.length);
      setDisplayedPrompt(WINTER_SPINNING_WHEEL_PROMPTS[randomIndex]);
    }, 100);

    // Set a timeout to stop the spinning and reveal the final result
    setTimeout(() => {
      if (spinInterval.current) {
        clearInterval(spinInterval.current);
        spinInterval.current = null;
      }
      setIsSpinning(false);
      setDisplayedPrompt(finalPrompt);
      onPromptSelected(finalPrompt);
    }, 4000); // Spin for 4 seconds
  };

  // Cleanup interval on component unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (spinInterval.current) {
        clearInterval(spinInterval.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-gray-800/70 backdrop-blur-sm rounded-lg shadow-2xl w-full text-center">
      <h2 className="text-2xl font-bold mb-4 text-shadow">
        Spin for a Holiday Surprise!
      </h2>
      
      <button
        onClick={startSpin}
        disabled={isSpinning}
        className="prompt-spinner-container"
        aria-label={isSpinning ? "Spinning for a holiday scene" : "Click to spin for a random holiday scene"}
      >
        <div className="prompt-display-box">
          <p 
            key={displayedPrompt} 
            className={`prompt-text ${isSpinning ? 'spinning' : 'settled'}`}
          >
            {displayedPrompt}
          </p>
        </div>
      </button>
    </div>
  );
};

export default SpinningWheel;