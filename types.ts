// MediaPipe Type Definitions (simplified for global access)

export interface Results {
  multiFaceLandmarks: Array<Array<{ x: number; y: number; z: number }>>;
  image: HTMLCanvasElement;
}

export interface FaceMeshOptions {
  locateFile?: (file: string) => string;
  maxNumFaces?: number;
  refineLandmarks?: boolean;
  minDetectionConfidence?: number;
  minTrackingConfidence?: number;
}

export declare class FaceMesh {
  constructor(options?: FaceMeshOptions);
  setOptions(options: FaceMeshOptions): void;
  onResults(callback: (results: Results) => void): void;
  send(inputs: { image: HTMLVideoElement | HTMLCanvasElement }): Promise<void>;
  close(): Promise<void>;
}

export declare class Camera {
  constructor(videoElement: HTMLVideoElement, options: {
    onFrame: () => Promise<void>;
    width?: number;
    height?: number;
  });
  start(): Promise<void>;
  stop(): Promise<void>;
}

// Extend Window to include MediaPipe globals
declare global {
  interface Window {
    FaceMesh: typeof FaceMesh;
    Camera: typeof Camera;
  }
}

// Game Types
export enum Direction {
  CENTER = 'CENTER',
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
  UNKNOWN = 'UNKNOWN'
}

export enum GameState {
  LOADING = 'LOADING',
  MENU = 'MENU',
  WAITING_FOR_CENTER = 'WAITING_FOR_CENTER',
  COUNTDOWN = 'COUNTDOWN',
  CHALLENGE_DISPLAY = 'CHALLENGE_DISPLAY',
  JUDGEMENT = 'JUDGEMENT',
  RESULT = 'RESULT',
  GAME_OVER = 'GAME_OVER'
}