import { Direction } from '../types';
import { LANDMARKS, THRESHOLDS } from '../constants';

interface Point {
  x: number;
  y: number;
  z: number;
}

export const detectHeadDirection = (landmarks: Point[]): Direction => {
  if (!landmarks || landmarks.length === 0) return Direction.UNKNOWN;

  const nose = landmarks[LANDMARKS.NOSE_TIP];
  const leftCheek = landmarks[LANDMARKS.LEFT_CHEEK];
  const rightCheek = landmarks[LANDMARKS.RIGHT_CHEEK];
  const chin = landmarks[LANDMARKS.CHIN];
  const forehead = landmarks[LANDMARKS.FOREHEAD];

  // Calculate Reference Center
  // For Yaw (Left/Right): Average of cheeks
  const centerX = (leftCheek.x + rightCheek.x) / 2;
  
  // For Pitch (Up/Down): Average of chin and forehead
  const centerY = (chin.y + forehead.y) / 2;

  // Deltas
  // Note: MediaPipe x coordinates: 0 (left) -> 1 (right)
  // But we usually mirror the video for the user.
  // If mirrored: Looking LEFT (user's left) means nose moves to SCREEN RIGHT (higher x).
  // Let's assume we analyze based on the RAW image data which is NOT mirrored yet usually?
  // MediaPipe processes the input element. If we mirror the video via CSS, the JS data remains original (unmirrored).
  // Original Video: User looks LEFT -> Nose moves LEFT (x decreases).
  // Original Video: User looks RIGHT -> Nose moves RIGHT (x increases).
  
  const diffX = nose.x - centerX;
  const diffY = nose.y - centerY;

  // Determine horizontal direction
  let horizontal = Direction.CENTER;
  if (diffX < -THRESHOLDS.YAW_SENSITIVITY) {
    horizontal = Direction.RIGHT; // User looking to their Right (Screen Left in raw feed)
  } else if (diffX > THRESHOLDS.YAW_SENSITIVITY) {
    horizontal = Direction.LEFT; // User looking to their Left (Screen Right in raw feed)
  }

  // Determine vertical direction
  let vertical = Direction.CENTER;
  if (diffY < -THRESHOLDS.PITCH_SENSITIVITY) {
    vertical = Direction.UP;
  } else if (diffY > THRESHOLDS.PITCH_SENSITIVITY) {
    vertical = Direction.DOWN;
  }

  // Prioritize the stronger movement
  const absX = Math.abs(diffX);
  const absY = Math.abs(diffY);

  if (absX < THRESHOLDS.DEADZONE && absY < THRESHOLDS.DEADZONE) {
    return Direction.CENTER;
  }

  if (absX > absY) {
    return horizontal !== Direction.CENTER ? horizontal : Direction.CENTER;
  } else {
    return vertical !== Direction.CENTER ? vertical : Direction.CENTER;
  }
};
