import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Theme } from '../types';
import { editImageWithGemini } from '../services/geminiService';
import { ContentModerator } from '../services/promptReviewService';
import { HandGestureDetector } from '../services/handGestureService';
import { PROFESSIONAL_HEADSHOT_PROMPT, PRESET_PROMPTS, WINTER_SPINNING_WHEEL_PROMPTS } from '../constants';
import { CameraIcon } from './icons/CameraIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { RetakeIcon } from './icons/RetakeIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { TrashIcon } from './icons/TrashIcon';
import { HandIcon } from './icons/HandIcon';
import SpinningWheel from './SpinningWheel';

type CameraState = 'initial' | 'loading' | 'selection' | 'ready_to_start' | 'ready' | 'error';

const MIN_PROMPT_LENGTH = 5;

// Instantiate the moderator once outside the component for performance.
const moderator = new ContentModerator();

interface CaptureAndEditScreenProps {
  theme: Theme;
  onStartOver: () => void;
}

const CaptureAndEditScreen: React.FC<CaptureAndEditScreenProps> = ({ theme, onStartOver }) => {
  // Component State
  const [cameraState, setCameraState] = useState<CameraState>('initial');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [promptError, setPromptError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [gestureMode, setGestureMode] = useState(false);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraContainerRef = useRef<HTMLDivElement>(null);
  const resultContainerRef = useRef<HTMLDivElement>(null);
  const gestureDetectorRef = useRef<HandGestureDetector | null>(null);

  const isHolidayMode = theme === Theme.WINTER_HOLIDAY;
  
  // --- Effects ---

  // Input Validation
  useEffect(() => {
    if (prompt.trim().length > 0 && prompt.trim().length < MIN_PROMPT_LENGTH) {
        setPromptError(`Prompt must be at least ${MIN_PROMPT_LENGTH} characters long.`);
    } else {
        setPromptError(null);
    }
  }, [prompt]);

  // --- API & Core Logic ---

  const handleEditRequest = useCallback(async (currentPrompt: string, imageToEdit: string) => {
    setIsGenerating(true);
    setErrorMessage(null);
    setEditedImage(null);
    
    let finalPromptForApi = currentPrompt;
    if (theme === Theme.WINTER_HOLIDAY) {
      const styleWrapper = ", professional DSLR photo, great lighting. Corporate offsite event, without anyone else in the background. Remagine the pose and clothing, do not change the person's face.";
      finalPromptForApi = currentPrompt + styleWrapper;
    }

    // Prompt review step using the new moderation engine
    const moderationResult = moderator.moderate(finalPromptForApi);
    if (moderationResult.blocked) {
      setErrorMessage("Your prompt was blocked for violating the content policy. Please try a different prompt.");
      setIsGenerating(false);
      return; // Stop execution
    }

    try {
      const result = await editImageWithGemini(imageToEdit, finalPromptForApi);
      setEditedImage(result);
      setGalleryImages(prev => {
        const filtered = prev.filter(img => img !== result);
        return [result, ...filtered];
      });

    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setErrorMessage(message);
    } finally {
      setIsGenerating(false);
    }
  }, [theme]);

  // --- Camera Management ---

  const cleanupCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async (deviceId: string) => {
    if (streamRef.current) {
      cleanupCamera();
    }
    setCameraState('loading');
    setErrorMessage(null);

    const video = videoRef.current;
    if (!video) {
        setErrorMessage("Video element not ready. Please refresh the page.");
        setCameraState('error');
        return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: deviceId ? { exact: deviceId } : undefined, width: 1280, height: 720 }
      });
      streamRef.current = stream;

      const selfTestTimeout = setTimeout(() => {
        if (videoRef.current && videoRef.current.readyState < 2) { 
          console.warn("Camera self-test warning: Stream not initiated in time.");
          setErrorMessage("The camera is taking a long time to start. Please check if it's in use by another application or try selecting a different camera.");
        }
      }, 5000);

      const onMetadataLoaded = () => {
        clearTimeout(selfTestTimeout);
        setCameraState('ready');
        video.removeEventListener('loadedmetadata', onMetadataLoaded);
      };
      video.addEventListener('loadedmetadata', onMetadataLoaded);

      video.srcObject = stream;

    } catch (err) {
      console.error("Error starting camera:", err);
      let message = "Could not access the camera. Please check permissions.";
      if (err instanceof Error) {
        if (err.name === "NotAllowedError") message = "Camera permission denied.";
        else if (err.name === "NotFoundError") message = "Selected camera not found.";
        else if (err.name === "NotReadableError") message = "Camera is already in use.";
      }
      setErrorMessage(message);
      setCameraState('error');
    }
  }, [cleanupCamera]);

  const discoverCameras = useCallback(async () => {
    setCameraState('loading');
    setErrorMessage(null);
    try {
      await navigator.mediaDevices.getUserMedia({ video: true }).then(s => s.getTracks().forEach(t => t.stop()));
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = allDevices.filter(d => d.kind === 'videoinput');
      
      if (videoDevices.length === 0) {
        throw new Error("No video input devices found.");
      }
      
      setDevices(videoDevices);
      const firstDeviceId = videoDevices[0].deviceId;
      setSelectedDeviceId(firstDeviceId);

      if (videoDevices.length > 1) {
        setCameraState('selection');
      } else {
        setCameraState('ready_to_start');
      }
    } catch (err) {
      console.error("Error discovering cameras:", err);
      let message = "Could not initialize camera. Please grant permission and try again.";
      if (err instanceof Error && err.name === 'NotAllowedError') {
        message = "Camera permission is required to use this app. Please enable it in your browser settings.";
      }
      setErrorMessage(message);
      setCameraState('error');
    }
  }, []);

  useEffect(() => {
    discoverCameras();
    return cleanupCamera;
  }, [discoverCameras, cleanupCamera]);

  useEffect(() => {
    if (cameraState === 'ready_to_start' && selectedDeviceId) {
        startCamera(selectedDeviceId);
    }
  }, [cameraState, selectedDeviceId, startCamera]);


  // --- Image Capture Flow ---
  
  const handleImageCapture = useCallback((imageData: string, promptForCapture: string) => {
    setCapturedImage(imageData);
    const finalPrompt = isHolidayMode ? promptForCapture : PROFESSIONAL_HEADSHOT_PROMPT;
    setPrompt(finalPrompt);
    handleEditRequest(finalPrompt, imageData);
  }, [isHolidayMode, handleEditRequest]);
  

  const captureImage = useCallback((promptForCapture: string) => {
    if (videoRef.current && canvasRef.current && videoRef.current.readyState >= 3) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL('image/jpeg');
        handleImageCapture(imageData, promptForCapture);
      }
    } else {
      console.error("Failed to capture: video source not ready.");
      setErrorMessage("Could not capture image. The camera may not be ready.");
      setCameraState('error');
    }
  }, [handleImageCapture]);

  // Start countdown triggered by gesture detection
  const startCountdownFromGesture = useCallback(() => {
    if (cameraState !== 'ready' || countdown !== null) {
      console.log('Cannot start countdown - camera not ready or countdown already active');
      return;
    }

    console.log(' Starting 8-second countdown from gesture!');
    
    let promptToUse: string;
    if (isHolidayMode) {
      const randomIndex = Math.floor(Math.random() * WINTER_SPINNING_WHEEL_PROMPTS.length);
      promptToUse = WINTER_SPINNING_WHEEL_PROMPTS[randomIndex];
    } else {
      promptToUse = PROFESSIONAL_HEADSHOT_PROMPT;
    }

    document.body.classList.add('countdown-active');
    setCountdown(8);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          captureImage(promptToUse);
          setCountdown(null);
          document.body.classList.remove('countdown-active');
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  }, [cameraState, countdown, isHolidayMode, captureImage]);

  // Initialize gesture detector when camera is ready
  useEffect(() => {
    const initGestureDetector = async () => {
      console.log('🔍 initGestureDetector - cameraState:', cameraState, 'videoRef:', !!videoRef.current, 'gestureDetectorRef:', !!gestureDetectorRef.current);
      
      if (cameraState === 'ready' && videoRef.current && !gestureDetectorRef.current) {
        console.log('🚀 Attempting to initialize gesture detector...');
        try {
          const detector = new HandGestureDetector({
            onGestureDetected: () => {
              console.log('🎯 Gesture detected callback fired!');
              console.log('Current state - capturedImage:', !!capturedImage, 'countdown:', countdown);
              
              // Start 8-second countdown when open palm is detected
              if (!capturedImage && !countdown) {
                console.log('✅ Starting countdown from gesture!');
                startCountdownFromGesture();
              } else {
                console.log('⚠️ Cannot start countdown - capturedImage exists or countdown active');
              }
            },
            confidenceThreshold: 0.7,
            cooldownMs: 3000, // 3 seconds between captures
          });

          console.log('📡 Calling detector.initialize()...');
          await detector.initialize(videoRef.current);
          
          gestureDetectorRef.current = detector;
          console.log('✅ Gesture detector initialized and stored in ref:', gestureDetectorRef.current);

          // Auto-start if gesture mode was enabled
          if (gestureMode) {
            console.log('🔄 Auto-starting gesture mode (was already enabled)');
            detector.start();
          }
        } catch (error) {
          console.error('❌ Failed to initialize gesture detector:', error);
          console.error('Error details:', error instanceof Error ? error.message : error);
        }
      }
    };

    initGestureDetector();

    return () => {
      if (gestureDetectorRef.current) {
        console.log('🧹 Cleaning up gesture detector');
        gestureDetectorRef.current.cleanup();
        gestureDetectorRef.current = null;
      }
    };
  }, [cameraState, capturedImage, countdown, isHolidayMode, startCountdownFromGesture, gestureMode]);

  // Toggle gesture detection
  const toggleGestureMode = useCallback(async () => {
    console.log('');
    console.log('🔘 ============ toggleGestureMode CLICKED ============');
    console.log('Current gestureMode:', gestureMode);
    console.log('gestureDetectorRef.current exists?', !!gestureDetectorRef.current);
    console.log('cameraState:', cameraState);
    console.log('videoRef.current exists?', !!videoRef.current);
    
    // If detector doesn't exist yet, create it now
    if (!gestureDetectorRef.current) {
      if (cameraState !== 'ready' || !videoRef.current) {
        console.warn('⚠️ Camera not ready yet - cameraState:', cameraState, 'videoRef:', !!videoRef.current);
        return;
      }

      console.log('🚀 Creating gesture detector for first time...');
      try {
        const detector = new HandGestureDetector({
          onGestureDetected: () => {
            console.log('🎯 Gesture detected callback fired!');
            if (!capturedImage && !countdown) {
              console.log('✅ Starting countdown from gesture!');
              startCountdownFromGesture();
            }
          },
          confidenceThreshold: 0.7,
          cooldownMs: 3000,
        });

        console.log('📡 Initializing detector...');
        await detector.initialize(videoRef.current);
        gestureDetectorRef.current = detector;
        console.log('✅ Detector created and initialized successfully!');
      } catch (error) {
        console.error('❌ Failed to create/initialize detector:', error);
        return;
      }
    }

    const newGestureMode = !gestureMode;
    console.log('Setting new gesture mode to:', newGestureMode);
    setGestureMode(newGestureMode);

    if (newGestureMode) {
      console.log('▶️ Starting gesture detection...');
      try {
        gestureDetectorRef.current.start();
        console.log('✅ Gesture detection started successfully');
      } catch (error) {
        console.error('❌ Error starting gesture detection:', error);
      }
    } else {
      console.log('⏸️ Stopping gesture detection...');
      try {
        gestureDetectorRef.current.stop();
        console.log('✅ Gesture detection stopped successfully');
      } catch (error) {
        console.error('❌ Error stopping gesture detection:', error);
      }
    }
    console.log('============ toggleGestureMode COMPLETE ============');
    console.log('');
  }, [gestureMode, cameraState, videoRef, capturedImage, countdown, startCountdownFromGesture]);

  const startCountdown = () => {
    if (cameraState !== 'ready' || countdown !== null) return;
  
    let promptToUse: string;
    if (isHolidayMode) {
      const randomIndex = Math.floor(Math.random() * WINTER_SPINNING_WHEEL_PROMPTS.length);
      promptToUse = WINTER_SPINNING_WHEEL_PROMPTS[randomIndex];
    } else {
      promptToUse = PROFESSIONAL_HEADSHOT_PROMPT;
    }
  
    const startTimer = () => {
      document.body.classList.add('countdown-active');
      setCountdown(8);
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev === null || prev <= 1) {
            clearInterval(timer);
            captureImage(promptToUse);
            setCountdown(null);
            document.body.classList.remove('countdown-active');
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    };
  
    // Directly call startTimer without requesting fullscreen
    startTimer();
  };
  
  const handleRetake = () => {
    setCapturedImage(null);
    setEditedImage(null);
    setErrorMessage(null);
    setPrompt('');
    setIsGenerating(false);
  };
  
  // --- UI Event Handlers ---

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && capturedImage && !promptError) {
      handleEditRequest(prompt, capturedImage);
    }
  };
  
  const handlePromptChange = (newPrompt: string) => {
    if (capturedImage && !isGenerating) {
      setPrompt(newPrompt);
      handleEditRequest(newPrompt, capturedImage);
    }
  };

  const handleDownloadImage = (image: string, index: number) => {
    if (!image) return;
    const link = document.createElement('a');
    link.href = image;
    link.download = `ai-photobooth-${Date.now()}-${index}.jpeg`;
    link.click();
  };

  const handleDownloadAll = () => {
    galleryImages.forEach((image, index) => {
      setTimeout(() => {
        handleDownloadImage(image, galleryImages.length - index);
      }, index * 300);
    });
  };

  const handleClearGallery = () => {
    setGalleryImages([]);
    setEditedImage(null);
  };
  
  const handleDeleteImage = (imageToDelete: string) => {
    setGalleryImages(prev => prev.filter(img => img !== imageToDelete));
    if (editedImage === imageToDelete) {
      setEditedImage(null);
    }
  };

  // --- Render Functions ---

  const renderCameraContent = () => {
    const isVideoVisible = cameraState === 'ready' && !capturedImage;
    const showSpinner = cameraState === 'initial' || cameraState === 'loading';
    const showError = cameraState === 'error';
    const showSelection = cameraState === 'selection' && !streamRef.current;

    return (
        <div ref={cameraContainerRef} className="relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-2xl transition-all duration-300">
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover transform scale-x-[-1] transition-opacity duration-300 ${isVideoVisible ? 'opacity-100' : 'opacity-0'}`}
            />

            {capturedImage && (
                <img src={capturedImage} alt="Captured" className="absolute inset-0 w-full h-full object-cover" />
            )}

            {/* Overlays for different states */}
            {showSpinner && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <div className="animate-spin rounded-full h-24 w-24 border-t-4 border-b-4 border-purple-500"></div>
                </div>
            )}
            
            {showError && (
                <div className="absolute inset-0 bg-red-900/50 flex flex-col items-center justify-center p-8 text-center">
                    <div className="bg-black/70 p-6 rounded-lg shadow-lg">
                        <h3 className="font-bold mb-2 text-red-400 text-2xl">Camera Error</h3>
                        <p className="text-lg text-gray-300">{errorMessage}</p>
                    </div>
                </div>
            )}
            
            {showSelection && (
                <div className="absolute inset-0 bg-gray-900/90 flex flex-col items-center justify-center p-4 gap-6">
                    <h2 className="text-3xl font-bold">Select Your Camera</h2>
                    <select
                        value={selectedDeviceId}
                        onChange={(e) => setSelectedDeviceId(e.target.value)}
                        className="bg-gray-700 border border-gray-600 text-white rounded-lg px-6 py-4 w-full max-w-md text-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                        {devices.map((d) => <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${d.deviceId.substring(0,6)}`}</option>)}
                    </select>
                    <button
                        onClick={() => startCamera(selectedDeviceId)}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-8 rounded-lg text-lg"
                    >
                        Start Camera
                    </button>
                </div>
            )}

            {countdown !== null && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/70 text-white rounded-full w-20 h-20 flex items-center justify-center z-50 border-4 border-white shadow-lg">
                    <span className="text-5xl font-bold">{countdown}</span>
                </div>
            )}
        </div>
    );
  };
  
  return (
    <div className="w-full max-w-screen-2xl mx-auto p-4">
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 items-start`}>
        {/* --- LEFT COLUMN: CAPTURE --- */}
        <div className="flex flex-col gap-6 items-center">
          <div className="w-full min-h-[52px]">
            {/* Spacer to align with right column's action buttons */}
          </div>
          {renderCameraContent()}
          <canvas ref={canvasRef} className="hidden" />

          <div className="flex flex-col items-center gap-4 min-h-[160px]">
            {/* Gesture Mode Toggle */}
            {cameraState === 'ready' && !capturedImage && (
              <div className="flex flex-col items-center gap-2">
                <button
                  onClick={toggleGestureMode}
                  className={`px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all ${
                    gestureMode 
                      ? 'bg-green-600 hover:bg-green-700 text-white' 
                      : 'bg-gray-700 hover:bg-gray-600 text-white'
                  }`}
                  aria-label="Toggle Gesture Mode"
                >
                  <HandIcon className="w-5 h-5" />
                  {gestureMode ? '✋ Gesture Mode: ON' : 'Enable Gesture Mode'}
                </button>
                {gestureMode && (
                  <p className="text-sm text-green-400 animate-pulse">
                    Show 5 fingers (open palm) to capture!
                  </p>
                )}
              </div>
            )}
            
            {/* Capture Button or Retake */}
            <button
              onClick={startCountdown}
              disabled={cameraState !== 'ready' || countdown !== null}
              className={`w-28 h-28 bg-white rounded-full items-center justify-center disabled:bg-gray-500 disabled:cursor-not-allowed transition-transform transform hover:scale-110 active:scale-100 ${!capturedImage ? 'flex' : 'hidden'}`}
              aria-label="Take Picture"
            >
              <div className="w-24 h-24 bg-white rounded-full border-8 border-black ring-4 ring-white"></div>
            </button>
            <button onClick={handleRetake} className={`bg-gray-700 hover:bg-gray-600 text-white font-semibold py-4 px-8 rounded-lg items-center gap-3 transition-colors text-lg ${capturedImage ? 'flex' : 'hidden'}`}>
                <RetakeIcon className="w-6 h-6"/>
                Retake Photo
            </button>
          </div>
        </div>

        {/* --- RIGHT COLUMN: EDITOR --- */}
        <div className="flex flex-col gap-6">
          <div className="flex justify-end items-center min-h-[52px]">
            {editedImage && !isGenerating && (
              <button
                onClick={() => handleDownloadImage(editedImage, 0)}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-colors text-base"
              >
                <DownloadIcon className="w-5 h-5"/>
                Download
              </button>
            )}
          </div>
          <div ref={resultContainerRef} className="relative aspect-video bg-gray-800 border-4 border-dashed border-gray-700 rounded-lg flex items-center justify-center p-2 transition-all duration-300">
            {/* Always-on placeholder */}
            <div className="text-center text-gray-500 text-xl">
              <p>Your edited image will appear here.</p>
            </div>

            {/* Image Overlay */}
            {editedImage && (
              <img 
                src={editedImage} 
                alt="Edited" 
                className="absolute inset-0 rounded-lg shadow-lg w-full h-full object-contain bg-gray-800 p-1" 
              />
            )}

            {/* Error Overlay */}
            {errorMessage && !isGenerating && (
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-4 p-8 text-center text-red-400 rounded-lg">
                <h3 className="font-bold text-2xl">Generation Failed</h3>
                <p className="text-lg">{errorMessage}</p>
              </div>
            )}

            {/* Loading Overlay */}
            {isGenerating && (
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-6 text-gray-300 rounded-lg">
                <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-purple-500"></div>
                <p className="text-xl">Generating your masterpiece...</p>
              </div>
            )}
          </div>
          
          <div className={`transition-opacity duration-300 ${galleryImages.length > 0 ? 'opacity-100' : 'opacity-0 invisible'}`}>
            <div className="mt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-semibold text-gray-300">Session Gallery</h3>
                <div className="flex gap-3">
                  <button 
                    onClick={handleDownloadAll}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors text-sm"
                  >
                    <DownloadIcon className="w-4 h-4" /> Download All
                  </button>
                  <button 
                    onClick={handleClearGallery}
                    className="bg-red-700 hover:bg-red-800 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors text-sm"
                  >
                    <TrashIcon className="w-3.5 h-3.5" /> Clear All
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 p-4 bg-gray-800/50 rounded-lg max-h-[40vh] overflow-y-auto">
                {galleryImages.map((image, index) => (
                  <div 
                    key={index} 
                    className="relative group aspect-square rounded-md overflow-hidden cursor-pointer"
                    onClick={() => setEditedImage(image)}
                  >
                    <img 
                      src={image} 
                      alt={`Generated image ${index + 1}`}
                      className={`w-full h-full object-cover transition-all duration-200 ${editedImage === image ? 'ring-4 ring-purple-500' : 'ring-2 ring-transparent group-hover:ring-purple-400'}`}
                    />
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDownloadImage(image, index); }}
                      className="absolute bottom-1 right-1 bg-black/50 hover:bg-black/75 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Download image"
                      title="Download image"
                    >
                      <DownloadIcon className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteImage(image); }}
                      className="absolute top-1 right-1 bg-red-700/70 hover:bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Delete image"
                      title="Delete image"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className={`transition-opacity duration-300 ${capturedImage ? 'opacity-100' : 'opacity-0 invisible'}`}>
             {isHolidayMode ? (
                <div className="flex flex-col gap-4 w-full">
                    <SpinningWheel onPromptSelected={handlePromptChange} />
                    <div className="mt-4">
                        <h3 className="text-xl font-semibold text-gray-300 mb-2">Or choose a scene manually:</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[25vh] overflow-y-auto pr-2 p-2 rounded-lg bg-gray-800/50">
                            {WINTER_SPINNING_WHEEL_PROMPTS.map((p) => (
                                <button
                                    key={p}
                                    onClick={() => handlePromptChange(p)}
                                    disabled={isGenerating}
                                    className={`p-3 rounded-lg text-left text-sm transition-colors duration-200 text-white ${
                                        prompt === p
                                        ? 'bg-purple-600 ring-2 ring-purple-300 shadow-lg'
                                        : 'bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500'
                                    }`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-2">
                  <label htmlFor="prompt-input" className="text-xl font-semibold text-gray-300 mb-2">Describe your edit:</label>
                  <div className="flex gap-3">
                    <input
                      id="prompt-input"
                      type="text"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="e.g., 'Add a retro filter'"
                      className="flex-grow bg-gray-800 border-2 border-gray-700 rounded-lg px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                      disabled={isGenerating}
                    />
                    <button
                      type="submit"
                      className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-8 rounded-lg transition-transform transform hover:scale-105 flex items-center gap-3 disabled:bg-gray-500 disabled:cursor-not-allowed text-lg"
                      disabled={isGenerating || !prompt.trim() || !!promptError}
                    >
                      <SparklesIcon className="w-7 h-7" />
                      <span>Generate</span>
                    </button>
                  </div>
                  {promptError && <p className="text-red-400 text-sm mt-1 ml-1">{promptError}</p>}
                </form>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaptureAndEditScreen;