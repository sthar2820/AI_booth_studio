import React from 'react';
import { Theme } from '../types';

interface ThemeSelectionProps {
  onSelect: (theme: Theme) => void;
}

const ThemeSelection: React.FC<ThemeSelectionProps> = ({ onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-gray-800 rounded-lg shadow-2xl max-w-4xl w-full text-center">
      <h2 className="text-3xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-300 to-white">
        Choose a Theme
      </h2>
      <p className="text-gray-400 mb-8">Select an experience to get started.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {/* Winter Theme */}
        <button
          onClick={() => onSelect(Theme.WINTER_HOLIDAY)}
          className="group relative w-full h-96 bg-cover bg-center rounded-lg overflow-hidden shadow-lg border-2 border-transparent hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-300 snow-effect"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542776575-343d5231a491?q=80&w=2070&auto=format&fit=crop')" }}
        >
          <div className="absolute inset-0 bg-black/50 group-hover:bg-black/40 transition-all duration-300 flex flex-col items-center justify-center p-4">
            <h3 className="text-2xl font-bold text-white drop-shadow-md">❄️ Winter Holiday Theme ❄️</h3>
            <p className="text-blue-200 mt-2 drop-shadow-md">Use AI to take a fun holiday photo!</p>
          </div>
        </button>

        {/* Professional Headshot Theme */}
        <button
          onClick={() => onSelect(Theme.PROFESSIONAL_HEADSHOT)}
          className="group relative w-full h-96 bg-cover bg-center rounded-lg overflow-hidden shadow-lg border-2 border-transparent hover:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all duration-300"
          style={{ backgroundImage: "url('https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Corporate_headshot.jpg/500px-Corporate_headshot.jpg')" }}
        >
          <div className="absolute inset-0 bg-black/50 group-hover:bg-black/40 transition-all duration-300 flex flex-col items-center justify-center p-4">
            <h3 className="text-2xl font-bold text-white drop-shadow-md">Professional Headshot</h3>
            <p className="text-purple-200 mt-2 drop-shadow-md">Create a polished headshot for your profile</p>
          </div>
        </button>
      </div>

    </div>
  );
};

export default ThemeSelection;