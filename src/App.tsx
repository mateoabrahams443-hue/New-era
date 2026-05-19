import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Gamepad2,
  Footprints,
  ShoppingBag,
  Volume2,
  VolumeX,
  Coins,
  Crown,
  HelpCircle,
  Sparkles,
  Zap,
} from 'lucide-react';

import { PlayerStats, GameCharacter, GameMap } from './types';
import { INITIAL_CHARACTERS, INITIAL_MAPS, DEFAULT_STATS } from './data';
import GameCanvas, { VoxelAvatar } from './components/GameCanvas';
import StepTracker from './components/StepTracker';
import ShopModal from './components/ShopModal';
import { sfx } from './utils/audio';

export default function App() {
  // Game state
  const [stats, setStats] = useState<PlayerStats>(DEFAULT_STATS);
  const [activeTab, setActiveTab] = useState<'game' | 'steps' | 'shop'>('game');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [toast, setToast] = useState<string | null>(null);

  // Load from local storage on start
  useEffect(() => {
    try {
      const stored = localStorage.getItem('step_crosser_stats');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Safeguard schema upgrades
        setStats({
          ...DEFAULT_STATS,
          ...parsed,
          highScores: {
            ...DEFAULT_STATS.highScores,
            ...(parsed.highScores || {}),
          },
        });
      } else {
        localStorage.setItem('step_crosser_stats', JSON.stringify(DEFAULT_STATS));
      }

      const storedSound = localStorage.getItem('step_crosser_sound');
      if (storedSound !== null) {
        setSoundEnabled(storedSound === 'true');
        sfx.toggleSound(storedSound === 'true');
      }
    } catch (e) {
      console.error('Failed to load storage state', e);
    }
  }, []);

  // Update stats helper and write database synchronization
  const updateStats = (updates: Partial<PlayerStats>) => {
    setStats((prev) => {
      const nextStats = { ...prev, ...updates };
      localStorage.setItem('step_crosser_stats', JSON.stringify(nextStats));
      return nextStats;
    });
  };

  // Toast notifier
  const triggerToast = (msg: string) => {
    setToast(msg);
    // Auto decay
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleSoundToggle = () => {
    const nextSound = !soundEnabled;
    setSoundEnabled(nextSound);
    sfx.toggleSound(nextSound);
    localStorage.setItem('step_crosser_sound', String(nextSound));
  };

  // Select characters and map travels
  const handleSelectCharacter = (charId: string) => {
    updateStats({ currentCharacterId: charId });
    triggerToast('Character equipped!');
  };

  const handleSelectMap = (mapId: string) => {
    updateStats({ currentMapId: mapId });
    triggerToast('Traveling to new terrain zone!');
  };

  // BUY & UNLOCK ACTIONS
  const handleUnlockCharacter = (charId: string, price: number) => {
    const nextUnlocked = [...stats.unlockedCharacterIds, charId];
    updateStats({
      coins: stats.coins - price,
      unlockedCharacterIds: nextUnlocked,
      currentCharacterId: charId, // Auto equip
    });
  };

  const handleUnlockMap = (
    mapId: string,
    priceCoins: number,
    priceSteps: number,
    method: 'coins' | 'steps'
  ) => {
    const nextUnlocked = [...stats.unlockedMapIds, mapId];
    if (method === 'coins') {
      updateStats({
        coins: stats.coins - priceCoins,
        unlockedMapIds: nextUnlocked,
        currentMapId: mapId, // Auto equip
      });
    } else {
      updateStats({
        unlockedMapIds: nextUnlocked,
        currentMapId: mapId, // Auto equip
      });
    }
  };

  // Handle gameOver report from engine
  const handleGameOver = (finalScore: number, coinsCollected: number) => {
    const currentMapId = stats.currentMapId;
    const previousHighScore = stats.highScores[currentMapId] || 0;
    const isNewHighScore = finalScore > previousHighScore;

    const nextHighScores = { ...stats.highScores };
    if (isNewHighScore) {
      nextHighScores[currentMapId] = finalScore;
    }

    const nextCoins = stats.coins + coinsCollected;

    updateStats({
      coins: nextCoins,
      totalCoinsEarned: stats.totalCoinsEarned + coinsCollected,
      highScores: nextHighScores,
    });

    if (isNewHighScore && finalScore > 0) {
      triggerToast(`🎉 New High Score of ${finalScore} lanes on this map!`);
    } else {
      triggerToast(`Run yielded +${coinsCollected} in-game coins!`);
    }
  };

  // Coins incremented in real-time hook
  const handleCoinCollected = () => {
    // We increment coins immediately in general purse so they sync smoothly
    updateStats({
      coins: stats.coins + 1,
      totalCoinsEarned: stats.totalCoinsEarned + 1,
    });
  };

  // Resolve active objects
  const activeChar =
    INITIAL_CHARACTERS.find((c) => c.id === stats.currentCharacterId) ||
    INITIAL_CHARACTERS[0];
  const activeMapObj =
    INITIAL_MAPS.find((m) => m.id === stats.currentMapId) || INITIAL_MAPS[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col antialiased font-sans pb-10">
      
      {/* 1. HEADER HUD NAVBAR */}
      <header className="w-full bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm select-none">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 shadow-md flex items-center justify-center">
              <Footprints className="text-white w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-slate-900 uppercase leading-none">
                Step Crosser
              </h1>
              <span className="text-[9px] text-purple-600 font-mono font-bold uppercase tracking-wider block mt-0.5">
                Arcade Pedometer Running Game
              </span>
            </div>
          </div>

          {/* Core HUD Purse (Persisted Coins & Steps) */}
          <div className="flex items-center space-x-3">
            {/* Steps counter */}
            <div className="bg-slate-50 border border-slate-150 rounded-xl px-3 py-1.5 flex items-center space-x-2">
              <span className="text-[10px] text-slate-400 block font-mono font-semibold uppercase">STEPS:</span>
              <span className="text-xs font-black text-purple-600 font-mono">
                {stats.steps.toLocaleString()}
              </span>
            </div>

            {/* Coins wallet button */}
            <div className="bg-amber-500/10 border border-amber-200 rounded-xl px-3 py-1.5 flex items-center space-x-1.5 shadow-sm">
              <Coins size={14} className="text-amber-500 fill-amber-500 animate-pulse" />
              <span className="text-xs font-black text-amber-800 font-mono">
                {stats.coins.toLocaleString()}
              </span>
            </div>

            {/* Audio synthesizers toggle */}
            <button
              onClick={handleSoundToggle}
              className="p-2 border border-slate-150 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-xl transition cursor-pointer"
              title={soundEnabled ? 'Disable Game Audio' : 'Enable Game Audio'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN APPLICATION WORKSPACE CONTENT */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT INTERACTIVE CONTROLS RAIL & ACTIVE HERO BIO */}
          <div className="lg:col-span-4 space-y-5 select-none">
            {/* Current Active Skin Panel */}
            <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
              <div
                className="absolute top-0 inset-x-0 h-1.5 opacity-90"
                style={{ backgroundColor: activeChar.color }}
              ></div>
              
              {/* Dynamic Animated Avatar Frame with background aura & trail particles */}
              <div className="relative w-28 h-28 my-3 flex items-center justify-center rounded-full bg-slate-50 border border-slate-100/80 shadow-[inset_0_2px_6px_rgba(0,0,0,0.06)] overflow-visible">
                {/* Background glow base linked to character trail Color */}
                <div
                  className="absolute inset-1 rounded-full blur-xl opacity-35 animate-pulse transition-all duration-750"
                  style={{
                    backgroundColor: activeChar.trailColor || activeChar.color,
                  }}
                ></div>

                {/* Outer halo boundary ring */}
                <div 
                  className="absolute inset-[2px] rounded-full border-2 border-dashed opacity-25 animate-[spin_40s_linear_infinite]"
                  style={{
                    borderColor: activeChar.trailColor || activeChar.color,
                  }}
                ></div>

                {/* Animated float particles matching trail color */}
                {Array.from({ length: 12 }).map((_, i) => {
                  const angle = (i * 360) / 12;
                  const delay = i * 0.18;
                  const duration = 2.2 + (i % 3) * 0.4;
                  const size = 3 + (i % 3) * 2; // custom sized particles (3px to 7px)

                  return (
                    <motion.div
                      key={i}
                      className="absolute rounded-full pointer-events-none z-0"
                      style={{
                        width: size,
                        height: size,
                        backgroundColor: activeChar.trailColor || activeChar.color,
                        boxShadow: `0 0 6px ${activeChar.trailColor || activeChar.color}`,
                      }}
                      animate={{
                        x: [
                          Math.cos((angle * Math.PI) / 180) * 36,
                          Math.cos((angle * Math.PI) / 180) * 56,
                          Math.cos(((angle + 20) * Math.PI) / 180) * 42,
                        ],
                        y: [
                          Math.sin((angle * Math.PI) / 180) * 36,
                          Math.sin((angle * Math.PI) / 180) * 56 - (15 + (i % 4) * 8),
                          Math.sin(((angle + 20) * Math.PI) / 180) * 42 - (35 + (i % 4) * 12),
                        ],
                        opacity: [0, 0.85, 0],
                        scale: [0.4, 1.15, 0.1],
                      }}
                      transition={{
                        duration: duration,
                        repeat: Infinity,
                        delay: delay,
                        ease: "easeOut",
                      }}
                    />
                  );
                })}

                {/* 3D dynamic voxel character representation */}
                <span className="relative z-10 select-none flex items-center justify-center">
                  <VoxelAvatar
                    charId={activeChar.id}
                    color={activeChar.color}
                    secondaryColor={activeChar.secondaryColor || ''}
                    width={90}
                    height={90}
                  />
                </span>
              </div>

              <h3 className="text-base font-black text-slate-900 leading-none">{activeChar.name}</h3>
              <p className="text-[10px] font-mono text-slate-400 mt-1 uppercase font-semibold">
                TRAIL: {activeChar.trailColor ? 'Neon Spark' : 'Dust'} • AUDIO: {activeChar.jumpSFX}
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed mt-3 px-2">
                {activeChar.description}
              </p>

              <div className="w-full mt-4 pt-4 border-t border-slate-50 flex items-center justify-between text-[11px]">
                <div className="text-left">
                  <span className="text-slate-400 block uppercase font-mono text-[9px]">TRAVELING ZONE</span>
                  <span className="font-bold text-slate-800">{activeMapObj.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block uppercase font-mono text-[9px]">BEST HEIGHT</span>
                  <span className="font-bold text-purple-600 font-mono">
                    {stats.highScores[stats.currentMapId] || 0} lanes
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Informational Guide */}
            <div className="p-4 bg-gradient-to-tr from-purple-900 to-indigo-950 rounded-2xl text-white shadow-lg space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-purple-300 font-mono flex items-center gap-1.5">
                <HelpCircle size={14} /> Quick Game Play Guide
              </h4>
              <ul className="text-[10px] space-y-2 text-slate-300 leading-normal font-sans">
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-400">⚡️</span>
                  <span><strong>Step Sync:</strong> Get steps by tapping the Sneaker button, shaking your phone, or launching physical workouts.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-400">🪙</span>
                  <span><strong>In-Game Bank:</strong> Swap steps at the bank to buy items. <strong>20 Steps = 1 Coin</strong>.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-400">🏆</span>
                  <span><strong>Store Perks:</strong> Unlock characters and traveled terrain layers using combinations of Coins and Steps.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* MAIN FUNCTIONAL TAB ENGINE */}
          <div className="lg:col-span-8 flex flex-col space-y-5">
            {/* Primary Tab Navigation Controller */}
            <div className="flex border-b border-slate-200 justify-around select-none text-xs font-bold leading-none py-1.5 px-2 bg-white rounded-2xl shadow-sm border border-slate-100">
              <button
                onClick={() => setActiveTab('game')}
                className={`flex-1 py-3 text-center rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'game'
                    ? 'bg-purple-600 text-white font-black shadow-md shadow-purple-600/10'
                    : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Gamepad2 size={15} />
                <span>Play Game</span>
              </button>

              <button
                onClick={() => setActiveTab('steps')}
                className={`flex-1 py-3 text-center rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'steps'
                    ? 'bg-purple-600 text-white font-black shadow-md shadow-purple-600/10'
                    : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Footprints size={15} />
                <span>Pedometer Bank</span>
              </button>

              <button
                onClick={() => setActiveTab('shop')}
                className={`flex-1 py-3 text-center rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'shop'
                    ? 'bg-purple-600 text-white font-black shadow-md shadow-purple-600/10'
                    : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ShoppingBag size={15} />
                <span>Store & Locker</span>
              </button>
            </div>

            {/* TAB SCREENS ROUTING */}
            <div className="flex-1">
              {activeTab === 'game' && (
                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                  <GameCanvas
                    currentMap={activeMapObj}
                    currentCharacter={activeChar}
                    soundEnabled={soundEnabled}
                    onGameOver={handleGameOver}
                    onCoinCollected={handleCoinCollected}
                    onOpenShop={() => setActiveTab('shop')}
                    onOpenSteps={() => setActiveTab('steps')}
                    highScore={stats.highScores[stats.currentMapId] || 0}
                    characters={INITIAL_CHARACTERS}
                    unlockedCharacterIds={stats.unlockedCharacterIds}
                    onSelectCharacter={handleSelectCharacter}
                    onAddCoins={(amount) => updateStats({ coins: stats.coins + amount, totalCoinsEarned: stats.totalCoinsEarned + amount })}
                    coins={stats.coins}
                  />
                </div>
              )}

              {activeTab === 'steps' && (
                <StepTracker
                  stats={stats}
                  onUpdateStats={updateStats}
                  onTriggerToast={triggerToast}
                />
              )}

              {activeTab === 'shop' && (
                <ShopModal
                  stats={stats}
                  characters={INITIAL_CHARACTERS}
                  maps={INITIAL_MAPS}
                  onUnlockCharacter={handleUnlockCharacter}
                  onUnlockMap={handleUnlockMap}
                  onSelectCharacter={handleSelectCharacter}
                  onSelectMap={handleSelectMap}
                  onTriggerToast={triggerToast}
                />
              )}
            </div>

          </div>

        </div>
      </main>

      {/* 3. FLOATING AMBIENT REW WRAPPER TOAST ALERT BANNER */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-850 px-5 py-3 rounded-full text-xs text-slate-100 font-bold tracking-tight shadow-xl flex items-center space-x-2 z-50 pointer-events-none"
          >
            <Sparkles size={14} className="text-yellow-400 animate-pulse flex-shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
