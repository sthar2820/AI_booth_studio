import React, { useState, useCallback, useEffect } from 'react';
import { AppState, Theme } from './types';
import ThemeSelection from './components/ThemeSelection';
import ChristmasLights from './components/ChristmasLights';
import CaptureAndEditScreen from './components/CaptureAndEditScreen';
import { RetakeIcon } from './components/icons/RetakeIcon';
import Snowfall from './components/Snowfall';
import EvergreenGarland from './components/EvergreenGarland';
import { generateGarlandData } from './services/garlandService';
import type { GarlandData } from './services/garlandService';
import FallingSnowflakes from './components/FallingSnowflakes';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.THEME_SELECTION);
  const [selectedTheme, setSelectedTheme] = useState<Theme | null>(null);
  const [garlandData, setGarlandData] = useState<GarlandData | null>(null);

  const handleThemeSelect = (theme: Theme) => {
    setSelectedTheme(theme);
    setAppState(AppState.CAPTURE_EDIT);
    if (theme === Theme.WINTER_HOLIDAY && !garlandData) {
      setGarlandData(generateGarlandData());
    }
  };
  
  const handleStartOver = () => {
    setSelectedTheme(null);
    setAppState(AppState.THEME_SELECTION);
    setGarlandData(null);
  };


  const renderContent = () => {
    switch (appState) {
      case AppState.THEME_SELECTION:
        return <ThemeSelection onSelect={handleThemeSelect} />;
      case AppState.CAPTURE_EDIT:
        if (selectedTheme !== null) {
          return <CaptureAndEditScreen theme={selectedTheme} onStartOver={handleStartOver} />;
        }
        // Fallback in case theme is null
        return <ThemeSelection onSelect={handleThemeSelect} />;
      default:
         return <ThemeSelection onSelect={handleThemeSelect} />;
    }
  };

  const isHolidayMode = appState === AppState.CAPTURE_EDIT && selectedTheme === Theme.WINTER_HOLIDAY;

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col items-center p-4 overflow-hidden relative">
      {/* Conditionally render theme decorations */}
      {isHolidayMode && garlandData && (
        <>
          <Snowfall />
          <EvergreenGarland data={garlandData} />
          <FallingSnowflakes landingSpots={garlandData.snowflakeLandingSpots} />
          <ChristmasLights />
        </>
      )}

      <header className="w-full max-w-7xl mx-auto mb-6 z-10 flex justify-center items-center gap-8 px-4">
        {/* Sign */}
        {isHolidayMode ? (
          <div className="relative shadow-lg text-center my-4 golden-metallic-sign">
            <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-800 to-orange-600">
              Holiday Photo Booth
            </h1>
            <p className="mt-4 text-3xl italic text-yellow-100">
              Reimagine with AI
            </p>
          </div>
        ) : (
          <div className="relative shadow-lg text-center my-4 metallic-sign">
            <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-blue-200">
              AI Photo Booth
            </h1>
            <p className="text-gray-300 mt-2 text-lg">
              Take a photo and transform it with AI
            </p>
          </div>
        )}


        {/* Start Over Button */}
        {appState === AppState.CAPTURE_EDIT && (
           <button onClick={handleStartOver} className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-colors self-center">
              <RetakeIcon className="w-5 h-5" />
              Start Over
          </button>
        )}
      </header>
      
      <div className="relative w-full flex-grow flex items-start justify-center">
        <main className="w-full h-full flex items-start justify-center z-10">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;