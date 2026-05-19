/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GameCharacter {
  id: string;
  name: string;
  price: number; // in in-game coins
  unlocked: boolean;
  color: string; // Hex color or SVG/pixel representation style
  secondaryColor: string;
  trailColor?: string;
  emoji: string; // Unicode representation
  jumpSFX: 'high' | 'medium' | 'low' | 'robotic' | 'funny' | 'ghost' | 'ninja';
  description: string;
}

export interface GameMap {
  id: string;
  name: string;
  priceCoins: number; // cost in coins to unlock
  priceSteps: number; // cost in steps to unlock
  unlocked: boolean;
  theme: 'grassland' | 'cyberpunk' | 'volcano' | 'snow';
  colors: {
    safeZone: string; // safe gras/snow/grid color
    safeZoneLine: string;
    road: string; // pavement
    roadStripe: string;
    river: string; // water/lava/stream
    railway: string;
    railwayWood: string;
    sky: string;
    obstacleMain: string;
    obstacleSub: string;
    text: string;
  };
  obstacleSpeedMin: number;
  obstacleSpeedMax: number;
  description: string;
}

export interface PlayerStats {
  coins: number;
  steps: number;
  totalStepsAllTime: number;
  totalCoinsEarned: number;
  highScores: { [mapId: string]: number }; // score per map environment
  currentMapId: string;
  currentCharacterId: string;
  unlockedCharacterIds: string[];
  unlockedMapIds: string[];
}

export interface SimulationActivity {
  id: string;
  name: string;
  description: string;
  stepsGranted: number;
  durationSeconds: number;
  icon: string;
}
