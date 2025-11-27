import React from 'react';
import { Direction, GameState } from '../types';
import { DIRECTION_EMOJIS } from '../constants';

interface WebcamOverlayProps {
  score: number;
  gameState: GameState;
  currentDirection: Direction;
  challengeDirection: Direction | null;
  resultMessage: string | null;
  onExit: () => void;
  onStart: () => void;
  showSlap: boolean;
}

export const WebcamOverlay: React.FC<WebcamOverlayProps> = ({
  score,
  gameState,
  currentDirection,
  challengeDirection,
  resultMessage,
  onExit,
  onStart,
  showSlap
}) => {
  const isWinning = resultMessage === 'WIN';
  
  // Determine animation class for the Hand
  const getHandAnimationClass = (dir: Direction) => {
    switch (dir) {
      case Direction.UP: return 'animate-thrust-up';
      case Direction.DOWN: return 'animate-thrust-down';
      case Direction.LEFT: return 'animate-thrust-left';
      case Direction.RIGHT: return 'animate-thrust-right';
      default: return '';
    }
  };

  return (
    <div className={`absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-20 ${showSlap ? 'animate-shake' : ''}`}>
      
      {/* Slap Overlay Effect */}
      {showSlap && (
        <div className="absolute inset-0 flex items-center justify-center z-50 overflow-hidden bg-red-500/20 mix-blend-overlay pointer-events-none">
           <div className="text-[20rem] animate-slap drop-shadow-2xl filter brightness-75 contrast-125">
             👋
           </div>
        </div>
      )}

      {/* --- MENU SCREEN --- */}
      {gameState === GameState.MENU && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/60 backdrop-blur-sm pointer-events-auto">
          <div className="text-center p-8 bg-gray-900/80 rounded-3xl border-2 border-yellow-400 shadow-2xl max-w-md mx-4 animate-pop-in">
            <h1 className="text-5xl font-black text-white mb-2 tracking-tighter drop-shadow-lg">
              LOOK <span className="text-yellow-400">AWAY</span>
            </h1>
            <p className="text-gray-300 mb-8 text-lg">Don't look where the hand points!</p>
            
            <button 
              onClick={onStart}
              className="bg-yellow-400 hover:bg-yellow-300 text-black text-2xl font-black py-4 px-12 rounded-full shadow-[0_0_20px_rgba(250,204,21,0.5)] transform transition hover:scale-105 active:scale-95"
            >
              START GAME
            </button>
            
            {/* Debug Info: Only show if direction is detected (Camera Active) */}
            {currentDirection !== Direction.UNKNOWN && (
              <div className="mt-8 flex items-center justify-center space-x-2 text-gray-400 text-sm">
                <span>Detecting:</span>
                <span className="font-bold text-white bg-gray-800 px-2 py-1 rounded">
                  {currentDirection} {DIRECTION_EMOJIS[currentDirection]}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- GAME UI --- */}
      {gameState !== GameState.MENU && gameState !== GameState.LOADING && (
        <>
          {/* Top Controls */}
          <div className="flex justify-between items-start pointer-events-auto w-full z-50">
            <button 
              onClick={onExit}
              className="bg-red-600 hover:bg-red-500 text-white px-6 py-2 rounded-full font-bold shadow-lg transition-all active:scale-95 flex items-center space-x-2 cursor-pointer border-2 border-white/20 hover:border-white/50"
            >
              <span className="text-xl">✕</span>
              <span>EXIT</span>
            </button>

            {/* Score Board */}
            <div className="flex space-x-4">
              <div className="bg-black/50 backdrop-blur-md rounded-xl p-4 border border-white/10 shadow-lg text-center min-w-[100px]">
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Score</p>
                <p className="text-4xl font-black text-yellow-400 font-mono">{score}</p>
              </div>

              <div className="bg-black/50 backdrop-blur-md rounded-xl p-3 border border-white/10 shadow-lg flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">Detected</p>
                  <p className="text-xl font-bold text-white w-16 text-center">{currentDirection}</p>
                </div>
                <div className="w-10 h-10 flex items-center justify-center bg-gray-800 rounded-full text-2xl border border-gray-600">
                  {DIRECTION_EMOJIS[currentDirection]}
                </div>
              </div>
            </div>
          </div>

          {/* Center Action Area */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {gameState === GameState.WAITING_FOR_CENTER && (
              <div className="bg-black/60 backdrop-blur-sm px-8 py-6 rounded-2xl animate-pulse border border-white/20">
                <p className="text-3xl font-bold text-white text-center">
                  Face <span className="text-yellow-400">CENTER</span> to Start
                </p>
                <div className="mt-2 text-center text-4xl">😐</div>
              </div>
            )}

            {gameState === GameState.COUNTDOWN && (
              <div className="text-8xl font-black text-white animate-bounce drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
                READY?
              </div>
            )}

            {(gameState === GameState.CHALLENGE_DISPLAY || gameState === GameState.JUDGEMENT) && challengeDirection && (
              <div className="relative">
                {/* The Dynamic Palm Animation */}
                <div className={`text-[12rem] filter drop-shadow-[0_0_30px_rgba(255,255,255,0.3)] ${getHandAnimationClass(challengeDirection)}`}>
                  ✋
                </div>
                
                {gameState === GameState.JUDGEMENT && (
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-8 w-max">
                    <p className="text-white font-black text-3xl animate-pulse uppercase tracking-widest text-red-500 drop-shadow-lg">
                      LOOK AWAY!
                    </p>
                  </div>
                )}
              </div>
            )}

            {gameState === GameState.RESULT && resultMessage && !showSlap && (
              <div className="text-center animate-pop-in z-50">
                <h2 
                  className={`text-9xl font-black tracking-tighter drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)] stroke-black ${
                    isWinning ? 'text-green-500' : 'text-red-500'
                  }`}
                  style={{ WebkitTextStroke: '2px white' }}
                >
                  {resultMessage}!
                </h2>
                <div className="mt-6 bg-black/70 backdrop-blur px-8 py-3 rounded-full inline-block border border-white/20">
                  <span className="text-2xl font-bold text-white">
                    {isWinning ? '🎉 Nice Reflexes! +1' : '💥 Caught You! -1'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Instructions */}
          <div className="text-center pb-4 opacity-80 pointer-events-none">
            <p className="text-sm font-medium text-white drop-shadow-md bg-black/40 inline-block px-4 py-1 rounded-full">
              Instruction: When the <span className="text-yellow-400">Hand ✋</span> moves, look in a <span className="text-red-400 font-bold uppercase">DIFFERENT</span> direction.
            </p>
          </div>
        </>
      )}
    </div>
  );
};