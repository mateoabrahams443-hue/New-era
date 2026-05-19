import React, { useEffect, useRef, useState } from 'react';
import { GameCharacter, GameMap } from '../types';
import { sfx } from '../utils/audio';

// Helper to darken/lighten Hex colors dynamically for standalone modules
function shadeColorGlobal(color: string, percent: number) {
  if (!color || !color.startsWith('#')) return color;
  try {
    const num = parseInt(color.slice(1), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    const rLim = Math.max(0, Math.min(255, R));
    const gLim = Math.max(0, Math.min(255, G));
    const bLim = Math.max(0, Math.min(255, B));
    return `#${(0x1000000 + rLim * 0x10000 + gLim * 0x100 + bLim).toString(16).slice(1)}`;
  } catch {
    return color;
  }
}

// Extrudes a 3D block with top face, front face, and side face for standalone modules
function drawBlockLocal(
  c: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  extH: number,
  baseCol: string,
  topCol: string,
  sideCol: string,
  frontCol: string
) {
  // Front Face
  c.fillStyle = frontCol;
  c.beginPath();
  c.moveTo(bx, by);
  c.lineTo(bx + bw, by);
  c.lineTo(bx + bw, by - extH);
  c.lineTo(bx, by - extH);
  c.closePath();
  c.fill();

  // Top Face
  c.fillStyle = topCol;
  c.beginPath();
  c.moveTo(bx, by - extH);
  c.lineTo(bx + bw, by - extH);
  c.lineTo(bx + bw, by - bh - extH);
  c.lineTo(bx, by - bh - extH);
  c.closePath();
  c.fill();

  // Side Face
  c.fillStyle = sideCol;
  c.beginPath();
  c.moveTo(bx + bw, by);
  c.lineTo(bx + bw, by - extH);
  c.lineTo(bx + bw, by - bh - extH);
  c.lineTo(bx + bw, by - bh);
  c.closePath();
  c.fill();
}

export interface VoxelAvatarProps {
  charId: string;
  color: string;
  secondaryColor: string;
  height?: number;
  width?: number;
}

export function VoxelAvatar({ charId, color, secondaryColor, height = 76, width = 76 }: VoxelAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localTimestamp = 0;
    
    const render = () => {
      localTimestamp += 16.66;
      ctx.clearRect(0, 0, width, height);

      ctx.save();
      // Center of canvas and lift it slightly up to fit legs/head properly
      ctx.translate(width / 2, height / 2 + 16);
      
      // Smooth bouncing motion
      const bounce = Math.abs(Math.sin(localTimestamp * 0.003)) * 6.5;
      ctx.translate(0, -bounce);

      const id = charId.toLowerCase();
      const mainColor = color || '#FFFFFF';
      const topColor = shadeColorGlobal(mainColor, 18);
      const sideColor = shadeColorGlobal(mainColor, -25);
      const frontColor = shadeColorGlobal(mainColor, -5);
      
      const secColor = secondaryColor || '#E67E22';
      const secTop = shadeColorGlobal(secColor, 15);
      const secSide = shadeColorGlobal(secColor, -25);
      const secFront = shadeColorGlobal(secColor, -5);

      const jumpProgress = Math.abs(Math.sin(localTimestamp * 0.003));
      const legOffset = Math.sin(jumpProgress * Math.PI) * 2.5;

      if (id === 'chicken') {
        // Legs (shifted with depth/offset)
        drawBlockLocal(ctx, -5, 0, 3, 2, 4 + legOffset, '#D35400', '#F39C12', '#D35400', '#E67E22');
        drawBlockLocal(ctx, 2, 0, 3, 2, 4 - legOffset, '#D35400', '#F39C12', '#D35400', '#E67E22');
        
        // Body (White)
        drawBlockLocal(ctx, -10, -4, 20, 14, 16, '#7F8C8D', '#FFFFFF', '#BDC3C7', '#ecf0f1');
        
        // Tail feathers (facing player on front side)
        drawBlockLocal(ctx, -3.5, -4, 7, 4, 8, '#7F8C8D', '#FFFFFF', '#BDC3C7', '#ecf0f1');
        
        // Head sitting at the back-top
        drawBlockLocal(ctx, -6, -10.5, 12, 10, 9, '#7F8C8D', '#FFFFFF', '#BDC3C7', '#ecf0f1');
        
        // Red wattle (sticking out on the back/top edge)
        drawBlockLocal(ctx, -2.5, -18.5, 5, 2, 3, '#C0392B', '#E74C3C', '#962D22', '#C0392B');
        
        // Yellow Beak (sticking out at the back of head block)
        drawBlockLocal(ctx, -2.5, -20.5, 5, 4, 3.5, '#D35400', '#F1C40F', '#F39C12', '#E67E22');
        
        // Comb (Red crown, along the top from front to back)
        drawBlockLocal(ctx, -1.5, -20.5, 3, 8, 4.5, '#962D22', '#E74C3C', '#C0392B', '#C0392B');
        
        // Wings with alternate flap motion on left & right
        const flapAngle = Math.sin(localTimestamp * 0.015) * 3;
        drawBlockLocal(ctx, -13, -7 + flapAngle, 3, 8, 7, '#7F8C8D', '#FFFFFF', '#BDC3C7', '#BDC3C7');
        drawBlockLocal(ctx, 10, -7 - flapAngle, 3, 8, 7, '#7F8C8D', '#FFFFFF', '#BDC3C7', '#BDC3C7');
        
        // Eyes on the left and right sides of head block
        ctx.fillStyle = '#111111';
        ctx.fillRect(-7, -15.5, 2, 2);
        ctx.fillRect(5, -15.5, 2, 2);
      } else if (id === 'frog') {
        // Flippers
        drawBlockLocal(ctx, -9, 0, 5, 3, 2.5, '#1B1464', '#06D6A0', '#073B4C', '#118AB2');
        drawBlockLocal(ctx, 4, 0, 5, 3, 2.5, '#1B1464', '#06D6A0', '#073B4C', '#118AB2');
        
        // Frog Core
        drawBlockLocal(ctx, -11, -2.5, 22, 13, 12, '#1B8A5A', '#2ECC71', '#27AE60', '#2ECC71');
        
        // Yellow belly
        drawBlockLocal(ctx, -5, -2.5, 10, 1, 8.5, '#F1C40F', '#F5E050', '#D35400', '#F1C40F');
        
        // Big Bulb Eyes
        drawBlockLocal(ctx, -10, -14, 6, 5, 5, '#1B8A5A', '#2ECC71', '#27AE60', '#27AE60');
        drawBlockLocal(ctx, 4, -14, 6, 5, 5, '#1B8A5A', '#2ECC71', '#27AE60', '#27AE60');
        
        // Eye whites
        drawBlockLocal(ctx, -8, -16, 3.5, 1.8, 3.5, '#BDC3C7', '#FFFFFF', '#DCDDE1', '#FFFFFF');
        drawBlockLocal(ctx, 4.5, -16, 3.5, 1.8, 3.5, '#BDC3C7', '#FFFFFF', '#DCDDE1', '#FFFFFF');
        
        ctx.fillStyle = '#000000';
        ctx.fillRect(-7, -18, 1.8, 1.8);
        ctx.fillRect(5.5, -18, 1.8, 1.8);
      } else if (id === 'robot') {
        // Robot feet
        drawBlockLocal(ctx, -7, 0, 4, 3, 3.5, '#2f3640', '#718093', '#2f3640', '#353b48');
        drawBlockLocal(ctx, 3, 0, 4, 3, 3.5, '#2f3640', '#718093', '#2f3640', '#353b48');
        
        // Body
        drawBlockLocal(ctx, -10, -3.5, 20, 13, 14, '#2F3542', '#BDC3C7', '#7F8C8D', '#95A5A6');
        
        // Neon cyan core
        const chestLit = Math.floor(localTimestamp / 150) % 2 === 0;
        drawBlockLocal(ctx, -5, -7, 10, 1.8, 7, '#0984E3', chestLit ? '#00FFFF' : '#0984E3', '#00A8FF', '#00A8FF');
        
        // Neck
        drawBlockLocal(ctx, -2.5, -17.5, 5, 4.5, 3.5, '#2F343F', '#57606F', '#2F3542', '#2F3542');
        
        // Head
        drawBlockLocal(ctx, -7, -21, 14, 10, 10, '#2F3542', '#BDC3C7', '#7F8C8D', '#95A5A6');
        
        // Visor Laser eyefit
        drawBlockLocal(ctx, -4.5, -25, 9, 1.8, 2.5, '#AE1100', '#FF3F34', '#C0392B', '#FF3F34');
        
        // Warning light
        drawBlockLocal(ctx, -1.2, -31, 2.4, 2.4, 2.4, '#D35400', '#FF9F43', '#D35400', '#FF9F43');
      } else if (id === 'zombie') {
        // Zombie boots
        drawBlockLocal(ctx, -6, 0, 3.5, 3.5, 3.5, '#5C201F', '#27AE60', '#1C2833', '#1C2833');
        drawBlockLocal(ctx, 2.5, 0, 3.5, 3.5, 3.5, '#5C201F', '#27AE60', '#1C2833', '#1C2833');
        
        // Torso jacket
        drawBlockLocal(ctx, -10, -3.5, 20, 12, 12, '#44145F', '#8E44AD', '#6D214F', '#8E44AD');
        
        // Green skin head
        drawBlockLocal(ctx, -7, -15.5, 14, 12, 12, '#1C603F', '#2ECC71', '#27AE60', '#2ECC71');
        
        // Zombie ears
        drawBlockLocal(ctx, -5, -27.5, 3.5, 3.5, 9, '#44145F', '#8E44AD', '#27AE60', '#27AE60');
        drawBlockLocal(ctx, 1.5, -27.5, 3.5, 3.5, 9, '#44145F', '#8E44AD', '#27AE60', '#27AE60');
        
        // Viscous red eyes
        drawBlockLocal(ctx, -4, -20.5, 2.5, 1.8, 2.5, '#7F0000', '#FF0000', '#7F0000', '#FF0000');
        drawBlockLocal(ctx, 1.5, -20.5, 2.5, 1.8, 2.5, '#7F0000', '#FF0000', '#7F0000', '#FF0000');
      } else if (id === 'hotdog') {
        // Mustard wheels at base
        drawBlockLocal(ctx, -7, 0, 3.5, 2.5, 2.5, '#962D22', '#F1C40F', '#962D22', '#F1C40F');
        drawBlockLocal(ctx, 3.5, 0, 3.5, 2.5, 2.5, '#962D22', '#F1C40F', '#962D22', '#F1C40F');
        
        // Bun Box
        drawBlockLocal(ctx, -12, -2.5, 24, 14, 10, '#9E5B21', '#E67E22', '#D35400', '#F39C12');
        
        // Red Sausage bed
        drawBlockLocal(ctx, -14, -6, 28, 9, 12, '#7F1300', '#D35400', '#C0392B', '#AE1100');
        
        // Swirley mustard
        drawBlockLocal(ctx, -8.5, -15, 17, 1.8, 1.8, '#962D22', '#F1C40F', '#FFC312', '#F1C40F');
        drawBlockLocal(ctx, -4, -16, 8, 2.5, 1.8, '#962D22', '#F1C40F', '#FFC312', '#F1C40F');
      } else if (id === 'ninja') {
        // Ninja legs
        drawBlockLocal(ctx, -6, 0, 3.5, 2.5, 3.5, '#0F171E', '#34495E', '#111', '#111');
        drawBlockLocal(ctx, 2.5, 0, 3.5, 2.5, 3.5, '#0F171E', '#34495E', '#111', '#111');
        
        // Cloak Torso
        drawBlockLocal(ctx, -10, -3.5, 20, 12, 14, '#0F171E', '#2C3E50', '#1A252F', '#2C3E50');
        
        // Mask Head
        drawBlockLocal(ctx, -7, -17.5, 14, 10, 10, '#0A0E13', '#1C2833', '#111', '#1A252F');
        
        // Squeezed eyes slit
        drawBlockLocal(ctx, -4.5, -21, 9, 1.8, 2.5, '#BDC3C7', '#FFFFFF', '#ECF0F1', '#FFFFFF');
        ctx.fillStyle = '#000000';
        ctx.fillRect(-1.2, -23, 2.4, 2);
        
        // Crimson Red sash headband wrap
        drawBlockLocal(ctx, -8, -24.5, 16, 11, 2.5, '#7F0000', '#C0392B', '#962D22', '#C0392B');
        
        // Ribbon sways
        const sway = Math.sin(localTimestamp * 0.015) * 4;
        drawBlockLocal(ctx, -9.5, -14, 2.5, 7, 3.5 + sway, '#7F0000', '#C0392B', '#962D22', '#C0392B');
      } else if (id === 'astronaut') {
        // Astronaut boots
        drawBlockLocal(ctx, -7, 0, 4.5, 3.5, 3.5, '#7F8C8D', '#ECF0F1', '#95A5A6', '#BDC3C7');
        drawBlockLocal(ctx, 2.5, 0, 4.5, 3.5, 3.5, '#7F8C8D', '#ECF0F1', '#95A5A6', '#BDC3C7');
        
        // Bulk space suit torso
        drawBlockLocal(ctx, -11.5, -3.5, 23, 14, 17.5, '#95A5A6', '#FFFFFF', '#ECF0F1', '#F5F6FA');
        
        // Oxygen backpack tanks
        drawBlockLocal(ctx, -7, -5, 14, 7, 14, '#7F8C8D', '#BDC3C7', '#95A5A6', '#ECF0F1');
        
        // Gold metal helmet visor
        drawBlockLocal(ctx, -7, -21, 14, 10.5, 10.5, '#D35400', '#F39C12', '#E67E22', '#F1C40F');
        
        // Dark reflective mask frame panel
        drawBlockLocal(ctx, -5, -22.5, 10, 8.5, 7, '#1A252F', '#2C3E50', '#0F171E', '#111');
      } else {
        // FALLBACK STANDALONE
        drawBlockLocal(ctx, -5.5, 0, 3.5, 2.5, 4.5 + legOffset, shadeColorGlobal(mainColor, -40), topColor, sideColor, sideColor);
        drawBlockLocal(ctx, 2.0, 0, 3.5, 2.5, 4.5 - legOffset, shadeColorGlobal(mainColor, -40), topColor, sideColor, sideColor);
        
        drawBlockLocal(ctx, -9, -4.5, 18, 12.5, 14, sideColor, topColor, sideColor, frontColor);
        drawBlockLocal(ctx, -6, -4.5, 12, 1, 8, secSide, secTop, secSide, secFront);
        drawBlockLocal(ctx, -6, -18.5, 12, 10, 9, sideColor, topColor, sideColor, frontColor);
        drawBlockLocal(ctx, -3.5, -20.5, 7, 3.5, 3.5, secSide, secTop, secSide, secFront);
        
        drawBlockLocal(ctx, -5.5, -27.5, 2.5, 2.5, 2.5, sideColor, topColor, sideColor, sideColor);
        drawBlockLocal(ctx, 3.0, -27.5, 2.5, 2.5, 2.5, sideColor, topColor, sideColor, sideColor);
        
        ctx.fillStyle = '#000000';
        ctx.fillRect(2.5, -24, 1.8, 2.2);
        ctx.fillRect(-4.5, -24, 1.8, 2.2);
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [charId, color, secondaryColor, width, height]);

  return (
    <canvas 
      ref={canvasRef} 
      width={width} 
      height={height} 
      style={{ display: 'block' }}
      className="pointer-events-none drop-shadow-[0_8px_16px_rgba(0,0,0,0.55)]"
    />
  );
}

interface GameCanvasProps {
  currentMap: GameMap;
  currentCharacter: GameCharacter;
  soundEnabled: boolean;
  onGameOver: (score: number, coinsEarned: number) => void;
  onCoinCollected: () => void;
  onOpenShop?: () => void;
  onOpenSteps?: () => void;
  highScore?: number;
  characters?: GameCharacter[];
  unlockedCharacterIds?: string[];
  onSelectCharacter?: (charId: string) => void;
  onAddCoins?: (amount: number) => void;
  coins?: number;
}

interface LaneObstacle {
  x: number; // pixel coordinate (continuous)
  width: number;
  type: 'car' | 'truck' | 'train' | 'log' | 'ice';
  color: string;
  speed: number;
}

interface LaneCoin {
  gridX: number;
  collected: boolean;
}

interface GameLane {
  gridY: number;
  type: 'safe' | 'road' | 'river' | 'railway';
  direction: number; // -1 = left, 1 = right
  speed: number;
  obstacles: LaneObstacle[];
  coins: LaneCoin[];
  railTimer?: number;
  railWarning?: boolean;
  railTrainActive?: boolean;
}

export default function GameCanvas({
  currentMap,
  currentCharacter,
  soundEnabled,
  onGameOver,
  onCoinCollected,
  onOpenShop,
  onOpenSteps,
  highScore = 0,
  characters = [],
  unlockedCharacterIds = [],
  onSelectCharacter,
  onAddCoins,
  coins = 0,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Layout sizing
  const [dimensions, setDimensions] = useState({ width: 450, height: 500 });
  const COLUMNS = 9; // Grid width (columns 0..8)
  const VISIBLE_LANES = 12; // visual viewport rows

  // Game States
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [coinsCollectedThisRun, setCoinsCollectedThisRun] = useState<number>(0);
  const [deathReason, setDeathReason] = useState<'car' | 'water' | 'train' | 'lava' | 'offscreen' | 'eagle' | null>(null);

  // Free Gift Countdown state
  const [giftSecondsLeft, setGiftSecondsLeft] = useState<number>(() => {
    const saved = localStorage.getItem('crossy_next_gift_time');
    if (!saved) return 0; // ready immediately on first load!
    const diff = Math.ceil((parseInt(saved) - Date.now()) / 1000);
    return Math.max(0, diff);
  });
  const [giftShowOverlay, setGiftShowOverlay] = useState<boolean>(false);
  const [giftRewardAmount, setGiftRewardAmount] = useState<number>(0);

  useEffect(() => {
    if (giftSecondsLeft <= 0) return;
    const timer = setInterval(() => {
      setGiftSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [giftSecondsLeft]);

  const claimFreeGift = () => {
    if (giftSecondsLeft > 0) return;
    
    // Play sound splash
    sfx.playCoin();
    setTimeout(() => sfx.playCoin(), 100);
    setTimeout(() => sfx.playCoin(), 250);
    
    // Award 25 - 55 coins at random
    const reward = Math.floor(Math.random() * 31) + 25;
    setGiftRewardAmount(reward);
    setGiftShowOverlay(true);
    
    // Notify parent to add coins
    if (onAddCoins) {
      onAddCoins(reward);
    }
    
    // Spawn gold particles directly around center screen
    const game = stateRef.current;
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;
    
    for (let s = 0; s < 25; s++) {
      game.particles.push({
        x: centerX + (Math.random() - 0.5) * 60,
        y: centerY + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 6,
        vy: -Math.random() * 6 - 2,
        radius: Math.random() * 3 + 2,
        color: '#FFD700',
        alpha: 1,
        life: 0.8 + Math.random() * 0.4,
      });
    }
    
    // Reset timer: Let's give them a 45 second lock out so they can enjoy clicking it again soon!
    const nextClaimTime = Date.now() + 45 * 1000;
    localStorage.setItem('crossy_next_gift_time', String(nextClaimTime));
    setGiftSecondsLeft(45);
  };

  const cycleCharacter = (direction: number) => {
    if (!unlockedCharacterIds || unlockedCharacterIds.length === 0 || !characters || characters.length === 0) return;
    // Find all characters that correspond to the unlocked list
    const unlockedChars = characters.filter((c) => unlockedCharacterIds.includes(c.id));
    if (unlockedChars.length === 0) return;
    
    let currentIndex = unlockedChars.findIndex((c) => c.id === currentCharacter.id);
    if (currentIndex === -1) currentIndex = 0;
    
    let nextIndex = currentIndex + direction;
    if (nextIndex < 0) nextIndex = unlockedChars.length - 1;
    if (nextIndex >= unlockedChars.length) nextIndex = 0;
    
    const nextChar = unlockedChars[nextIndex];
    if (onSelectCharacter) {
      onSelectCharacter(nextChar.id);
      sfx.playJump(nextChar.jumpSFX);
    }
  };

  // Game loop & state refs (to avoid stale React closure values inside requestAnimationFrame)
  const stateRef = useRef({
    isPlaying: false,
    isPaused: false,
    score: 0,
    coinsCollected: 0,
    playerX: 4, // grid coordinates
    playerY: 0,
    targetPlayerX: 4, // for smooth block hops
    targetPlayerY: 0,
    lerpX: 4, // smooth continuous pixel coordinates
    lerpY: 0,
    jumpProgress: 0, // 0..1 jump curve scaling
    cameraY: 0, // camera follow target
    lanes: [] as GameLane[],
    particles: [] as { x: number; y: number; vx: number; vy: number; radius: number; color: string; alpha: number; life: number }[],
    shakeTime: 0,
    lastTime: 0,
    standingOnLogOffset: 0, // continuous offset from log center
    isLogsRiding: false,
    logSpeed: 0,
    logDirection: 0,
    idleTime: 0,
    floatingTexts: [] as { x: number; y: number; text: string; alpha: number; scale: number; life: number }[],
    eagle: {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      grabbedPlayer: false,
    },
  });

  // Track key actions to prevent held-down infinite trigger
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    sfx.toggleSound(soundEnabled);
  }, [soundEnabled]);

  // Handle ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        // Keep standard arcade proportions (approx 9:11 ratio)
        const computedWidth = Math.max(300, Math.min(width, 500));
        const computedHeight = Math.max(400, Math.min(height, 580));
        setDimensions({ width: computedWidth, height: computedHeight });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Initialize game environment
  const initGame = () => {
    stateRef.current.isPlaying = true;
    stateRef.current.isPaused = false;
    setIsPaused(false);
    stateRef.current.score = 0;
    stateRef.current.coinsCollected = 0;
    stateRef.current.playerX = 4;
    stateRef.current.playerY = 0;
    stateRef.current.targetPlayerX = 4;
    stateRef.current.targetPlayerY = 0;
    stateRef.current.lerpX = 4;
    stateRef.current.lerpY = 0;
    stateRef.current.cameraY = -2; // initial camera offset
    stateRef.current.jumpProgress = 0;
    stateRef.current.particles = [];
    stateRef.current.shakeTime = 0;
    stateRef.current.isLogsRiding = false;
    stateRef.current.logSpeed = 0;
    stateRef.current.standingOnLogOffset = 0;
    stateRef.current.idleTime = 0;
    stateRef.current.floatingTexts = [];
    stateRef.current.eagle = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      grabbedPlayer: false,
    };

    // Generate initial set of lanes
    const newLanes: GameLane[] = [];
    // Start area (safeland)
    for (let y = -4; y <= 3; y++) {
      newLanes.push({
        gridY: y,
        type: 'safe',
        direction: 1,
        speed: 0,
        obstacles: [],
        coins: [],
      });
    }

    // Generate upcoming lanes
    for (let y = 4; y <= 50; y++) {
      newLanes.push(generateLane(y));
    }

    stateRef.current.lanes = newLanes;

    setScore(0);
    setCoinsCollectedThisRun(0);
    setDeathReason(null);
    setIsPlaying(true);
    keysPressed.current = {};
    stateRef.current.lastTime = performance.now();
  };

  // Generate lane based on terrain configuration and environment theme
  const generateLane = (y: number): GameLane => {
    const laneTypes: ('safe' | 'road' | 'river' | 'railway')[] = ['safe', 'road', 'river', 'railway'];
    // Grassland and theme characteristics
    let type: 'safe' | 'road' | 'river' | 'railway' = 'safe';

    // Grouping lanes for better gameplay pacing (e.g., blocks of 2-3 roads, 1 rail, blocks of river, safe resting lines)
    if (y % 7 === 0) {
      type = 'safe';
    } else if (y % 11 === 0 || y % 12 === 0) {
      type = 'railway';
    } else if ((y % 5 === 0 || y % 6 === 0) && currentMap.theme !== 'grassland') {
      // cyber grids and volcao maps have frequent rivers/lasers
      type = 'river';
    } else {
      // Pick random road or river, biased slightly
      const rand = Math.random();
      if (rand < 0.5) {
        type = 'road';
      } else if (rand < 0.8) {
        type = 'river';
      } else {
        type = 'safe';
      }
    }

    const direction = Math.random() < 0.5 ? -1 : 1;
    // Map speed configs
    const obstacleSpeed =
      currentMap.obstacleSpeedMin +
      Math.random() * (currentMap.obstacleSpeedMax - currentMap.obstacleSpeedMin);

    const lane: GameLane = {
      gridY: y,
      type,
      direction,
      speed: obstacleSpeed,
      obstacles: [],
      coins: [],
    };

    // Spawn obstacles details
    if (type === 'road') {
      // Spawn 2-3 cars spaced out farther to prevent immediate overlaps
      const spacing = 190 + Math.random() * 150;
      const count = 3;
      const carSpeed = obstacleSpeed * 0.70; // 30% slower for comfortable timing!
      for (let i = 0; i < count; i++) {
        const isTruck = Math.random() < 0.3;
        lane.obstacles.push({
          x: i * spacing + Math.random() * 40,
          width: isTruck ? 75 : 45,
          type: isTruck ? 'truck' : 'car',
          color: Math.random() < 0.5 ? currentMap.colors.obstacleMain : currentMap.colors.obstacleSub,
          speed: carSpeed,
        });
      }
    } else if (type === 'river') {
      // Spawn logs/ice
      const spacer = 170 + Math.random() * 90;
      const count = 3;
      const obstacleType = currentMap.theme === 'snow' ? 'ice' : 'log';
      const logSpeed = obstacleSpeed * 0.55; // 45% slower for high stability & easy river crossing!
      for (let i = 0; i < count; i++) {
        lane.obstacles.push({
          x: i * spacer,
          width: 85 + Math.random() * 50,
          type: obstacleType,
          color: currentMap.theme === 'snow' ? '#BCEEFA' : '#8B5A2B',
          speed: logSpeed,
        });
      }
    } else if (type === 'railway') {
      lane.railTimer = Math.random() * 120; // phase-shift train warnings
      lane.railWarning = false;
      lane.railTrainActive = false;
      // Train is large and fast
      lane.obstacles.push({
        x: -400, // start far back
        width: 320,
        type: 'train',
        color: '#E74C3C',
        speed: 9.5, // fast but dodgeable
      });
    }

    // Spawn Coins!
    // Spawns with 10% chance on safe paths, or sometimes floating on river logs
    if (type === 'safe' && Math.random() < 0.18) {
      lane.coins.push({
        gridX: Math.floor(Math.random() * COLUMNS),
        collected: false,
      });
    } else if (type === 'river' && Math.random() < 0.15) {
      lane.coins.push({
        gridX: Math.floor(2 + Math.random() * 5),
        collected: false,
      });
    }

    return lane;
  };

  // Keep a pool of buffer lanes ahead of player
  const maintainLanes = (playerY: number) => {
    const minBuffer = playerY + 16;
    const currentMaxY = stateRef.current.lanes[stateRef.current.lanes.length - 1]?.gridY ?? 0;

    if (currentMaxY < minBuffer) {
      for (let y = currentMaxY + 1; y <= minBuffer + 20; y++) {
        stateRef.current.lanes.push(generateLane(y));
      }
    }
  };

  // Sound triggering helper
  const triggerJumpSound = () => {
    sfx.playJump(currentCharacter.jumpSFX);
  };

  // Movement inputs
  const requestMove = (dx: number, dy: number) => {
    if (!stateRef.current.isPlaying || stateRef.current.isPaused) return;

    const game = stateRef.current;
    const nextX = Math.max(0, Math.min(COLUMNS - 1, game.playerX + dx));
    // Player cannot walk too far back
    const minAllowedY = Math.max(0, Math.floor(game.cameraY) - 1);
    const nextY = Math.max(minAllowedY, game.playerY + dy);

    if (nextX !== game.playerX || nextY !== game.playerY) {
      // If we move forward progressively, reset the idle timer!
      if (nextY > game.playerY) {
        game.idleTime = 0;
      }

      game.playerX = nextX;
      game.playerY = nextY;
      game.jumpProgress = 0; // trigger jumping bounce bounce
      triggerJumpSound();

      // Check height high score
      if (nextY > game.score) {
        game.score = nextY;
        setScore(nextY);
      }

      // Pre-expand lanes
      maintainLanes(nextY);
    }
  };

  // Spark / Splash explosions
  const spawnExplosion = (x: number, y: number, color: string, isWater: boolean = false) => {
    const count = isWater ? 18 : 12;
    for (let i = 0; i < count; i++) {
      stateRef.current.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * (isWater ? 3.5 : 5),
        vy: -Math.random() * (isWater ? 2.5 : 6) - (isWater ? 1.5 : 2),
        radius: Math.random() * (isWater ? 4.5 : 3.5) + 1.5,
        color,
        alpha: 1,
        life: 0.8 + Math.random() * 0.4,
      });
    }
    stateRef.current.shakeTime = 12; // Start camera shake frame timer
  };

  // Die routine
  const handleDie = (reason: 'car' | 'water' | 'train' | 'lava' | 'offscreen' | 'eagle') => {
    if (!stateRef.current.isPlaying && reason !== 'eagle') return;

    stateRef.current.isPlaying = false;
    setIsPlaying(false);
    setDeathReason(reason);

    sfx.playCrash();

    // Spawn custom colored splashes or shards!
    const cellSize = dimensions.width / COLUMNS;
    const cellHeight = cellSize * 0.72; // matching 3D projection
    const playerPixelX = stateRef.current.lerpX * cellSize + cellSize / 2;
    const mapYOffset = dimensions.height - 180;
    const playerPixelY = mapYOffset - (stateRef.current.lerpY - stateRef.current.cameraY) * cellHeight + cellHeight / 2;

    if (reason === 'water' || reason === 'lava') {
      const splashColor = currentMap.theme === 'volcano' ? '#FF5722' : '#81ECEC';
      spawnExplosion(playerPixelX, playerPixelY, splashColor, true);
    } else if (reason !== 'eagle') {
      // feathers / electronic sparks / splats
      const customExplosionColor = currentCharacter.trailColor || currentCharacter.color;
      spawnExplosion(playerPixelX, playerPixelY, customExplosionColor, false);
    }

    // Call game over hooks after brief pause for visual effects completion
    setTimeout(() => {
      onGameOver(stateRef.current.score, stateRef.current.coinsCollected);
    }, 1200);
  };

  // Pause Controls
  const togglePause = () => {
    if (!stateRef.current.isPlaying && !isPlaying) return;
    const nextPaused = !stateRef.current.isPaused;
    stateRef.current.isPaused = nextPaused;
    setIsPaused(nextPaused);
    sfx.playJump('low');
  };

  const resumeGame = () => {
    stateRef.current.isPaused = false;
    setIsPaused(false);
  };

  const restartGame = () => {
    stateRef.current.isPaused = false;
    setIsPaused(false);
    initGame();
  };

  const quitToMenu = () => {
    stateRef.current.isPlaying = false;
    stateRef.current.isPaused = false;
    setIsPlaying(false);
    setIsPaused(false);
    setDeathReason(null);
  };

  // Keyboard handler bind
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      
      // Escape or P pauses and unpauses
      if (isPlaying && (key === 'escape' || key === 'p')) {
        e.preventDefault();
        togglePause();
        return;
      }

      // Block normal action triggers when paused
      if (stateRef.current.isPaused) {
        return;
      }

      if (!isPlaying) {
        if (key === ' ' || key === 'arrowup' || key === 'w' || key === 'enter') {
          e.preventDefault();
          sfx.init();
          initGame();
        }
        return;
      }
      
      if (keysPressed.current[key]) return; // prevent typing repetition
      keysPressed.current[key] = true;

      if (key === 'arrowup' || key === 'w') {
        e.preventDefault();
        requestMove(0, 1);
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault();
        requestMove(0, -1);
      } else if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        requestMove(-1, 0);
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        requestMove(1, 0);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysPressed.current[key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isPlaying, dimensions]);

  // Primary animation game-loop
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const game = stateRef.current;

    // Hydrate game lanes if empty for a live preview menu background
    if (game.lanes.length === 0) {
      const initialLanes: GameLane[] = [];
      for (let y = -4; y <= 3; y++) {
        initialLanes.push({
          gridY: y,
          type: 'safe',
          direction: 1,
          speed: 0,
          obstacles: [],
          coins: [],
        });
      }
      for (let y = 4; y <= 50; y++) {
        initialLanes.push(generateLane(y));
      }
      game.lanes = initialLanes;
    }

    const loop = (timestamp: number) => {
      const delta = game.isPaused ? 0 : Math.min(50, timestamp - game.lastTime); // Cap delta to avoid lag warp of pause
      game.lastTime = timestamp;

      const cellSize = dimensions.width / COLUMNS;
      const cellHeight = cellSize * 0.72;
      const mapYOffset = dimensions.height - 170;

      // 1. UPDATE OBSTACLE & CAR POSITIONS AND TRAINS TIMER
      game.lanes.forEach((lane) => {
        // Cars / Logs
        if (lane.type === 'road' || lane.type === 'river') {
          lane.obstacles.forEach((obs) => {
            obs.x += obs.speed * lane.direction * (delta / 16.6);
            // Wrap coordinates around screen nicely
            if (lane.direction === 1 && obs.x > dimensions.width + 50) {
              obs.x = -obs.width - 20;
            } else if (lane.direction === -1 && obs.x < -obs.width - 50) {
              obs.x = dimensions.width + 20;
            }
          });
        }

        // Railway warning timers and extreme velocity high-speed trains
        if (lane.type === 'railway' && lane.railTimer !== undefined) {
          lane.railTimer += (delta / 16.6);
          // Loop phases
          if (lane.railTimer > 351) {
            lane.railTimer = 0;
            lane.railWarning = false;
            lane.railTrainActive = false;
            // Send train back
            if (lane.obstacles[0]) lane.obstacles[0].x = -400;
          } else if (lane.railTimer > 280) {
            // Train starts blasting
            lane.railWarning = true;
            lane.railTrainActive = true;
            if (lane.obstacles[0]) {
              lane.obstacles[0].x += lane.obstacles[0].speed * (delta / 16.6);
            }
          } else if (lane.railTimer > 180) {
            // Blink alarm lights red/white
            lane.railWarning = true;
          }
        }
      });

      // 2. SMOOTHLY INTERPOLATE PLAYER SCREEN POSITION (LERP JUMPING HEIGHT EFFECT)
      const lerpSpeed = 0.22;
      game.lerpX += (game.playerX - game.lerpX) * lerpSpeed;
      game.lerpY += (game.playerY - game.lerpY) * lerpSpeed;

      if (game.jumpProgress < 1.0) {
        game.jumpProgress = Math.min(1.0, game.jumpProgress + 0.12 * (delta / 16.6));
      }

      // Check if rider is on a log / ice block
      const currentStandLane = game.lanes.find((l) => l.gridY === game.playerY);

      if (currentStandLane && currentStandLane.type === 'river') {
        // Calculate player continuous pixel coordinates
        const playerPixelX = game.playerX * cellSize + cellSize / 2;
        // Search logs on this row
        let onLog = false;
        let matchedSpeed = 0;

        for (let i = 0; i < currentStandLane.obstacles.length; i++) {
          const log = currentStandLane.obstacles[i];
          // Check horizontal pixel bounds
          let logLeft = log.x;
          let logRight = log.x + log.width;

          // Double check overlap including wrapping limits
          if (playerPixelX >= logLeft && playerPixelX <= logRight) {
            onLog = true;
            matchedSpeed = log.speed * currentStandLane.direction;
            break;
          }
        }

        if (onLog && game.isPlaying) {
          // Adjust continuous horizontal coordinate to sit and drift with log speed!
          game.lerpX += (matchedSpeed * (delta / 16.6)) / cellSize;
          // Sync rounded grid destination coordinate as well
          const updatedX = Math.round(game.lerpX);
          game.playerX = Math.max(0, Math.min(COLUMNS - 1, updatedX));
          game.isLogsRiding = true;
        } else {
          game.isLogsRiding = false;
          if (!onLog && game.isPlaying && Math.abs(game.playerY - game.lerpY) < 0.1) {
            // Falling into water splash!
            handleDie(currentMap.theme === 'volcano' ? 'lava' : 'water');
          }
        }
      }

      // If logs carry player off visual boundaries
      if (game.isPlaying && (game.lerpX < -0.5 || game.lerpX > COLUMNS - 0.5)) {
        handleDie('offscreen');
      }

      // --- EAGLE SPEED SWOOP LOGIC ---
      if (game.isPlaying && !game.eagle?.active) {
        if (!game.idleTime) game.idleTime = 0;
        game.idleTime += delta / 1000;

        // Eagle swoops down if the player stays on one spot for 5.2 seconds
        // OR if the player is too far down off bottom screen (lags behind camera) Let's say playerY < cameraY - 1.2
        const bottomLimit = game.cameraY - 1.25;
        if (game.idleTime > 5.2 || game.playerY < bottomLimit) {
          if (!game.eagle) {
            game.eagle = { active: false, x: 0, y: 0, vx: 0, vy: 0, grabbedPlayer: false };
          }
          game.eagle.active = true;
          // Position eagle starting from top-left off-screen, coming in fast
          const playerPixelX = game.lerpX * cellSize + cellSize / 2;
          const playerPixelY = mapYOffset - (game.lerpY - game.cameraY) * cellHeight + cellHeight / 2;
          
          game.eagle.x = playerPixelX - 250;
          game.eagle.y = playerPixelY - 250;
          game.eagle.vx = 15;
          game.eagle.vy = 15;
          game.eagle.grabbedPlayer = false;
        }
      }

      // Fly Eagle if active
      if (game.eagle && game.eagle.active) {
        game.eagle.x += game.eagle.vx * (delta / 16.6);
        game.eagle.y += game.eagle.vy * (delta / 16.6);

        const playerPixelX = game.lerpX * cellSize + cellSize / 2;
        const playerPixelY = mapYOffset - (game.lerpY - game.cameraY) * cellHeight + cellHeight / 2;

        if (!game.eagle.grabbedPlayer) {
          const dx = game.eagle.x - playerPixelX;
          const dy = game.eagle.y - playerPixelY;
          if (Math.abs(dx) < 20 && Math.abs(dy) < 20) {
            game.eagle.grabbedPlayer = true;
          }
        } else {
          // Carry player with eagle claws!
          game.lerpX = (game.eagle.x - cellSize / 2) / cellSize;
          game.lerpY = (mapYOffset - (game.eagle.y - cellHeight / 2)) / cellHeight + game.cameraY;
          game.playerX = Math.round(game.lerpX);
          game.playerY = Math.round(game.lerpY);
        }

        // Trigger Death once the Eagle flies out bounds
        if (game.eagle.y > dimensions.height + 60) {
          game.eagle.active = false;
          handleDie('eagle');
        }
      }

      // 3. COLLISION VERIFICATION
      if (game.isPlaying) {
        const playerGridSize = 0.6; // collision size ratio
        const playerPScaleX = game.lerpX * cellSize;
        const playerPScaleY = game.lerpY * cellSize;

        // Fetch lane context
        const testLanes = game.lanes.filter((l) => Math.abs(l.gridY - game.lerpY) < 0.8 && l.type !== 'safe' && l.type !== 'river');
        for (let l = 0; l < testLanes.length; l++) {
          const lane = testLanes[l];
          for (let o = 0; o < lane.obstacles.length; o++) {
            const obs = lane.obstacles[o];

            // Collision check on pixel scale
            const obsLeft = obs.x;
            const obsRight = obs.x + obs.width;
            const playerPLeft = playerPScaleX + cellSize * 0.2;
            const playerPRight = playerPScaleX + cellSize * 0.8;

            if (playerPRight >= obsLeft && playerPLeft <= obsRight) {
              if (lane.type === 'road') {
                handleDie('car');
              } else if (lane.type === 'railway' && lane.railTrainActive) {
                handleDie('train');
              }
            }
          }
        }

        // Coins pick up check!
        const standingLane = game.lanes.find((l) => l.gridY === game.playerY);
        if (standingLane && standingLane.coins) {
          standingLane.coins.forEach((coin) => {
            if (!coin.collected && coin.gridX === game.playerX) {
              coin.collected = true;
              game.coinsCollected++;
              setCoinsCollectedThisRun(game.coinsCollected);
              sfx.playCoin();
              onCoinCollected();

              // Spawn tiny yellow sparkling pick-up stars!
              const coinPixelX = coin.gridX * cellSize + cellSize / 2;
              const coinPixelY = mapYOffset - (game.playerY - game.cameraY) * cellHeight + cellHeight / 2;
              
              // Register floating "+1 🪙" indicator
              if (!game.floatingTexts) game.floatingTexts = [];
              game.floatingTexts.push({
                x: coinPixelX,
                y: coinPixelY - 15,
                text: '+1 🪙',
                alpha: 1,
                scale: 1,
                life: 1.0,
              });

              for (let s = 0; s < 5; s++) {
                game.particles.push({
                  x: coinPixelX,
                  y: coinPixelY,
                  vx: (Math.random() - 0.5) * 3,
                  vy: -Math.random() * 3 - 1,
                  radius: Math.random() * 2 + 1.5,
                  color: '#FFD700',
                  alpha: 1,
                  life: 0.5 + Math.random() * 0.3,
                });
              }
            }
          });
        }
      }

      // 4. CAMERA FOLLOW SYSTEM (lerps targeting player's progressive heights)
      const desiredCameraY = game.playerY - 3; // camera offset
      if (game.isPlaying) {
        game.cameraY += (desiredCameraY - game.cameraY) * 0.08 * (delta / 16.6);
      } else {
        // dynamic static death zoom
        game.cameraY += (desiredCameraY - game.cameraY) * 0.03;
      }

      // 5. RENDERING PIPELINE
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      ctx.save();
      // Apply shake effect if active
      if (game.shakeTime > 0) {
        const force = game.shakeTime * 0.65;
        ctx.translate((Math.random() - 0.5) * force, (Math.random() - 0.5) * force);
        game.shakeTime = Math.max(0, game.shakeTime - 1);
      }

      // --- 3D RENDERING HELPER UTILITIES ---

      // Helper to darken/lighten Hex colors dynamically
      const shadeColor = (color: string, percent: number) => {
        if (!color || !color.startsWith('#')) return color;
        try {
          const num = parseInt(color.slice(1), 16);
          const amt = Math.round(2.55 * percent);
          const R = (num >> 16) + amt;
          const G = (num >> 8 & 0x00FF) + amt;
          const B = (num & 0x0000FF) + amt;
          const rLim = Math.max(0, Math.min(255, R));
          const gLim = Math.max(0, Math.min(255, G));
          const bLim = Math.max(0, Math.min(255, B));
          return `#${(0x1000000 + rLim * 0x10000 + gLim * 0x100 + bLim).toString(16).slice(1)}`;
        } catch {
          return color;
        }
      };

      const drawRoundRect = (c: CanvasRenderingContext2D, dx: number, dy: number, dw: number, dh: number, dr: number) => {
        if (c.roundRect) {
          c.roundRect(dx, dy, dw, dh, dr);
        } else {
          c.rect(dx, dy, dw, dh);
        }
      };

      // Extrudes a 3D block with top face, front face, and side face
      const draw3DBlock = (
        c: CanvasRenderingContext2D,
        bx: number,
        by: number,
        bw: number,
        bh: number, // ground depth
        extH: number, // height going upwards
        baseCol: string,
        topCol: string,
        sideCol: string,
        frontCol: string
      ) => {
        // Front Face
        c.fillStyle = frontCol;
        c.beginPath();
        c.moveTo(bx, by);
        c.lineTo(bx + bw, by);
        c.lineTo(bx + bw, by - extH);
        c.lineTo(bx, by - extH);
        c.closePath();
        c.fill();

        // Top Face
        c.fillStyle = topCol;
        c.beginPath();
        c.moveTo(bx, by - extH);
        c.lineTo(bx + bw, by - extH);
        c.lineTo(bx + bw, by - bh - extH);
        c.lineTo(bx, by - bh - extH);
        c.closePath();
        c.fill();

        // Side Face
        c.fillStyle = sideCol;
        c.beginPath();
        c.moveTo(bx + bw, by);
        c.lineTo(bx + bw, by - extH);
        c.lineTo(bx + bw, by - bh - extH);
        c.lineTo(bx + bw, by - bh);
        c.closePath();
        c.fill();
      };

      // 3D Block-styled Vehicle drawing helpers
      const draw3DCar = (c: CanvasRenderingContext2D, cx: number, cy: number, cw: number, col: string, dir: number) => {
        const h = cellHeight - 6;
        const chassisH = 15;
        const cabinH = 11;

        // Shadow beneath car
        c.fillStyle = 'rgba(0,0,0,0.22)';
        c.beginPath();
        drawRoundRect(c, cx + 2, cy - h, cw - 4, h + 2, 6);
        c.fill();

        // Chassis body slab
        draw3DBlock(
          c,
          cx,
          cy,
          cw,
          h,
          chassisH,
          col,
          shadeColor(col, 20),
          shadeColor(col, -24),
          shadeColor(col, -12)
        );

        // Cockpit window box
        const cabW = cw * 0.58;
        const cabOffset = (cw - cabW) / 2;
        const shiftX = dir * 3; // Shift windshield slightly forward
        draw3DBlock(
          c,
          cx + cabOffset + shiftX,
          cy,
          cabW,
          h - 4,
          chassisH + cabinH,
          '#2c3e50',
          shadeColor('#34495e', 10),
          '#1a252f',
          '#212c3a'
        );

        // --- EXTREMELY REALISTIC ADDITIONS ---

        // 1. Dynamic transparent Headlight Glow Beams
        const grd = c.createLinearGradient(
          dir === 1 ? cx + cw : cx,
          cy - chassisH + 5,
          dir === 1 ? cx + cw + 75 : cx - 75,
          cy - chassisH + 5
        );
        grd.addColorStop(0, 'rgba(254, 211, 48, 0.45)');
        grd.addColorStop(1, 'rgba(254, 211, 48, 0.0)');
        c.fillStyle = grd;
        c.beginPath();
        c.moveTo(dir === 1 ? cx + cw : cx, cy - chassisH + 2);
        c.lineTo(dir === 1 ? cx + cw + 70 : cx - 70, cy - chassisH - 12);
        c.lineTo(dir === 1 ? cx + cw + 70 : cx - 70, cy - chassisH + 22);
        c.closePath();
        c.fill();

        // 2. Headlight glowing points
        c.fillStyle = '#fffae0';
        const lightS = 2.5;
        if (dir === 1) {
          c.fillRect(cx + cw - 1, cy - chassisH + 4, 1.5, lightS);
          c.fillRect(cx + cw - 1, cy - 8, 1.5, lightS);
        } else {
          c.fillRect(cx, cy - chassisH + 4, 1.2, lightS);
          c.fillRect(cx, cy - 8, 1.2, lightS);
        }

        // 3. Red Taillights at the rear
        c.fillStyle = '#ff2a1a';
        if (dir === 1) {
          c.fillRect(cx - 0.5, cy - chassisH + 4, 1.2, lightS);
          c.fillRect(cx - 0.5, cy - 8, 1.2, lightS);
        } else {
          c.fillRect(cx + cw - 0.7, cy - chassisH + 4, 1.2, lightS);
          c.fillRect(cx + cw - 0.7, cy - 8, 1.2, lightS);
        }

        // 4. Chrome Metal Bumpers (glistening silver stripes at front & back)
        c.fillStyle = '#dfe6e9';
        if (dir === 1) {
          c.fillRect(cx + cw - 1, cy - 3, 1.5, 4); // front silver guard
          c.fillRect(cx - 1, cy - 3, 1.5, 4);  // back silver guard
        } else {
          c.fillRect(cx - 1, cy - 3, 1.5, 4);  // front silver guard
          c.fillRect(cx + cw - 1, cy - 3, 1.5, 4); // back silver guard
        }

        // 5. Wing Mirrors micro-blocks on sides
        c.fillStyle = col;
        c.fillRect(cx + cabOffset + shiftX - 2, cy - chassisH - 3, 2, 2.5);
        c.fillRect(cx + cabOffset + cabW + shiftX, cy - chassisH - 3, 2, 2.5);
      };

      const draw3DTruck = (c: CanvasRenderingContext2D, tx: number, ty: number, tw: number, col: string, dir: number) => {
        const h = cellHeight - 4;
        const containerH = 26;
        const cabinW = 20;
        const containerW = tw - cabinW - 4;

        // Shadow
        c.fillStyle = 'rgba(0,0,0,0.25)';
        c.beginPath();
        drawRoundRect(c, tx + 2, ty - h, tw - 4, h + 2, 4);
        c.fill();

        const cabDrawX = dir === 1 ? tx + tw - cabinW : tx;
        const contDrawX = dir === 1 ? tx : tx + cabinW + 4;

        // Voxel Cargo Container
        draw3DBlock(
          c,
          contDrawX,
          ty,
          containerW,
          h,
          containerH,
          col,
          shadeColor(col, 18),
          shadeColor(col, -25),
          shadeColor(col, -12)
        );

        // Realistic corrugated ribs on container side face
        c.fillStyle = shadeColor(col, -30);
        for (let rx = contDrawX + 4; rx < contDrawX + containerW - 4; rx += 8) {
          c.fillRect(rx, ty, 1.5, -containerH + 1);
        }

        // Truck Cabin
        draw3DBlock(
          c,
          cabDrawX,
          ty,
          cabinW,
          h - 2,
          18, // height
          '#bdc3c7',
          '#ecf0f1',
          '#95a5a6',
          '#7f8c8d'
        );

        // Cabin windshield window
        c.fillStyle = '#1e272e';
        if (dir === 1) {
          c.fillRect(cabDrawX + cabinW - 4, ty - 14, 3, 5);
        } else {
          c.fillRect(cabDrawX + 1, ty - 14, 3, 5);
        }

        // Chrome engine grill at front nose
        c.fillStyle = '#dfe6e9';
        if (dir === 1) {
          c.fillRect(cabDrawX + cabinW - 1, ty - 6, 1.2, 5); // grill
        } else {
          c.fillRect(cabDrawX, ty - 6, 1.2, 5); // grill
        }

        // --- EXTREMELY REALISTIC ADDITIONS ---

        // 1. Dynamic transparent Headlight Glow Beams
        const headlightX = dir === 1 ? cabDrawX + cabinW : cabDrawX;
        const grd = c.createLinearGradient(
          headlightX,
          ty - 8,
          dir === 1 ? headlightX + 90 : headlightX - 90,
          ty - 8
        );
        grd.addColorStop(0, 'rgba(255, 235, 120, 0.48)');
        grd.addColorStop(1, 'rgba(255, 235, 120, 0.0)');
        c.fillStyle = grd;
        c.beginPath();
        c.moveTo(headlightX, ty - 10);
        c.lineTo(dir === 1 ? headlightX + 85 : headlightX - 85, ty - 26);
        c.lineTo(dir === 1 ? headlightX + 85 : headlightX - 85, ty + 10);
        c.closePath();
        c.fill();

        // 2. Yellow Cabin Front Headlights
        c.fillStyle = '#f1c40f';
        if (dir === 1) {
          c.fillRect(cabDrawX + cabinW - 1, ty - 4, 1.5, 3.5);
          c.fillRect(cabDrawX + cabinW - 1, ty - 11, 1.5, 3.5);
        } else {
          c.fillRect(cabDrawX, ty - 4, 1.2, 3.5);
          c.fillRect(cabDrawX, ty - 11, 1.2, 3.5);
        }

        // 3. Red Taillights at the back of Cargo Container
        c.fillStyle = '#fa8231';
        const rearContainerEdge = dir === 1 ? contDrawX : contDrawX + containerW;
        if (dir === 1) {
          c.fillRect(rearContainerEdge - 0.5, ty - 4, 1.2, 3);
          c.fillRect(rearContainerEdge - 0.5, ty - 11, 1.2, 3);
        } else {
          c.fillRect(rearContainerEdge - 0.7, ty - 4, 1.2, 3);
          c.fillRect(rearContainerEdge - 0.7, ty - 11, 1.2, 3);
        }
      };

      const draw3DLog = (c: CanvasRenderingContext2D, lx: number, ly: number, lw: number, col: string) => {
        const h = cellHeight - 5;
        const thick = 9;

        // Shadow on water
        c.fillStyle = 'rgba(0,0,0,0.2)';
        c.beginPath();
        drawRoundRect(c, lx + 2, ly - h, lw - 4, h + 2, 8);
        c.fill();

        // 3D log slab
        draw3DBlock(
          c,
          lx,
          ly,
          lw,
          h,
          thick,
          col,
          shadeColor(col, 15),
          shadeColor(col, -24),
          shadeColor(col, -12)
        );

        // --- AUTHENTIC WOOD REALISM DETAILS ---
        // 1. Log bark grain stripes
        c.fillStyle = shadeColor(col, -18);
        c.fillRect(lx + 10, ly - thick + 1, lw - 20, 1.2);
        c.fillRect(lx + 20, ly - thick + 4, lw - 40, 1.2);

        // 2. Outer cut core circles
        c.fillStyle = shadeColor(col, -8);
        c.beginPath();
        c.ellipse(lx + 4, ly - thick / 2, 2.5, 4, 0, 0, Math.PI * 2);
        c.ellipse(lx + lw - 4, ly - thick / 2, 2.5, 4, 0, 0, Math.PI * 2);
        c.fill();

        // 3. Inner rings (growth rings)
        c.fillStyle = shadeColor(col, 16);
        c.beginPath();
        c.ellipse(lx + 4, ly - thick / 2, 1.2, 2, 0, 0, Math.PI * 2);
        c.ellipse(lx + lw - 4, ly - thick / 2, 1.2, 2, 0, 0, Math.PI * 2);
        c.fill();

        // 4. Little velvety green field moss patches sticking out
        const mossCol = '#2ecc71';
        c.fillStyle = mossCol;
        c.fillRect(lx + (lw * 0.2), ly - thick - 1, 8, 1.2);
        c.fillRect(lx + (lw * 0.65), ly - thick - 1, 12, 1.2);
      };

      const draw3DTrain = (c: CanvasRenderingContext2D, rx: number, ry: number, rw: number, col: string, dir: number) => {
        const h = cellHeight - 1;
        const trainH = 35;

        // Shadow
        c.fillStyle = 'rgba(0,0,0,0.35)';
        c.fillRect(rx - 8, ry - h, rw + 16, h + 2);

        // Metal streamliner box
        draw3DBlock(
          c,
          rx,
          ry,
          rw,
          h,
          trainH,
          col,
          '#fbc531', // Bright gold top striping
          '#8c1c0e',
          '#c23616'
        );

        // Glazed windows row
        c.fillStyle = '#ffffff';
        for (let wx = 35; wx < rw - 35; wx += 24) {
          c.fillRect(rx + wx, ry - trainH + 6, 11, 7);
        }

        // Bullet cabin glowing cockpit visor
        c.fillStyle = '#00f5ff';
        const visorW = 15;
        if (dir === 1) {
          c.fillRect(rx + rw - visorW - 3, ry - trainH + 8, visorW, 8);
        } else {
          c.fillRect(rx + 3, ry - trainH + 8, visorW, 8);
        }
      };

      const draw3DIce = (c: CanvasRenderingContext2D, ix: number, iy: number, iw: number) => {
        const h = cellHeight - 5;
        const thick = 9;

        // Translucent icy floor shadow
        c.fillStyle = 'rgba(129, 236, 236, 0.18)';
        c.beginPath();
        drawRoundRect(c, ix - 1, iy - h, iw + 2, h + 2, 5);
        c.fill();

        draw3DBlock(
          c,
          ix,
          iy,
          iw,
          h,
          thick,
          '#ecf6fa',
          '#ffffff',
          '#b2d8e5',
          '#caeaf5'
        );

        // Glitter reflex
        c.strokeStyle = 'rgba(255,255,255,0.7)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(ix + 12, iy - thick + 3);
        c.lineTo(ix + iw / 3, iy - thick / 2);
        c.stroke();
      };

      const draw3DTree = (c: CanvasRenderingContext2D, tx: number, ty: number) => {
        // Wooden trunk
        const trunkW = 7;
        const trunkH = 15;
        draw3DBlock(c, tx - trunkW/2, ty, trunkW, 6, trunkH, '#7d4a1a', '#8F5E2E', '#4B1F04', '#4B1F04');

        // Pine needles (layered voxel stacks)
        const topLeafColor = currentMap.colors.safeZoneLine;
        const midLeafColor = shadeColor(topLeafColor, -12);
        const botLeafColor = shadeColor(topLeafColor, -25);

        // Bottom cone layer
        draw3DBlock(c, tx - 16, ty - trunkH, 32, 11, 10, botLeafColor, midLeafColor, botLeafColor, botLeafColor);
        // Middle layer
        draw3DBlock(c, tx - 11, ty - trunkH - 8, 22, 9, 9, midLeafColor, topLeafColor, midLeafColor, midLeafColor);
        // Peak layer
        draw3DBlock(c, tx - 6, ty - trunkH - 16, 12, 7, 7, topLeafColor, shadeColor(topLeafColor, 20), topLeafColor, topLeafColor);
      };

      const draw3DRock = (c: CanvasRenderingContext2D, rx: number, ry: number, r: number) => {
        const col = currentMap.theme === 'snow' ? '#7f8c8d' : '#4d5656';
        draw3DBlock(
          c,
          rx - r,
          ry,
          r * 2,
          r * 1.5,
          r * 1.4,
          col,
          shadeColor(col, 20),
          shadeColor(col, -30),
          shadeColor(col, -15)
        );
      };

      // --- PLAYER CHARACTER RENDER METHOD ---
      const drawPlayer = () => {
        // Hide normal player drawing if they are snatched up by the Eagle
        if (game.eagle && game.eagle.grabbedPlayer) return;

        const shadowBaseY = mapYOffset - (game.lerpY - game.cameraY) * cellHeight + cellHeight / 2 + 5;
        const jumpHeight = Math.sin(game.jumpProgress * Math.PI) * (cellSize * 0.58);
        
        // Sinking/dipping effect when standing on log or ice (sinks 4px)
        const submergeOffset = (game.isLogsRiding && game.jumpProgress >= 0.96) ? 4 : 0;
        
        const playerDrawX = game.lerpX * cellSize + cellSize / 2;
        const playerDrawY = shadowBaseY - jumpHeight + submergeOffset;

        // 3D Soft ground scaling shadow
        ctx.save();
        ctx.translate(playerDrawX, shadowBaseY + submergeOffset);
        const scaleFactor = Math.max(0.45, 1.0 - (jumpHeight / (cellSize * 0.75)));
        ctx.scale(scaleFactor, scaleFactor * 0.55); // squashed flat shadow
        ctx.fillStyle = 'rgba(0,0,0,0.36)';
        ctx.beginPath();
        ctx.arc(0, 0, cellSize * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Trail emission
        if (game.isPlaying && game.jumpProgress < 0.95 && currentCharacter.trailColor) {
          if (Math.random() < 0.25) {
            game.particles.push({
              x: playerDrawX + (Math.random() - 0.5) * 12,
              y: shadowBaseY,
              vx: (Math.random() - 0.5) * 1.5,
              vy: -Math.random() * 2,
              radius: Math.random() * 2.5 + 1,
              color: currentCharacter.trailColor,
              alpha: 0.7,
              life: 0.5,
            });
          }
        }

        // Bouncy 3D extruded character body
        ctx.save();
        ctx.translate(playerDrawX, playerDrawY);

        // Forward/backward tilt pivot
        if (game.jumpProgress < 1.0) {
          const tiltFactor = Math.sin(game.jumpProgress * Math.PI) * 0.12;
          ctx.rotate(tiltFactor);
        }

        const hScale = game.jumpProgress > 0 && game.jumpProgress < 1 ? 1.15 : 1.0;
        const vScale = game.jumpProgress > 0 && game.jumpProgress < 1 ? 0.88 : 1.0;
        ctx.scale(hScale, vScale);

        const scalar = (cellSize * 0.96) / 32;
        ctx.scale(scalar, scalar);

        const id = currentCharacter.id.toLowerCase();
        const mainColor = currentCharacter.color || '#FFFFFF';
        const topColor = shadeColor(mainColor, 18);
        const sideColor = shadeColor(mainColor, -25);
        const frontColor = shadeColor(mainColor, -5);
        
        const secColor = currentCharacter.secondaryColor || '#E67E22';
        const secTop = shadeColor(secColor, 15);
        const secSide = shadeColor(secColor, -25);
        const secFront = shadeColor(secColor, -5);

        const legOffset = Math.sin(game.jumpProgress * Math.PI) * 2.5;

        if (id === 'chicken') {
          // Legs (shifted with depth/offset)
          draw3DBlock(ctx, -5, 0, 3, 2, 4 + legOffset, '#D35400', '#F39C12', '#D35400', '#E67E22');
          draw3DBlock(ctx, 2, 0, 3, 2, 4 - legOffset, '#D35400', '#F39C12', '#D35400', '#E67E22');
          
          // Body (White)
          draw3DBlock(ctx, -10, -4, 20, 14, 16, '#7F8C8D', '#FFFFFF', '#BDC3C7', '#ecf0f1');
          
          // Tail feathers (facing player on front side)
          draw3DBlock(ctx, -3.5, -4, 7, 4, 8, '#7F8C8D', '#FFFFFF', '#BDC3C7', '#ecf0f1');
          
          // Head sitting at the back-top
          draw3DBlock(ctx, -6, -10.5, 12, 10, 9, '#7F8C8D', '#FFFFFF', '#BDC3C7', '#ecf0f1');
          
          // Red wattle (sticking out on the back/top edge)
          draw3DBlock(ctx, -2.5, -18.5, 5, 2, 3, '#C0392B', '#E74C3C', '#962D22', '#C0392B');
          
          // Yellow Beak (sticking out at the back of head block)
          draw3DBlock(ctx, -2.5, -20.5, 5, 4, 3.5, '#D35400', '#F1C40F', '#F39C12', '#E67E22');
          
          // Comb (Red crown, along the top from front to back)
          draw3DBlock(ctx, -1.5, -20.5, 3, 8, 4.5, '#962D22', '#E74C3C', '#C0392B', '#C0392B');
          
          // Wings with alternate flap motion on left & right
          const flapAngle = Math.sin(timestamp / 70) * 3;
          draw3DBlock(ctx, -13, -7 + flapAngle, 3, 8, 7, '#7F8C8D', '#FFFFFF', '#BDC3C7', '#BDC3C7');
          draw3DBlock(ctx, 10, -7 - flapAngle, 3, 8, 7, '#7F8C8D', '#FFFFFF', '#BDC3C7', '#BDC3C7');
          
          // Eyes on the left and right sides of head block
          ctx.fillStyle = '#111111';
          ctx.fillRect(-7, -15.5, 2, 2);
          ctx.fillRect(5, -15.5, 2, 2);
        } else if (id === 'frog') {
          // Flippers
          draw3DBlock(ctx, -9, 0, 5, 3, 2.5, '#1B1464', '#06D6A0', '#073B4C', '#118AB2');
          draw3DBlock(ctx, 4, 0, 5, 3, 2.5, '#1B1464', '#06D6A0', '#073B4C', '#118AB2');
          
          // Frog Core
          draw3DBlock(ctx, -11, -2.5, 22, 13, 12, '#1B8A5A', '#2ECC71', '#27AE60', '#2ECC71');
          
          // Yellow belly
          draw3DBlock(ctx, -5, -2.5, 10, 1, 8.5, '#F1C40F', '#F5E050', '#D35400', '#F1C40F');
          
          // Big Bulb Eyes
          draw3DBlock(ctx, -10, -14, 6, 5, 5, '#1B8A5A', '#2ECC71', '#27AE60', '#27AE60');
          draw3DBlock(ctx, 4, -14, 6, 5, 5, '#1B8A5A', '#2ECC71', '#27AE60', '#27AE60');
          
          // Eye whites
          draw3DBlock(ctx, -8, -16, 3.5, 1.8, 3.5, '#BDC3C7', '#FFFFFF', '#DCDDE1', '#FFFFFF');
          draw3DBlock(ctx, 4.5, -16, 3.5, 1.8, 3.5, '#BDC3C7', '#FFFFFF', '#DCDDE1', '#FFFFFF');
          
          ctx.fillStyle = '#000000';
          ctx.fillRect(-7, -18, 1.8, 1.8);
          ctx.fillRect(5.5, -18, 1.8, 1.8);
        } else if (id === 'robot') {
          // Robot feet
          draw3DBlock(ctx, -7, 0, 4, 3, 3.5, '#2f3640', '#718093', '#2f3640', '#353b48');
          draw3DBlock(ctx, 3, 0, 4, 3, 3.5, '#2f3640', '#718093', '#2f3640', '#353b48');
          
          // Body
          draw3DBlock(ctx, -10, -3.5, 20, 13, 14, '#2F3542', '#BDC3C7', '#7F8C8D', '#95A5A6');
          
          // Neon cyan core
          const chestLit = Math.floor(timestamp / 150) % 2 === 0;
          draw3DBlock(ctx, -5, -7, 10, 1.8, 7, '#0984E3', chestLit ? '#00FFFF' : '#0984E3', '#00A8FF', '#00A8FF');
          
          // Neck
          draw3DBlock(ctx, -2.5, -17.5, 5, 4.5, 3.5, '#2F343F', '#57606F', '#2F3542', '#2F3542');
          
          // Head
          draw3DBlock(ctx, -7, -21, 14, 10, 10, '#2F3542', '#BDC3C7', '#7F8C8D', '#95A5A6');
          
          // Visor Laser eyefit
          draw3DBlock(ctx, -4.5, -25, 9, 1.8, 2.5, '#AE1100', '#FF3F34', '#C0392B', '#FF3F34');
          
          // Warning light
          draw3DBlock(ctx, -1.2, -31, 2.4, 2.4, 2.4, '#D35400', '#FF9F43', '#D35400', '#FF9F43');
        } else if (id === 'zombie') {
          // Zombie boots
          draw3DBlock(ctx, -6, 0, 3.5, 3.5, 3.5, '#5C201F', '#27AE60', '#1C2833', '#1C2833');
          draw3DBlock(ctx, 2.5, 0, 3.5, 3.5, 3.5, '#5C201F', '#27AE60', '#1C2833', '#1C2833');
          
          // Torso jacket
          draw3DBlock(ctx, -10, -3.5, 20, 12, 12, '#44145F', '#8E44AD', '#6D214F', '#8E44AD');
          
          // Green skin head
          draw3DBlock(ctx, -7, -15.5, 14, 12, 12, '#1C603F', '#2ECC71', '#27AE60', '#2ECC71');
          
          // Zombie ears
          draw3DBlock(ctx, -5, -27.5, 3.5, 3.5, 9, '#44145F', '#8E44AD', '#27AE60', '#27AE60');
          draw3DBlock(ctx, 1.5, -27.5, 3.5, 3.5, 9, '#44145F', '#8E44AD', '#27AE60', '#27AE60');
          
          // Viscous red eyes
          draw3DBlock(ctx, -4, -20.5, 2.5, 1.8, 2.5, '#7F0000', '#FF0000', '#7F0000', '#FF0000');
          draw3DBlock(ctx, 1.5, -20.5, 2.5, 1.8, 2.5, '#7F0000', '#FF0000', '#7F0000', '#FF0000');
        } else if (id === 'hotdog') {
          // Mustard wheels at base
          draw3DBlock(ctx, -7, 0, 3.5, 2.5, 2.5, '#962D22', '#F1C40F', '#962D22', '#F1C40F');
          draw3DBlock(ctx, 3.5, 0, 3.5, 2.5, 2.5, '#962D22', '#F1C40F', '#962D22', '#F1C40F');
          
          // Bun Box
          draw3DBlock(ctx, -12, -2.5, 24, 14, 10, '#9E5B21', '#E67E22', '#D35400', '#F39C12');
          
          // Red Sausage bed
          draw3DBlock(ctx, -14, -6, 28, 9, 12, '#7F1300', '#D35400', '#C0392B', '#AE1100');
          
          // Swirley mustard
          draw3DBlock(ctx, -8.5, -15, 17, 1.8, 1.8, '#962D22', '#F1C40F', '#FFC312', '#F1C40F');
          draw3DBlock(ctx, -4, -16, 8, 2.5, 1.8, '#962D22', '#F1C40F', '#FFC312', '#F1C40F');
        } else if (id === 'ninja') {
          // Ninja legs
          draw3DBlock(ctx, -6, 0, 3.5, 2.5, 3.5, '#0F171E', '#34495E', '#111', '#111');
          draw3DBlock(ctx, 2.5, 0, 3.5, 2.5, 3.5, '#0F171E', '#34495E', '#111', '#111');
          
          // Cloak Torso
          draw3DBlock(ctx, -10, -3.5, 20, 12, 14, '#0F171E', '#2C3E50', '#1A252F', '#2C3E50');
          
          // Mask Head
          draw3DBlock(ctx, -7, -17.5, 14, 10, 10, '#0A0E13', '#1C2833', '#111', '#1A252F');
          
          // Squeezed eyes slit
          draw3DBlock(ctx, -4.5, -21, 9, 1.8, 2.5, '#BDC3C7', '#FFFFFF', '#ECF0F1', '#FFFFFF');
          ctx.fillStyle = '#000000';
          ctx.fillRect(-1.2, -23, 2.4, 2);
          
          // Crimson Red sash headband wrap
          draw3DBlock(ctx, -8, -24.5, 16, 11, 2.5, '#7F0000', '#C0392B', '#962D22', '#C0392B');
          
          // Ribbon sways
          const sway = Math.sin(timestamp / 60) * 4;
          draw3DBlock(ctx, -9.5, -14, 2.5, 7, 3.5 + sway, '#7F0000', '#C0392B', '#962D22', '#C0392B');
        } else if (id === 'astronaut') {
          // Astronaut boots
          draw3DBlock(ctx, -7, 0, 4.5, 3.5, 3.5, '#7F8C8D', '#ECF0F1', '#95A5A6', '#BDC3C7');
          draw3DBlock(ctx, 2.5, 0, 4.5, 3.5, 3.5, '#7F8C8D', '#ECF0F1', '#95A5A6', '#BDC3C7');
          
          // Bulk space suit torso
          draw3DBlock(ctx, -11.5, -3.5, 23, 14, 17.5, '#95A5A6', '#FFFFFF', '#ECF0F1', '#F5F6FA');
          
          // Oxygen backpack tanks
          draw3DBlock(ctx, -7, -5, 14, 7, 14, '#7F8C8D', '#BDC3C7', '#95A5A6', '#ECF0F1');
          
          // Gold metal helmet visor
          draw3DBlock(ctx, -7, -21, 14, 10.5, 10.5, '#D35400', '#F39C12', '#E67E22', '#F1C40F');
          
          // Dark reflective mask frame panel
          draw3DBlock(ctx, -5, -22.5, 10, 8.5, 7, '#1A252F', '#2C3E50', '#0F171E', '#111');
        } else {
          // FALLBACK STANDALONE
          draw3DBlock(ctx, -5.5, 0, 3.5, 2.5, 4.5 + legOffset, shadeColor(mainColor, -40), topColor, sideColor, sideColor);
          draw3DBlock(ctx, 2.0, 0, 3.5, 2.5, 4.5 - legOffset, shadeColor(mainColor, -40), topColor, sideColor, sideColor);
          
          draw3DBlock(ctx, -9, -4.5, 18, 12.5, 14, sideColor, topColor, sideColor, frontColor);
          draw3DBlock(ctx, -6, -4.5, 12, 1, 8, secSide, secTop, secSide, secFront);
          draw3DBlock(ctx, -6, -18.5, 12, 10, 9, sideColor, topColor, sideColor, frontColor);
          draw3DBlock(ctx, -3.5, -20.5, 7, 3.5, 3.5, secSide, secTop, secSide, secFront);
          
          draw3DBlock(ctx, -5.5, -27.5, 2.5, 2.5, 2.5, sideColor, topColor, sideColor, sideColor);
          draw3DBlock(ctx, 3.0, -27.5, 2.5, 2.5, 2.5, sideColor, topColor, sideColor, sideColor);
          
          ctx.fillStyle = '#000000';
          ctx.fillRect(2.5, -24, 1.8, 2.2);
          ctx.fillRect(-4.5, -24, 1.8, 2.2);
        }

        ctx.restore();
      };


      // --- PRIMARY PERSPECTIVE LANDSCAPE DRAW LOOP (PAINTER'S ALGORITHM BACK TO FRONT) ---
      const minDrawY = Math.floor(game.cameraY) - 5;
      const maxDrawY = Math.ceil(game.cameraY) + VISIBLE_LANES + 1;
      let playerDrawn = false;

      for (let y = maxDrawY; y >= minDrawY; y--) {
        const lane = game.lanes.find((l) => l.gridY === y);
        if (!lane) {
          // If player is located on a hollow row, try drawing them anyway so they are not cropped
          if (Math.round(game.lerpY) === y && !playerDrawn) {
            drawPlayer();
            playerDrawn = true;
          }
          continue;
        }

        const screenY = mapYOffset - (y - game.cameraY) * cellHeight;
        const slabThickness = 12;

        // Render Ground Slabs based on terrain type
        if (lane.type === 'safe') {
          // Top Grass/Voxel block layer
          ctx.fillStyle = currentMap.colors.safeZone;
          ctx.fillRect(0, screenY, dimensions.width, cellHeight);

          // Draw subtle textured grass blades & floral sprigs for realism
          ctx.fillStyle = shadeColor(currentMap.colors.safeZone, -8);
          const laneSeed = (y * 31) % 100;
          for (let ix = (laneSeed % 16); ix < dimensions.width; ix += 24) {
            const h = 2 + ((ix + y) % 3);
            const w = 1.5 + ((ix * 7) % 3);
            ctx.fillRect(ix, screenY + cellHeight - h - 1, w, h);
            ctx.fillRect(ix + w + 1, screenY + cellHeight - h + 1, w, h - 1);
            
            // Draw pretty little pixel wildflowers occasionally
            if ((ix + y) % 9 === 0) {
              const flowerColors = ['#ff3838', '#ffb8b8', '#ffd32a', '#ffffff', '#23c58f'];
              ctx.fillStyle = flowerColors[(ix * 3) % flowerColors.length];
              ctx.fillRect(ix + 6, screenY + 2, 2, 2);
              ctx.fillStyle = shadeColor(currentMap.colors.safeZone, -8); // restore
            }
          }

          // Front-face extrusion (soil/stone block)
          const earthCol = currentMap.theme === 'snow' ? '#D6EAF8' : currentMap.theme === 'volcano' ? '#120807' : '#8B5A2B';
          ctx.fillStyle = earthCol;
          ctx.fillRect(0, screenY + cellHeight, dimensions.width, slabThickness);

          // Minecraft dirt-to-grass hanging edge decor
          const grassDripCol = currentMap.theme === 'snow' ? '#EBF5FB' : currentMap.theme === 'volcano' ? '#1c0f0d' : '#27AE60';
          ctx.fillStyle = grassDripCol;
          for (let ix = 0; ix < dimensions.width; ix += 20) {
            ctx.fillRect(ix, screenY + cellHeight, 14, 3);
            ctx.fillRect(ix + 6, screenY + cellHeight, 7, 6);
          }

          if (currentMap.theme === 'cyberpunk') {
            // Neon matrix look
            ctx.fillStyle = 'rgba(255, 0, 127, 0.05)';
            ctx.fillRect(0, screenY, dimensions.width, cellHeight);

            // Shimmer grid bounds
            ctx.strokeStyle = 'rgba(255, 0, 127, 0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let c = 0; c <= COLUMNS; c++) {
              ctx.moveTo(c * cellSize, screenY);
              ctx.lineTo(c * cellSize, screenY + cellHeight);
            }
            ctx.stroke();
          }
        } else if (lane.type === 'road') {
          ctx.fillStyle = currentMap.colors.road;
          ctx.fillRect(0, screenY, dimensions.width, cellHeight);

          // Faded highway tire tracks (realistic worn pavement look)
          ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
          ctx.fillRect(0, screenY + 3, dimensions.width, 4);
          ctx.fillRect(0, screenY + cellHeight - 7, dimensions.width, 4);

          // Pavement shoulder wall
          ctx.fillStyle = '#1e1e24';
          ctx.fillRect(0, screenY + cellHeight, dimensions.width, slabThickness);

          // Safety alert hazard borders on curb!
          ctx.fillStyle = '#e67e22';
          for (let ix = 0; ix < dimensions.width; ix += 30) {
            ctx.beginPath();
            ctx.moveTo(ix, screenY + cellHeight);
            ctx.lineTo(ix + 8, screenY + cellHeight + slabThickness);
            ctx.lineTo(ix + 14, screenY + cellHeight + slabThickness);
            ctx.lineTo(ix + 6, screenY + cellHeight);
            ctx.closePath();
            ctx.fill();
          }

          // Highway mid lines
          ctx.strokeStyle = currentMap.colors.roadStripe;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([12, 10]);
          ctx.beginPath();
          ctx.moveTo(0, screenY + cellHeight / 2);
          ctx.lineTo(dimensions.width, screenY + cellHeight / 2);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (lane.type === 'river') {
          // SINK the water block context to represent depth channel
          const rSink = 14;
          ctx.fillStyle = currentMap.colors.river;
          ctx.fillRect(0, screenY + rSink, dimensions.width, cellHeight);

          // Drifting realistic specular glistening waves
          const flow = (timestamp * 0.045) % dimensions.width;
          ctx.fillStyle = currentMap.theme === 'volcano' ? 'rgba(255, 61, 0, 0.22)' : 'rgba(255, 255, 255, 0.14)';
          for (let rx = -100; rx < dimensions.width + 100; rx += 130) {
            const finalX = (rx + flow) % (dimensions.width + 100) - 50;
            ctx.fillRect(finalX, screenY + rSink + 3, 35, 2);
            ctx.fillRect(((rx - flow * 0.6) + dimensions.width) % (dimensions.width + 100) - 50, screenY + rSink + cellHeight - 6, 50, 1.5);
          }

          // Exposed ravine vertical wall of previous grass lane above
          ctx.fillStyle = currentMap.theme === 'volcano' ? '#100503' : '#5C3817';
          ctx.fillRect(0, screenY + cellHeight, dimensions.width, rSink);
        } else if (lane.type === 'railway') {
          // Ballast bed gravel block
          ctx.fillStyle = currentMap.theme === 'cyberpunk' ? '#1E0D36' : '#4b515d';
          ctx.fillRect(0, screenY, dimensions.width, cellHeight);

          ctx.fillStyle = shadeColor(currentMap.theme === 'cyberpunk' ? '#1E0D36' : '#4b515d', -25);
          ctx.fillRect(0, screenY + cellHeight, dimensions.width, slabThickness);

          // Volumetric Sleepers (Ties)
          for (let s = 10; s < dimensions.width; s += 24) {
            draw3DBlock(
              ctx,
              s,
              screenY + cellHeight - 1,
              7,
              cellHeight - 2,
              3,
              currentMap.colors.railwayWood,
              shadeColor(currentMap.colors.railwayWood, 20),
              shadeColor(currentMap.colors.railwayWood, -30),
              shadeColor(currentMap.colors.railwayWood, -15)
            );
          }

          // 3D Metal Steel tracks
          // Left Rail
          draw3DBlock(
            ctx,
            0,
            screenY + cellHeight * 0.35,
            dimensions.width,
            1.5,
            4,
            '#9aa0a6',
            '#f5f6fa',
            '#5f6368',
            '#7f8c8d'
          );
          // Right Rail
          draw3DBlock(
            ctx,
            0,
            screenY + cellHeight * 0.75,
            dimensions.width,
            1.5,
            4,
            '#9aa0a6',
            '#f5f6fa',
            '#5f6368',
            '#7f8c8d'
          );

          // Flashing Signal Caution posts
          if (lane.railWarning) {
            const isRed = Math.floor(timestamp / 120) % 2 === 0;
            const sigY = screenY + cellHeight / 2;

            draw3DBlock(ctx, 22, sigY + 8, 3.5, 3, 18, '#2d3436', '#636e72', '#111', '#111');
            draw3DBlock(ctx, dimensions.width - 25, sigY + 8, 3.5, 3, 18, '#2d3436', '#636e72', '#111', '#111');

            ctx.fillStyle = isRed ? '#FF0000' : '#FAFAFA';
            ctx.beginPath();
            ctx.arc(24, sigY - 10, 4, 0, Math.PI * 2);
            ctx.arc(dimensions.width - 23, sigY - 10, 4, 0, Math.PI * 2);
            ctx.fill();

            // Glow flare
            ctx.strokeStyle = isRed ? 'rgba(255,0,0,0.5)' : 'rgba(255,255,255,0.3)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(24, sigY - 10, 7, 0, Math.PI * 2);
            ctx.arc(dimensions.width - 23, sigY - 10, 7, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // --- DRAW IN-LANE COINS ---
        if (lane.coins) {
          lane.coins.forEach((coin) => {
            if (!coin.collected) {
              const coinX = coin.gridX * cellSize + cellSize / 2;
              const coinY = screenY + cellHeight / 2;

              const pulse = 1 + Math.sin(timestamp / 140) * 0.12;
              const rot = (timestamp / 90) % (Math.PI * 2);

              ctx.save();
              ctx.translate(coinX, coinY - 3); // Float slightly off path floor
              ctx.scale(1.1 * pulse, 0.55 * pulse * Math.abs(Math.sin(rot)));

              ctx.fillStyle = '#D4AF37'; // Rim
              ctx.beginPath();
              ctx.arc(0, 1.8, 6.5, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#FFD700'; // Shiny surface
              ctx.beginPath();
              ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
              ctx.stroke();

              ctx.restore();
            }
          });
        }

        // --- DEPTH LAYER SORTED CHARACTER ELEMENT DRAW ---
        if (Math.round(game.lerpY) === y && !playerDrawn) {
          drawPlayer();
          playerDrawn = true;
        }

        // --- DRAW VEHICLES / BLOCKS / LOGS ---
        lane.obstacles.forEach((obs) => {
          const obsYGround = screenY + cellHeight - 3; // Align to bottom base edge of block lane

          if (lane.type === 'river') {
            // Logs / Ice draw shifted sunken block context
            const rSinkShift = 14;
            const logY = screenY + cellHeight + rSinkShift - 3;
            if (obs.type === 'log') {
              draw3DLog(ctx, obs.x, logY, obs.width, obs.color);
            } else if (obs.type === 'ice') {
              draw3DIce(ctx, obs.x, logY, obs.width);
            }
          } else {
            // Vehicles
            if (obs.type === 'car') {
              draw3DCar(ctx, obs.x, obsYGround, obs.width, obs.color, lane.direction);
            } else if (obs.type === 'truck') {
              draw3DTruck(ctx, obs.x, obsYGround, obs.width, obs.color, lane.direction);
            } else if (obs.type === 'train') {
              draw3DTrain(ctx, obs.x, obsYGround, obs.width, obs.color, lane.direction);
            }
          }
        });

        // --- DRAW DETERMINISTIC BORDER SCENERY (FOREST CANYONS) FOR IMMERSION ---
        if (lane.type === 'safe' && y !== 0) {
          // Stable seed hash utilizing lane index so scenic geometry stays static
          const val = Math.abs(Math.sin(y * 12.3) * 100) % 1;

          if (val < 0.28) {
            // Pine Forest Left
            const treeX = 24 + val * 12;
            draw3DTree(ctx, treeX, screenY + cellHeight);
            if (val < 0.12) {
              // Double layer trees
              draw3DTree(ctx, treeX - 16, screenY + cellHeight - 5);
            }
          } else if (val < 0.56) {
            // Pine Forest Right
            const treeX = dimensions.width - 24 - val * 12;
            draw3DTree(ctx, treeX, screenY + cellHeight);
            if (val < 0.4) {
              draw3DTree(ctx, treeX + 16, screenY + cellHeight - 5);
            }
          } else if (val < 0.64) {
            // Border Stone formations
            draw3DRock(ctx, 30, screenY + cellHeight, 7 + val * 6);
          } else if (val < 0.72) {
            draw3DRock(ctx, dimensions.width - 30, screenY + cellHeight, 7 + val * 6);
          }
        }
      }

      // Safe fallback if player somehow did not get rasterized
      if (!playerDrawn) {
        drawPlayer();
      }

      // --- 6. FLOATING HUD CANVAS METRICS OVERLAYS ---
      // Background endless horizon fog gradient
      const fogGrad = ctx.createLinearGradient(0, 0, 0, 48);
      fogGrad.addColorStop(0, currentMap.colors.sky);
      fogGrad.addColorStop(0.7, currentMap.colors.sky);
      fogGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 0, dimensions.width, 55);

      // HUD textual dashboard indicators inside canvas box
      ctx.fillStyle = currentMap.theme === 'cyberpunk' ? '#00FFFF' : '#111111';
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.fillText(`LANES CLIMBED: ${game.score}`, 16, 26);
      ctx.fillText(`COINS RUN: ${game.coinsCollected}`, dimensions.width - 120, 26);

      // 7.5 UPDATE & DRAW FLOATING TEXTS
      if (game.floatingTexts) {
        for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
          const ft = game.floatingTexts[i];
          ft.y -= 0.8 * (delta / 16.6); // float upwards
          ft.life -= 0.02 * (delta / 16.6);
          ft.alpha = Math.max(0, ft.life);

          if (ft.life <= 0) {
            game.floatingTexts.splice(i, 1);
          } else {
            ctx.save();
            ctx.globalAlpha = ft.alpha;
            ctx.font = 'bold 15px system-ui, sans-serif';
            ctx.fillStyle = '#FFD700';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 3.5;
            ctx.textAlign = 'center';
            ctx.strokeText(ft.text, ft.x, ft.y);
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
          }
        }
      }

      // Draw Eagle if active
      if (game.eagle && game.eagle.active) {
        ctx.save();
        ctx.translate(game.eagle.x, game.eagle.y);
        
        // Shadow beneath eagle flyover
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.ellipse(0, 100, 36, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Left wing flapping oscillation
        const flap = Math.sin(timestamp / 50) * 16;

        // Eagle voxel body
        draw3DBlock(ctx, -24, 0, 48, 16, 24, '#5D4037', '#8D6E63', '#3E2723', '#4E342E');
        
        // Massive golden beak voxel
        draw3DBlock(ctx, 24, 5, 12, 9, 11, '#FBC531', '#FBC531', '#E1B12C', '#E1B12C');

        // Wings
        draw3DBlock(ctx, -18, flap, -32, 12, 8, '#4E342E', '#5D4037', '#3E2723', '#3E2723');
        draw3DBlock(ctx, 18, -flap, 32, 12, 8, '#4E342E', '#5D4037', '#3E2723', '#3E2723');

        // Drawing player in claws if grabbed!
        if (game.eagle.grabbedPlayer) {
          ctx.save();
          ctx.translate(0, 25); // Hand down under talons
          ctx.font = `${cellSize * 0.72}px system-ui`;
          ctx.textAlign = 'center';
          ctx.fillText(currentCharacter.emoji, 0, 0);
          ctx.restore();
        }

        ctx.restore();
      }

      // Display Warning Alert banner on upcoming eagle
      if (game.isPlaying && game.idleTime > 3.4) {
        ctx.save();
        const flashAlpha = Math.abs(Math.sin(timestamp / 100));
        ctx.globalAlpha = flashAlpha;
        ctx.font = '900 13px system-ui, sans-serif';
        ctx.fillStyle = '#E74C3C';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.textAlign = 'center';
        ctx.strokeText('🦅 EAGLE APPROACHING! RUN FORWARD! 🦅', dimensions.width / 2, 75);
        ctx.fillText('🦅 EAGLE APPROACHING! RUN FORWARD! 🦅', dimensions.width / 2, 75);
        ctx.restore();
      }

      // 8. RENDER OVERLAY PARTICLE SPLASHES
      game.particles.forEach((part, index) => {
        part.x += part.vx;
        part.y += part.vy;
        part.vy += 0.18; // Gravity physics
        part.life -= 0.02;
        part.alpha = Math.max(0, part.life);

        if (part.life <= 0) {
          game.particles.splice(index, 1);
        } else {
          ctx.save();
          ctx.globalAlpha = part.alpha;
          ctx.fillStyle = part.color;
          ctx.beginPath();
          ctx.arc(part.x, part.y, part.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // Continue draw-update loops safely
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isPlaying, dimensions, currentMap, currentCharacter]);

  return (
    <div className="w-full flex flex-col items-center">
      {/* Game Header Area */}
      <div className="w-full max-w-md flex items-center justify-between mb-2">
        <h3 className="text-xs font-bold font-mono tracking-widest text-slate-500 uppercase">
          ENV: {currentMap.name}
        </h3>
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] uppercase font-mono text-emerald-600 font-bold">Simulator Online</span>
        </div>
      </div>

      {/* Primary Canvas Container frame */}
      <div
        ref={containerRef}
        className="w-full aspect-[9/10] bg-zinc-950 rounded-2xl border-4 border-slate-800 shadow-2xl relative overflow-hidden flex items-center justify-center transition-all"
        style={{ touchAction: 'none' }}
      >
        <canvas
          ref={canvasRef}
          width={dimensions.width}
          height={dimensions.height}
          className="absolute inset-x-0 inset-y-0 mx-auto my-auto block bg-slate-100"
          onClick={() => {
            // Activate context on general click to enable audio
            sfx.init();
          }}
        />

        {/* Active In-Game HUD Overlay (matching image 2 scoreboard look with thick retro boundaries) */}
        {isPlaying && !deathReason && (
          <div className="absolute top-4 inset-x-4 flex justify-between items-start pointer-events-none z-10 select-none">
            {/* Massive Retro Voxel Outline Score */}
            <div 
              className="text-5xl font-black text-white tracking-widest uppercase scale-100 drop-shadow-[2px_3px_0px_#000] pointer-events-none"
              style={{
                fontFamily: '"Impact", "Arial Black", "Trebuchet MS", sans-serif',
                WebkitTextStroke: '2.5px #000000',
              }}
            >
              {score}
            </div>

            {/* Actions and Balance container */}
            <div className="flex items-center space-x-2 pointer-events-auto">
              {/* Custom Yellow Coins Pillow (total coins in bank + session coins) */}
              <div 
                className="flex items-center space-x-1.5 bg-[#f4b400] border-[4px] border-black px-3.5 py-1.5 rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] font-mono animate-pulse"
                style={{
                  fontFamily: '"Impact", "Arial Black", sans-serif',
                }}
              >
                <span className="text-lg font-black text-black tracking-tight leading-none uppercase">
                  {coinsCollectedThisRun + (coins || 0)}
                </span>
                <span className="text-base">🪙</span>
              </div>

              {/* Pause HUD Button */}
              <button
                id="hud-pause-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePause();
                }}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-900/95 border-b-[4px] border-slate-700 hover:border-b-[3px] active:scale-95 cursor-pointer text-white text-sm font-black transition-all hover:bg-slate-800"
                title="Pause Game (Esc)"
              >
                ⏸️
              </button>
            </div>
          </div>
        )}

        {/* Start Game overlay (transparent vignette for a live running preview behind, just like actual Crossy Road) */}
        {!isPlaying && !deathReason && (
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/40 flex flex-col justify-between p-5 z-20 select-none">
            
            {/* HUD Top: Gold Crown High Score Best & Total Coins stack */}
            <div className="flex justify-between items-center w-full">
              {/* Leaderboard/Best banner */}
              <div className="flex items-center space-x-1.5 bg-black/75 border-[3px] border-amber-400 px-3 py-1.5 rounded-xl shadow-md">
                <span className="text-amber-400 text-xs">👑</span>
                <span 
                  className="text-xs font-black text-white uppercase tracking-wider font-mono"
                  style={{ fontFamily: '"Arial Black", sans-serif' }}
                >
                  BEST: {highScore}
                </span>
              </div>
              
              {/* Current bank coins stack */}
              <div className="flex items-center space-x-1.5 bg-black/75 border-[3px] border-yellow-400 px-3 py-1.5 rounded-xl shadow-md animate-pulse">
                <span 
                  className="text-xs font-black text-yellow-300 font-mono"
                  style={{ fontFamily: '"Arial Black", sans-serif' }}
                >
                  {coins}
                </span>
                <span className="text-xs">🪙</span>
              </div>
            </div>

            {/* Voxel Title, Pedestal & Blinking Start Trigger */}
            <div className="flex flex-col items-center my-auto py-2">
              
              {/* CROSSY ROAD MULTICOLOR 3D LOGO */}
              <div className="flex flex-col items-center select-none scale-[0.80] md:scale-90 mb-3 drop-shadow-[0_6px_0_rgba(0,0,0,1)]">
                {/* Word: CROSSY */}
                <div className="flex gap-1.5 justify-center items-center mb-1.5">
                  {[
                    { char: 'C', bg: 'bg-rose-500', border: 'border-rose-700' },
                    { char: 'R', bg: 'bg-orange-500', border: 'border-orange-700' },
                    { char: 'O', bg: 'bg-yellow-400', border: 'border-yellow-600', text: 'text-slate-950' },
                    { char: 'S', bg: 'bg-emerald-500', border: 'border-emerald-700' },
                    { char: 'S', bg: 'bg-indigo-500', border: 'border-indigo-700' },
                    { char: 'Y', bg: 'bg-purple-500', border: 'border-purple-700' },
                  ].map((item: any, idx) => (
                    <div
                      key={idx}
                      className={`w-10 h-11 flex items-center justify-center font-black ${item.text || 'text-white'} text-2xl rounded-xl border-b-[5px] ${item.border} ${item.bg} shadow-md select-none transform transition hover:-translate-y-0.5`}
                      style={{
                        fontFamily: '"Impact", "Arial Black", sans-serif',
                        textShadow: '1.5px 1.5px 0px rgba(0,0,0,0.25)'
                      }}
                    >
                      {item.char}
                    </div>
                  ))}
                </div>
                
                {/* Word: ROAD */}
                <div className="flex gap-1.5 justify-center items-center">
                  {[
                    { char: 'R', bg: 'bg-sky-500', border: 'border-sky-700' },
                    { char: 'O', bg: 'bg-pink-500', border: 'border-pink-700' },
                    { char: 'A', bg: 'bg-teal-500', border: 'border-teal-700' },
                    { char: 'D', bg: 'bg-red-500', border: 'border-red-700' },
                  ].map((item: any, idx) => (
                    <div
                      key={idx}
                      className={`w-10 h-11 flex items-center justify-center font-black ${item.text || 'text-white'} text-2xl rounded-xl border-b-[5px] ${item.border} ${item.bg} shadow-md select-none transform transition hover:-translate-y-0.5`}
                      style={{
                        fontFamily: '"Impact", "Arial Black", sans-serif',
                        textShadow: '1.5px 1.5px 0px rgba(0,0,0,0.25)'
                      }}
                    >
                      {item.char}
                    </div>
                  ))}
                </div>

                <div className="mt-2.5 px-3 py-1 bg-yellow-400 text-slate-950 text-[8px] font-black tracking-widest uppercase rounded-full border-2 border-black shadow shadow-black leading-none font-mono">
                  ★ STEP PEDOMETER EDITION ★
                </div>
              </div>

              {/* Character selection Carousel pedestal with interactive tapping controls */}
              <div className="relative mt-2 flex flex-col items-center">
                <div className="flex items-center space-x-5">
                  {/* Left Selector Arrow */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      cycleCharacter(-1);
                    }}
                    className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-850 border-2 border-white/20 hover:scale-110 active:scale-90 text-white flex items-center justify-center font-black shadow-lg cursor-pointer transition-all"
                    title="Prev Unlocked Skin"
                  >
                    ◀
                  </button>

                  {/* Character visual pedestal platform */}
                  <div className="flex flex-col items-center">
                    <div 
                      className="w-16 h-16 rounded-full bg-slate-900/70 border-2 border-white/25 flex items-center justify-center shadow-2xl select-none animate-[bounce_1.4s_infinite] cursor-pointer hover:brightness-115 overflow-visible"
                      onClick={() => {
                        sfx.init();
                        initGame();
                      }}
                      style={{
                        boxShadow: `0 8px 24px ${(currentCharacter.trailColor || currentCharacter.color)}65`
                      }}
                      title="Tap to Jump!"
                    >
                      <VoxelAvatar
                        charId={currentCharacter.id}
                        color={currentCharacter.color}
                        secondaryColor={currentCharacter.secondaryColor || ''}
                        width={60}
                        height={60}
                      />
                    </div>
                    {/* Shadow underneath platform */}
                    <div className="w-12 h-1.5 bg-black/60 rounded-full blur-[1px] mt-1 animate-pulse"></div>
                  </div>

                  {/* Right Selector Arrow */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      cycleCharacter(1);
                    }}
                    className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-850 border-2 border-white/20 hover:scale-110 active:scale-90 text-white flex items-center justify-center font-black shadow-lg cursor-pointer transition-all"
                    title="Next Unlocked Skin"
                  >
                    ▶
                  </button>
                </div>

                <p className="text-[10px] font-black uppercase tracking-wider text-slate-200 mt-2.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] bg-black/60 px-3 py-1 rounded-full border border-white/10">
                  Skin: <span style={{ color: currentCharacter.color }} className="font-extrabold font-mono">{currentCharacter.name}</span>
                </p>
              </div>

              {/* Pulsing Game Start finger pointer block & Start Trigger */}
              <button
                onClick={() => {
                  sfx.init();
                  initGame();
                }}
                className="mt-5 flex flex-col items-center focus:outline-none cursor-pointer group"
              >
                <div className="text-xl animate-bounce mb-1">👇</div>
                <span className="text-sm font-black tracking-[0.2em] text-yellow-400 animate-pulse uppercase drop-shadow-[0_2.5px_4px_rgba(0,0,0,1)] group-hover:text-yellow-300 group-hover:scale-105 transition-all">
                  ▶ TAP TO PLAY ▶
                </span>
                <span className="text-[7.5px] font-mono tracking-widest uppercase text-slate-300 drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.95)] mt-1">
                  (Or Press UP / SPACEBAR to Hop)
                </span>
              </button>

            </div>

            {/* Bottom Playstore Specs & Circular Tab Connectors */}
            <div className="w-full mt-2 border-t border-white/10 pt-3 flex items-center justify-between">
              
              {/* Left Side: Character shop button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenShop?.();
                }}
                className="w-11 h-11 rounded-full bg-amber-400 border-b-[5px] border-amber-600 text-slate-950 shadow-lg hover:bg-amber-300 flex items-center justify-center text-xl active:scale-90 active:border-b-2 cursor-pointer transition-all"
                title="Locker Skins"
              >
                <span>🛍️</span>
              </button>

              {/* Middle Side: Persistent Free Coin Box Countdown */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  claimFreeGift();
                }}
                disabled={giftSecondsLeft > 0}
                className={`flex-1 mx-3 py-2 px-1 border-2 border-black shadow-[3px_3px_0px_#000] rounded-xl flex items-center justify-center space-x-1 uppercase text-[9px] font-black transition-all ${
                  giftSecondsLeft === 0 
                  ? 'bg-rose-500 hover:bg-rose-400 text-white animate-pulse active:scale-95 cursor-pointer border-b-[4px] border-b-rose-700'
                  : 'bg-slate-800 text-slate-400 cursor-not-allowed opacity-80'
                }`}
              >
                <span>🎁</span>
                <span>
                  {giftSecondsLeft === 0 
                    ? 'FREE GIFT!' 
                    : `GIFT IN ${Math.floor(giftSecondsLeft / 60)}M ${giftSecondsLeft % 60}S`
                  }
                </span>
              </button>

              {/* Right Side: Step Pedometer Bank */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSteps?.();
                }}
                className="w-11 h-11 rounded-full bg-emerald-400 border-b-[5px] border-emerald-600 text-slate-950 shadow-lg hover:bg-emerald-300 flex items-center justify-center text-xl active:scale-90 active:border-b-2 cursor-pointer transition-all"
                title="Pedometers Link"
              >
                <span>👟</span>
              </button>

            </div>

          </div>
        )}

        {/* Pause Menu Overlay */}
        {isPaused && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-40 select-none animate-in fade-in zoom-in-95 duration-200">
            {/* Retro title with spacing and custom block accents */}
            <div className="mb-4">
              <span className="text-[10px] text-amber-400 font-mono tracking-widest uppercase font-black animate-pulse">
                🎮 GAME SUSPENDED 🎮
              </span>
              <h4 
                className="text-4xl font-black text-white tracking-widest uppercase mt-1 drop-shadow-[3px_3px_0_#000]"
                style={{
                  fontFamily: '"Impact", "Arial Black", sans-serif',
                  WebkitTextStroke: '1.5px #000000',
                }}
              >
                PAUSED
              </h4>
            </div>

            {/* Score box display during pause */}
            <div className="w-56 mb-6 bg-slate-900 border-2 border-slate-800 px-4 py-3 rounded-2xl shadow-inner text-center font-mono">
              <div className="text-slate-500 text-[9px] uppercase font-bold tracking-widest">Current Score</div>
              <div className="text-3xl font-black text-yellow-550 mt-0.5">{score}</div>
              <div className="text-slate-500 text-[8px] uppercase tracking-wider mt-1">
                Lanes climbed safely
              </div>
            </div>

            {/* Core Action Menu Stack */}
            <div className="flex flex-col space-y-3.5 w-full max-w-[180px]">
              {/* Option 1: Resume */}
              <button
                id="btn-resume"
                onClick={(e) => {
                  e.stopPropagation();
                  resumeGame();
                }}
                className="w-full py-3 bg-emerald-500 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-emerald-400 border-b-[5px] border-emerald-700 hover:border-b-[4px] active:scale-95 transition-all cursor-pointer shadow-md"
              >
                ▶ Resume
              </button>

              {/* Option 2: Restart Game */}
              <button
                id="btn-restart"
                onClick={(e) => {
                  e.stopPropagation();
                  restartGame();
                }}
                className="w-full py-3 bg-amber-500 text-slate-950 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-amber-450 border-b-[5px] border-amber-700 hover:border-b-[4px] active:scale-95 transition-all cursor-pointer shadow-md"
              >
                🔄 Restart
              </button>

              {/* Option 3: Quit to Menu */}
              <button
                id="btn-quit"
                onClick={(e) => {
                  e.stopPropagation();
                  quitToMenu();
                }}
                className="w-full py-3 bg-rose-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-rose-500 border-b-[5px] border-rose-800 hover:border-b-[4px] active:scale-95 transition-all cursor-pointer shadow-md"
              >
                🚪 Quit to Menu
              </button>
            </div>

            {/* Keys guidance */}
            <div className="mt-8 text-[8px] font-mono text-slate-400 uppercase tracking-widest opacity-60">
              Press Escape or P to Resume
            </div>
          </div>
        )}

        {/* Free Coin Gift Claims Open Confirmation Modal */}
        {giftShowOverlay && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-50 select-none animate-in fade-in duration-300">
            <div className="bg-gradient-to-br from-amber-500 to-yellow-500 border-[5px] border-slate-950 rounded-3xl p-6 max-w-sm w-[85%] shadow-[6px_6px_0px_rgba(0,0,0,1)] select-none transform transition animate-[bounce_1.2s_infinite]">
              <span className="text-6xl block mb-3 animate-pulse">🎁</span>
              <h4 
                className="text-2xl font-black text-slate-950 uppercase tracking-tight"
                style={{
                  fontFamily: '"Impact", "Arial Black", sans-serif',
                  textShadow: '2px 2px 0 #FFF'
                }}
              >
                Prize Unlocked!
              </h4>
              <p className="text-[10px] text-yellow-50 font-black tracking-wide uppercase mt-1">
                From Hipster Stepper Studio gift box
              </p>
              
              <div className="my-4 bg-slate-950 text-yellow-400 border-[3.5px] border-black rounded-2xl py-3.5 flex flex-col items-center justify-center">
                <span className="text-[10px] font-mono tracking-widest uppercase font-semibold text-slate-400 leading-none mb-1.5">Coins Acquired</span>
                <span className="text-4xl font-black tracking-tight flex items-center gap-1.5">
                  +{giftRewardAmount} <span className="text-3xl animate-bounce">🪙</span>
                </span>
              </div>
              
              <button
                onClick={() => {
                  setGiftShowOverlay(false);
                  sfx.playCoin();
                }}
                className="w-full py-3 bg-slate-950 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-900 border-b-[4px] border-slate-800 transition transform hover:-translate-y-0.5 active:translate-y-0 active:border-b-2 cursor-pointer"
              >
                Huzzah! Thanks!
              </button>
            </div>
          </div>
        )}

        {/* Collision Splat Death Screen Overlay */}
        {deathReason && (() => {
          const DEATH_QUOTES: Record<string, string[]> = {
            car: [
              "Voxel road asphalt flatbread is not a recommended diet.",
              "That bumper sticker was the last thing you saw.",
              "Brakes are a DLC feature in this digital world.",
              "Look left, look right, look... oh, too late."
            ],
            train: [
              "Choo-choo? More like chew-chew and spit out.",
              "You just tested the bullet train's terminal velocity.",
              "A direct hit with 800 tons of raw speeding steel.",
              "At least you didn't miss the departure time."
            ],
            water: [
              "You sank faster than an unfloating blocky brick.",
              "Waterproofing was NOT included in your character warranty.",
              "An unexpected bath in 100% frozen pixel river water.",
              "Logs are for standing, water is for drowning."
            ],
            lava: [
              "Medium-rare? No, you are extra crispy voxel ash.",
              "The ground is literally active magma. This is not a drill.",
              "You melted faster than ice cream in July.",
              "Volcanic active regions are poor choices for strolls."
            ],
            offscreen: [
              "Sailing away to uncharted territories outside the grid.",
              "The log stream carried you to the digital graveyard.",
              "Wait, you were supposed to hop off the log!",
              "Rumor has it you're still floating down the pixel river."
            ],
            eagle: [
              "Nature's high-altitude emergency extraction service.",
              "You are now a high-protein breakfast for a bird.",
              "That screech was your 1-second warning.",
              "Pro tip: Standing still in the safe lane gets you plucked!"
            ],
            fallback: [
              "Splatted into the nether. Better luck next time!",
              "Your voxel bits scattered across the digital fields.",
              "Another blocky legendary hero bites the dust.",
              "A tragic end to an otherwise majestic road hop."
            ]
          };

          const deathTerms: Record<string, string> = {
            car: 'VEHICULAR CRUSH PATTERN',
            train: 'RAILWAY MOLECULAR SPLAT',
            water: 'HYDROSTATIC PIXEL RESIDUE',
            lava: 'MAGMATIC VOLCANIC INCINERATION',
            offscreen: 'CHRONIC OUT-OF-BOUNDS DRIFT',
            eagle: 'APEX PREDATOR FLYBY SNATCH',
          };

          const quotes = DEATH_QUOTES[deathReason] || DEATH_QUOTES.fallback;
          const quoteIndex = (score + (coinsCollectedThisRun || 0)) % quotes.length;
          const seedQuote = quotes[quoteIndex];
          const term = deathTerms[deathReason] || 'SUDDEN AGENT VOID';
          const isNewRecord = score > highScore;

          return (
            <div className="absolute inset-0 bg-stone-950/92 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-10 select-none overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              
              {/* Scanlines / CRT Retro Filter */}
              <div className="absolute inset-0 pointer-events-none opacity-[0.06] bg-[linear-gradient(rgba(18,16,16,0)_50%,_rgba(0,0,0,0.3)_50%),_linear-gradient(90deg,_rgba(255,0,0,0.06),_rgba(0,255,0,0.02),_rgba(0,0,255,0.06))] bg-[size:100%_4px,_6px_100%]"></div>
              
              {/* Splat background effect behind title */}
              <div className="absolute top-8 w-24 h-24 bg-red-600/10 rounded-full blur-2xl animate-pulse"></div>
              
              {isNewRecord ? (
                <div className="mb-2 px-3 py-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 text-[10px] font-black tracking-widest uppercase rounded-lg border-2 border-slate-950 shadow-[0_4px_14px_rgba(245,158,11,0.5)] animate-bounce">
                  ✨ NEW HIGH SCORE! ✨
                </div>
              ) : (
                <div className="mb-1 text-[10px] text-rose-500 font-mono tracking-widest uppercase font-black animate-pulse">
                  ⚡ CASUALTY DETECTED ⚡
                </div>
              )}

              <h4 className="text-3xl font-black text-rose-600 tracking-tighter uppercase font-sans drop-shadow-[0_4px_8px_rgba(220,38,38,0.2)]">
                WASTED
              </h4>

              {/* Creative Tombstone with upside down voxel character */}
              <div className="relative mt-3.5 mb-4 px-8 pt-6 pb-2 bg-gradient-to-b from-stone-800 to-stone-900 border-x-[3px] border-t-[3px] border-stone-600 rounded-t-full shadow-[0_12px_28px_rgba(0,0,0,0.7)] w-32 h-32 flex flex-col items-center justify-end">
                <div className="absolute top-4 font-mono text-[8px] text-stone-500 tracking-widest select-none uppercase font-bold">R . I . P</div>
                
                {/* Wrecked flipped character */}
                <div className="transform rotate-[155deg] scale-x-[-1] filter grayscale saturate-50 brightness-75 drop-shadow-[0_4px_10px_rgba(239,68,68,0.4)] transition-all">
                  <VoxelAvatar
                    charId={currentCharacter.id}
                    color={currentCharacter.color}
                    secondaryColor={currentCharacter.secondaryColor || ''}
                    width={64}
                    height={64}
                  />
                </div>
                
                {/* Danger tape/cracks design element */}
                <div className="absolute -bottom-1 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 to-amber-600 blur-[1.5px] opacity-75 animate-pulse"></div>
              </div>

              {/* Stat dashboard in true retro arcade format */}
              <div className="w-full max-w-xs bg-stone-950/85 border-[3px] border-stone-800 p-3.5 rounded-2xl shadow-inner text-left font-mono space-y-2">
                <div className="flex justify-between items-center pb-1.5 border-b border-stone-900">
                  <span className="text-stone-500 text-[9px] uppercase font-bold">REPORT:</span>
                  <span className="text-rose-400 text-[10px] font-black tracking-tight uppercase">{term}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                  <div className="bg-stone-900/60 p-2 rounded-xl border border-stone-900 text-center">
                    <span className="text-[8px] text-stone-500 block uppercase leading-none mb-1 font-bold">Height Reach</span>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-xl font-black text-white">{score}</span>
                      <span className="text-[9px] text-stone-400 font-bold">lanes</span>
                    </div>
                  </div>
                  
                  <div className="bg-stone-900/60 p-2 rounded-xl border border-stone-900 text-center">
                    <span className="text-[8px] text-stone-500 block uppercase leading-none mb-1 font-bold">Coins Looted</span>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-xl font-black text-amber-500">+{coinsCollectedThisRun}</span>
                      <span className="text-[9px] text-amber-600">🪙</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[9px] pt-1.5 border-t border-stone-900">
                  <span className="text-stone-500 uppercase font-bold">Best Record:</span>
                  <span className="text-stone-300 font-bold">{Math.max(highScore, score)} lanes</span>
                </div>
              </div>

              {/* Determinisitc dry humor quotes */}
              <p className="text-stone-400 text-[10.5px] italic max-w-xs mt-3.5 mb-4 px-3 border-l-2 border-rose-600/50 leading-relaxed">
                "{seedQuote}"
              </p>

              <button
                onClick={() => {
                  sfx.init();
                  initGame();
                }}
                className="px-6 py-3 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-black text-xs uppercase tracking-widest rounded-xl border-b-4 border-rose-800 hover:scale-103 active:scale-97 transition-all cursor-pointer flex items-center gap-2 shadow-[0_4px_12px_rgba(225,29,72,0.35)]"
              >
                <span>TAP TO RE-HOP</span> 🔄
              </button>

              <p className="text-[8px] text-stone-600 uppercase font-mono tracking-widest mt-2">
                Press [ SPACE ] or [ W ] to hop instantly
              </p>
            </div>
          );
        })()}
      </div>

      {/* Retro D-Pad On-screen Controllers for Touch Screen / iFrame Mouse users */}
      <div className="w-full max-w-xs flex flex-col items-center gap-1.5 mt-4 text-center select-none">
        {/* Direction arrows */}
        <div className="grid grid-cols-3 gap-2 w-48">
          <div></div>
          <button
            onClick={() => requestMove(0, 1)}
            className="p-3.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-750 text-white rounded-xl active:scale-95 transition hover:shadow-md cursor-pointer flex justify-center items-center"
            title="Move Up"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <div></div>

          <button
            onClick={() => requestMove(-1, 0)}
            className="p-3.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-750 text-white rounded-xl active:scale-95 transition hover:shadow-md cursor-pointer flex justify-center items-center"
            title="Move Left"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="bg-slate-900/40 rounded-xl flex items-center justify-center text-xs text-slate-500 font-mono font-bold uppercase select-none">
            Hop
          </div>
          <button
            onClick={() => requestMove(1, 0)}
            className="p-3.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-750 text-white rounded-xl active:scale-95 transition hover:shadow-md cursor-pointer flex justify-center items-center"
            title="Move Right"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <div></div>
          <button
            onClick={() => requestMove(0, -1)}
            className="p-3.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-750 text-white rounded-xl active:scale-95 transition hover:shadow-md cursor-pointer flex justify-center items-center"
            title="Move Down"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <div></div>
        </div>
        <p className="text-[10px] text-slate-400 mt-1 uppercase font-mono select-none">
          Supports keyboard controls (W, A, S, D / Arrows)
        </p>
      </div>
    </div>
  );
}
