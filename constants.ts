import { Direction } from "./types";

// Thresholds for head direction detection
// Values are relative differences in normalized coordinates (0-1)
// LOWERED sensitivity to detect fast/smaller movements accurately
export const THRESHOLDS = {
  YAW_SENSITIVITY: 0.04,   // Reduced from 0.08 to make left/right easier
  PITCH_SENSITIVITY: 0.03, // Reduced from 0.05 to make up/down easier
  DEADZONE: 0.01           // Reduced deadzone to capture intent faster
};

// Map directions to Icons for Debug/UI (Not the game hand)
export const DIRECTION_EMOJIS: Record<Direction, string> = {
  [Direction.UP]: '⬆️',
  [Direction.DOWN]: '⬇️',
  [Direction.LEFT]: '⬅️',
  [Direction.RIGHT]: '➡️',
  [Direction.CENTER]: '⏺️',
  [Direction.UNKNOWN]: '❓'
};

// Game Timings (ms)
export const TIMING = {
  COUNTDOWN_DURATION: 1500,
  CHALLENGE_DELAY: 500, 
  JUDGEMENT_WINDOW: 800, // Reduced slightly to match fast reflexes
  RESULT_DISPLAY: 2000,  // Increased slightly to show the slap effect
};

// Landmarks Indices (MediaPipe Face Mesh)
export const LANDMARKS = {
  NOSE_TIP: 1,
  LEFT_CHEEK: 234,
  RIGHT_CHEEK: 454,
  CHIN: 152,
  FOREHEAD: 10
};