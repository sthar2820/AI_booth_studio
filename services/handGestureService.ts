/**
 * Hand Gesture Detection Service using MediaPipe GestureRecognizer
 * Detects when user shows open palm to trigger photo capture
 */

import { GestureRecognizer, FilesetResolver } from '@mediapipe/tasks-vision';

export interface HandGestureConfig {
  onGestureDetected: () => void;
  confidenceThreshold?: number;
  cooldownMs?: number;
}

type GestureResult = {
  categoryName: string;
  score: number;
};

export class HandGestureDetector {
  private videoElement: HTMLVideoElement | null = null;
  private recognizer: GestureRecognizer | null = null;
  private config: HandGestureConfig;
  private lastGestureTime = 0;
  private isEnabled = false;
  private animId: number | null = null;

  private stableWindowSize = 5;
  private stableRequired = 4;
  private window: boolean[] = new Array(this.stableWindowSize).fill(false);
  private windowIdx = 0;
  private frameCounter = 0;

  constructor(config: HandGestureConfig) {
    this.config = { confidenceThreshold: 0.7, cooldownMs: 3000, ...config };
  }

  async initialize(videoElement: HTMLVideoElement): Promise<void> {
    console.log('🎬 Initializing GestureRecognizer');
    this.videoElement = videoElement;

    try {
      const fileset = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm'
      );

      this.recognizer = await GestureRecognizer.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
        },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: this.config.confidenceThreshold,
        minHandPresenceConfidence: this.config.confidenceThreshold,
        minTrackingConfidence: this.config.confidenceThreshold,
      });

      console.log('✅ GestureRecognizer initialized');
    } catch (error) {
      console.error('❌ Failed to initialize:', error);
      throw error;
    }
  }

  start(): void {
    if (!this.videoElement || !this.recognizer) {
      console.error('❌ Not initialized');
      return;
    }
    
    this.isEnabled = true;
    console.log('▶️ Detection started');
    
    const loop = () => {
      if (!this.isEnabled) return;
      try {
        this.processFrame();
      } catch (e) {
        console.error('❌ Frame error:', e);
      }
      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  stop(): void {
    this.isEnabled = false;
    if (this.animId) cancelAnimationFrame(this.animId);
    this.animId = null;
    console.log('⏸️ Detection stopped');
  }

  private processFrame() {
    if (!this.videoElement || !this.recognizer) return;

    const result = this.recognizer.recognizeForVideo(this.videoElement, performance.now());
    const top = this.topGesture(result);

    this.frameCounter++;
    if (this.frameCounter % 30 === 0) {
      console.log('[Gesture]', top?.categoryName || 'none', top?.score?.toFixed(2) ?? '-');
    }

    const isOpenPalm = top && top.categoryName === 'Open_Palm' && top.score >= (this.config.confidenceThreshold ?? 0.7);

    this.window[this.windowIdx] = !!isOpenPalm;
    this.windowIdx = (this.windowIdx + 1) % this.stableWindowSize;

    const stableCount = this.window.reduce((sum, val) => sum + (val ? 1 : 0), 0);
    if (stableCount >= this.stableRequired) {
      this.triggerGesture();
    }
  }

  private topGesture(result: any): GestureResult | null {
    const gesture = result?.gestures?.[0]?.[0];
    if (!gesture) return null;
    return { categoryName: gesture.categoryName, score: gesture.score };
  }

  private triggerGesture() {
    const now = Date.now();
    if (now - this.lastGestureTime < (this.config.cooldownMs ?? 3000)) return;
    
    this.lastGestureTime = now;
    this.window.fill(false);
    
    console.log('✋🎯 Open_Palm detected!');
    this.config.onGestureDetected();
  }

  cleanup(): void {
    this.stop();
    if (this.recognizer) this.recognizer.close();
    this.recognizer = null;
    this.videoElement = null;
  }
}
