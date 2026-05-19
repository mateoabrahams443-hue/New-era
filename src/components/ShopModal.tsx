import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Sparkles, Coins, HelpCircle, Flame, Footprints, CheckCircle, Lock } from 'lucide-react';
import { GameCharacter, GameMap, PlayerStats } from '../types';
import { INITIAL_CHARACTERS, INITIAL_MAPS } from '../data';
import { sfx } from '../utils/audio';
import { VoxelAvatar } from './GameCanvas';

interface ShopProps {
  stats: PlayerStats;
  characters: GameCharacter[];
  maps: GameMap[];
  onUnlockCharacter: (charId: string, price: number) => void;
  onUnlockMap: (mapId: string, priceCoins: number, priceSteps: number, method: 'coins' | 'steps') => void;
  onSelectCharacter: (charId: string) => void;
  onSelectMap: (mapId: string) => void;
  onTriggerToast: (msg: string) => void;
}

export default function ShopModal({
  stats,
  characters,
  maps,
  onUnlockCharacter,
  onUnlockMap,
  onSelectCharacter,
  onSelectMap,
  onTriggerToast,
}: ShopProps) {
  const [activeTab, setActiveTab] = useState<'characters' | 'maps'>('characters');

  const [gachaState, setGachaState] = useState<{
    isSpinning: boolean;
    spinningEmoji: string;
    prizeReceived: GameCharacter | null;
  }>({
    isSpinning: false,
    spinningEmoji: '❓',
    prizeReceived: null,
  });

  const handleMysteryDraw = () => {
    if (stats.coins < 100) {
      onTriggerToast("Not enough coins! You need 100 🪙 to buy a prize toy.");
      return;
    }
    const lockedChars = characters.filter((c) => !stats.unlockedCharacterIds.includes(c.id));
    if (lockedChars.length === 0) {
      onTriggerToast("You've unlocked all current characters! 🏆 You're a collection master!");
      return;
    }

    sfx.playUnlock();
    setGachaState({
      isSpinning: true,
      spinningEmoji: '🐔',
      prizeReceived: null,
    });

    let ticks = 0;
    const interval = setInterval(() => {
      ticks++;
      // Pick random emoji from character list
      const randomEgg = characters[Math.floor(Math.random() * characters.length)].emoji;
      setGachaState((prev) => ({ ...prev, spinningEmoji: randomEgg }));

      if (ticks >= 14) {
        clearInterval(interval);
        // Determine unowned character
        const winner = lockedChars[Math.floor(Math.random() * lockedChars.length)];
        onUnlockCharacter(winner.id, 100);
        setGachaState({
          isSpinning: false,
          spinningEmoji: winner.emoji,
          prizeReceived: winner,
        });
        sfx.playUnlock();
      }
    }, 120);
  };

  const handleBuyCharacter = (char: GameCharacter) => {
    if (stats.coins < char.price) {
      onTriggerToast(`Requires ${char.price} Coins! Go convert steps first.`);
      return;
    }
    onUnlockCharacter(char.id, char.price);
    sfx.playUnlock();
    onTriggerToast(`Unlocked ${char.name}! ${char.emoji} Select him and jump!`);
  };

  const handleBuyMap = (map: GameMap, method: 'coins' | 'steps') => {
    if (method === 'coins') {
      if (stats.coins < map.priceCoins) {
        onTriggerToast(`Requires ${map.priceCoins} Coins for unlocking!`);
        return;
      }
      onUnlockMap(map.id, map.priceCoins, 0, 'coins');
    } else {
      if (stats.totalStepsAllTime < map.priceSteps) {
        onTriggerToast(`Requires ${map.priceSteps} lifetime cumulative steps to unlock this map! Keep jogging.`);
        return;
      }
      onUnlockMap(map.id, 0, map.priceSteps, 'steps');
    }
    sfx.playUnlock();
    onTriggerToast(`Unlocked the environment: ${map.name}! 🚀 Selected as active map.`);
  };

  return (
    <div className="space-y-6">
      {/* Tab Switch Selector */}
      <div className="flex border-b border-slate-100 justify-around text-xs font-bold select-none p-1 bg-slate-50 border border-slate-100/50 rounded-xl">
        <button
          onClick={() => setActiveTab('characters')}
          className={`flex-1 py-2 text-center rounded-lg transition-all cursor-pointer ${
            activeTab === 'characters'
              ? 'bg-white text-slate-950 shadow-sm font-black'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          🎭 Characters Locker
        </button>

        <button
          onClick={() => setActiveTab('maps')}
          className={`flex-1 py-2 text-center rounded-lg transition-all cursor-pointer ${
            activeTab === 'maps'
              ? 'bg-white text-slate-950 shadow-sm font-black'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          🌍 Map Environments
        </button>
      </div>

      {/* CHARACTERS LISTING TAB */}
      {activeTab === 'characters' && (
        <div className="space-y-6">
          {/* CROSSY ROAD STYLE PRIZE DISPENSER VENDING BOX */}
          <div className="bg-gradient-to-r from-red-600 to-rose-700 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden border-4 border-yellow-400">
            {/* Visual background lines */}
            <div className="absolute inset-0 bg-repeat bg-[linear-gradient(45deg,rgba(255,255,255,0.06)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.06)_50%,rgba(255,255,255,0.06)_75%,transparent_75%,transparent)] bg-[size:24px_24px]"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-5">
              <div className="space-y-1.5 text-center md:text-left">
                <span className="inline-block bg-yellow-400 text-red-950 font-black text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-full px-2">
                  🎁 PRIZE DISPENSER
                </span>
                <h3 className="text-xl font-black tracking-tight leading-tight uppercase font-sans">
                  Mystery Toy Vending Machine
                </h3>
                <p className="text-xs text-rose-100 max-w-sm">
                  Spend <strong className="text-yellow-300">100 coins</strong> on a mystery box prize drop! Get a 100% brand-new random locked voxel companion.
                </p>
              </div>

              {/* Slotted coin interaction block */}
              <div className="flex flex-col items-center bg-slate-950/40 p-4 rounded-2xl border border-white/10 w-full md:w-44 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-950 border-4 border-yellow-400 flex items-center justify-center text-3xl mb-3 shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] relative">
                  {gachaState.isSpinning ? (
                    <span className="animate-bounce inline-block">{gachaState.spinningEmoji}</span>
                  ) : gachaState.prizeReceived ? (
                    <span className="scale-125 duration-300 flex items-center justify-center">
                      <VoxelAvatar
                        charId={gachaState.prizeReceived.id}
                        color={gachaState.prizeReceived.color}
                        secondaryColor={gachaState.prizeReceived.secondaryColor || ''}
                        width={48}
                        height={48}
                      />
                    </span>
                  ) : (
                    <span className="text-yellow-400 fill-yellow-400 animate-pulse">🎁</span>
                  )}
                </div>

                {gachaState.prizeReceived ? (
                  <div className="space-y-1">
                    <p className="text-[10px] text-emerald-400 font-bold uppercase">WINNER!</p>
                    <p className="text-xs font-black truncate max-w-[130px] leading-none mb-2">{gachaState.prizeReceived.name}</p>
                    <button
                      onClick={() => setGachaState((prev) => ({ ...prev, prizeReceived: null }))}
                      className="w-full py-1 bg-white text-slate-950 hover:bg-slate-100 font-bold rounded-lg text-[9px] uppercase transition cursor-pointer"
                    >
                      Awesome
                    </button>
                  </div>
                ) : (
                  <button
                    disabled={gachaState.isSpinning}
                    onClick={handleMysteryDraw}
                    className={`w-full py-2 bg-yellow-400 hover:bg-yellow-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black rounded-xl text-[10px] uppercase tracking-wider shadow-lg transition active:scale-95 cursor-pointer border-b-2 border-yellow-600 ${gachaState.isSpinning ? 'animate-pulse' : ''}`}
                  >
                    {gachaState.isSpinning ? 'SPINNING...' : 'Insert 100 🪙'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Grid list of other characters below */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {characters.map((char) => {
              const isUnlocked = stats.unlockedCharacterIds.includes(char.id);
              const isActive = stats.currentCharacterId === char.id;

            return (
              <div
                key={char.id}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all relative overflow-hidden ${
                  isActive
                    ? 'border-purple-600 bg-purple-50/20 shadow-md ring-2 ring-purple-600/10'
                    : isUnlocked
                    ? 'border-slate-200 bg-white hover:border-slate-300'
                    : 'border-slate-100 bg-slate-50/60 opacity-90'
                }`}
              >
                {/* Visual Indicator Labels */}
                {isActive && (
                  <span className="absolute top-2 right-2 flex items-center gap-1 text-[8px] font-black tracking-widest bg-purple-600 text-white px-2 py-0.5 rounded-full uppercase">
                    ACTIVE
                  </span>
                )}

                <div>
                  <div className="flex items-center space-x-3.5">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shadow-inner overflow-hidden"
                      style={{ backgroundColor: `${char.color}25`, border: `2px solid ${char.color}` }}
                    >
                      <VoxelAvatar
                        charId={char.id}
                        color={char.color}
                        secondaryColor={char.secondaryColor || ''}
                        width={46}
                        height={46}
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                        {char.name}
                        {isUnlocked && <CheckCircle size={13} className="text-emerald-500" />}
                      </h4>
                      <span className="text-[9px] font-mono uppercase font-bold text-slate-400">
                        trail: {char.trailColor ? 'colored' : 'basic'} • audio: {char.jumpSFX}
                      </span>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 leading-normal mt-3">
                    {char.description}
                  </p>
                </div>

                {/* Purchase or select controls row */}
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  {!isUnlocked ? (
                    <>
                      <div className="flex items-center space-x-1">
                        <Coins size={14} className="text-amber-500 fill-amber-500" />
                        <span className="text-xs font-bold text-slate-800 font-mono">{char.price} coins</span>
                      </div>
                      <button
                        onClick={() => handleBuyCharacter(char)}
                        className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black rounded-lg text-[10px] uppercase cursor-pointer transition active:scale-95 border-b-2 border-yellow-700"
                      >
                        Unlock
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-[9px] uppercase font-bold text-emerald-600 font-mono flex items-center gap-1">
                        Unlocks Free
                      </span>
                      <button
                        disabled={isActive}
                        onClick={() => onSelectCharacter(char.id)}
                        className={`px-3.5 py-1.5 font-bold rounded-lg text-[10px] uppercase cursor-pointer transition active:scale-95 ${
                          isActive
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        Equip
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    )}

      {/* MAPS TAB ENVIRONMENT STORES */}
      {activeTab === 'maps' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {maps.map((m) => {
            const isUnlocked = stats.unlockedMapIds.includes(m.id);
            const isActive = stats.currentMapId === m.id;

            return (
              <div
                key={m.id}
                className={`p-5 rounded-2xl border flex flex-col justify-between transition-all relative overflow-hidden ${
                  isActive
                    ? 'border-purple-600 bg-purple-50/20 shadow-md ring-2 ring-purple-600/10'
                    : isUnlocked
                    ? 'border-slate-200 bg-white hover:border-slate-300'
                    : 'border-slate-100 bg-slate-50/60 opacity-90'
                }`}
              >
                {/* Preview color swatch ribbon */}
                <div className="absolute top-0 inset-x-0 h-2.5 flex">
                  <div className="flex-1 opacity-90" style={{ backgroundColor: m.colors.safeZone }}></div>
                  <div className="flex-1 opacity-90" style={{ backgroundColor: m.colors.road }}></div>
                  <div className="flex-1 opacity-90" style={{ backgroundColor: m.colors.river }}></div>
                  <div className="flex-1 opacity-90" style={{ backgroundColor: m.colors.railway }}></div>
                </div>

                <div className="pt-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5 uppercase tracking-wide">
                        {m.name}
                        {isUnlocked && <CheckCircle size={13} className="text-emerald-500" />}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase font-semibold">
                        Theme: {m.theme} • speed: {m.obstacleSpeedMin}-{m.obstacleSpeedMax}px
                      </p>
                    </div>

                    {!isUnlocked && (
                      <span className="p-1.5 rounded-full bg-slate-200/50 text-slate-400">
                        <Lock size={12} />
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400 leading-normal mt-3">
                    {m.description}
                  </p>

                  {/* Map palette visual previews */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <div className="flex items-center space-x-1 text-[9px] font-mono text-slate-500 bg-slate-50 border border-slate-100 rounded px-1.5 py-0.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.colors.safeZone }}></span>
                      <span>Grass</span>
                    </div>
                    <div className="flex items-center space-x-1 text-[9px] font-mono text-slate-500 bg-slate-50 border border-slate-100 rounded px-1.5 py-0.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.colors.road }}></span>
                      <span>Asphalt</span>
                    </div>
                    <div className="flex items-center space-x-1 text-[9px] font-mono text-slate-500 bg-slate-50 border border-slate-100 rounded px-1.5 py-0.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.colors.river }}></span>
                      <span>Streams</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-3.5 border-t border-slate-100">
                  {!isUnlocked ? (
                    <div className="flex flex-col sm:flex-row gap-2 justify-between items-center bg-slate-100/40 p-2 rounded-xl">
                      <div className="text-[10px] text-slate-500 font-mono text-center sm:text-left select-none">
                        Unlock this environment using <strong className="text-slate-800">Coins</strong> or cumulative <strong className="text-slate-800">Steps</strong>!
                      </div>
                      <div className="flex gap-1.5 w-full sm:w-auto mt-2 sm:mt-0 flex-row">
                        <button
                          onClick={() => handleBuyMap(m, 'coins')}
                          className="flex-1 sm:flex-none px-3 py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black rounded-lg text-[9px] uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer border-b border-yellow-700 active:scale-95"
                        >
                          <Coins size={11} fill="currentColor" /> {m.priceCoins} Coins
                        </button>
                        <button
                          onClick={() => handleBuyMap(m, 'steps')}
                          className="flex-1 sm:flex-none px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white font-black rounded-lg text-[9px] uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer border-b border-purple-800 active:scale-95"
                        >
                          <CheckCircle size={11} /> {m.priceSteps} steps
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center">
                      <div className="text-[10px] text-slate-400 font-mono">
                        Map personal Record: <strong className="text-purple-600">{stats.highScores[m.id] || 0} meters</strong>
                      </div>
                      <button
                        disabled={isActive}
                        onClick={() => onSelectMap(m.id)}
                        className={`px-4 py-2 font-bold rounded-lg text-[10px] uppercase cursor-pointer transition active:scale-95 ${
                          isActive
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-black text-white hover:bg-slate-800'
                        }`}
                      >
                        {isActive ? 'Active Map' : 'Travel Zone'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
