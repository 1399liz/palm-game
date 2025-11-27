import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Camera, FaceMesh, Results, Direction, GameState } from './types';
import { detectHeadDirection } from './utils/headDetection';
import { WebcamOverlay } from './components/WebcamOverlay';
import { TIMING } from './constants';

const App: React.FC = () => {
  // Refs for MediaPipe and Game Logic
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const faceMeshRef = useRef<FaceMesh | null>(null);
  const cameraRef = useRef<Camera | null>(null);

  // Game State
  const [gameState, setGameState] = useState<GameState>(GameState.LOADING);
  const [currentDirection, setCurrentDirection] = useState<Direction>(Direction.UNKNOWN);
  const [challengeDirection, setChallengeDirection] = useState<Direction | null>(null);
  const [score, setScore] = useState<number>(0);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [showSlap, setShowSlap] = useState<boolean>(false);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);

  // Use refs for values needed inside closures (animation loops/callbacks) to avoid dependency stale closures
  const directionRef = useRef<Direction>(Direction.UNKNOWN);
  const gameStateRef = useRef<GameState>(GameState.LOADING);

  // Sync state to refs
  useEffect(() => {
    directionRef.current = currentDirection;
  }, [currentDirection]);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  // Handle MediaPipe Results
  const onResults = useCallback((results: Results) => {
    if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
      const landmarks = results.multiFaceLandmarks[0];
      const detectedDir = detectHeadDirection(landmarks);
      setCurrentDirection(detectedDir);
    } else {
      setCurrentDirection(Direction.UNKNOWN);
    }
  }, []);

  // Initialize MediaPipe
  useEffect(() => {
    if (!videoRef.current) return;

    const initFaceMesh = async () => {
      // Create FaceMesh instance
      const faceMesh = new window.FaceMesh({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
        }
      });

      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      faceMesh.onResults(onResults);
      faceMeshRef.current = faceMesh;

      // Initialize Camera
      if (videoRef.current) {
        const camera = new window.Camera(videoRef.current, {
          onFrame: async () => {
            if (videoRef.current && faceMeshRef.current) {
              await faceMeshRef.current.send({ image: videoRef.current });
            }
          },
          width: 1280,
          height: 720
        });
        cameraRef.current = camera;
        await camera.start();
        setIsCameraActive(true);
        
        // Camera started -> Go to Menu
        setGameState(GameState.MENU);
      }
    };

    initFaceMesh();

    return () => {
        cameraRef.current?.stop();
    };
  }, [onResults]);


  // ----------------------------------------------------------------
  // Correct Reactive Game Loop
  // ----------------------------------------------------------------

  // 1. Monitor WAITING_FOR_CENTER
  useEffect(() => {
    if (gameState !== GameState.WAITING_FOR_CENTER) return;

    let timer: ReturnType<typeof setTimeout>;
    // Wait for the user to stabilize at CENTER for 0.8s before starting
    if (currentDirection === Direction.CENTER) {
      timer = setTimeout(() => {
        setGameState(GameState.COUNTDOWN);
      }, 800);
    }
    return () => clearTimeout(timer);
  }, [gameState, currentDirection]);

  // 2. Monitor COUNTDOWN
  useEffect(() => {
    if (gameState !== GameState.COUNTDOWN) return;
    
    const timer = setTimeout(() => {
       const directions = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT];
       const randomDir = directions[Math.floor(Math.random() * directions.length)];
       setChallengeDirection(randomDir);
       setGameState(GameState.CHALLENGE_DISPLAY);
    }, TIMING.COUNTDOWN_DURATION);

    return () => clearTimeout(timer);
  }, [gameState]);

  // 3. Monitor CHALLENGE_DISPLAY -> JUDGEMENT
  useEffect(() => {
    if (gameState !== GameState.CHALLENGE_DISPLAY) return;

    const timer = setTimeout(() => {
      setGameState(GameState.JUDGEMENT);
    }, TIMING.CHALLENGE_DELAY);

    return () => clearTimeout(timer);
  }, [gameState]);

  // 4. Monitor JUDGEMENT -> RESULT
  useEffect(() => {
    if (gameState !== GameState.JUDGEMENT) return;

    const timer = setTimeout(() => {
      // Final Check
      const playerDir = directionRef.current; // Use Ref for most up-to-date value
      
      setGameState(prev => {
        let win = false;
        
        // Determine Win/Loss
        if (playerDir === Direction.CENTER || playerDir === Direction.UNKNOWN) {
          win = false; // Too slow / No movement
        } else if (playerDir === challengeDirection) {
          win = false; // Looked same way
        } else {
          win = true; // Looked different way (Success)
        }

        if (win) {
          setScore(s => s + 1);
          setResultMessage('WIN');
        } else {
          setScore(s => Math.max(0, s - 1));
          setResultMessage('LOSE');
          setShowSlap(true); // Trigger Slap
        }
        
        return GameState.RESULT;
      });
    }, TIMING.JUDGEMENT_WINDOW);

    return () => clearTimeout(timer);
  }, [gameState, challengeDirection]);

  // 5. Monitor RESULT -> WAITING
  useEffect(() => {
    if (gameState !== GameState.RESULT) return;

    const timer = setTimeout(() => {
      setResultMessage(null);
      setChallengeDirection(null);
      setShowSlap(false);
      setGameState(GameState.WAITING_FOR_CENTER);
    }, TIMING.RESULT_DISPLAY);

    return () => clearTimeout(timer);
  }, [gameState]);

  // Exit Handler - Stops Camera and Returns to Menu
  const handleExit = async () => {
    // Stop camera to save resources/privacy
    if (cameraRef.current) {
      await cameraRef.current.stop();
    }
    setIsCameraActive(false);
    setCurrentDirection(Direction.UNKNOWN);

    setScore(0);
    setResultMessage(null);
    setChallengeDirection(null);
    setShowSlap(false);
    setGameState(GameState.MENU);
  };

  // Start Handler - Restarts Camera
  const handleStart = async () => {
    setGameState(GameState.LOADING);
    
    // Restart Camera
    if (cameraRef.current) {
      await cameraRef.current.start();
    }
    setIsCameraActive(true);

    setScore(0);
    setResultMessage(null);
    setChallengeDirection(null);
    setShowSlap(false);
    setGameState(GameState.WAITING_FOR_CENTER);
  };

  return (
    <div className="relative w-screen h-screen bg-gray-900 overflow-hidden flex items-center justify-center">
      {/* Video Feed - Hidden when inactive to prevent frozen frame */}
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover transform -scale-x-100 transition-opacity duration-700 ${isCameraActive ? 'opacity-100' : 'opacity-0'}`}
        playsInline
        muted
        autoPlay
      />
      
      {/* Overlay Canvas (optional) */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none transform -scale-x-100 hidden" />

      {/* Game UI Overlay */}
      <WebcamOverlay
        score={score}
        gameState={gameState}
        currentDirection={currentDirection}
        challengeDirection={challengeDirection}
        resultMessage={resultMessage}
        onExit={handleExit}
        onStart={handleStart}
        showSlap={showSlap}
      />
      
      {gameState === GameState.LOADING && (
         <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-900">
           <div className="text-center">
             <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-yellow-400 mx-auto mb-4"></div>
             <p className="text-white text-xl font-bold">Initializing...</p>
           </div>
         </div>
      )}
    </div>
  );
};

export default App;