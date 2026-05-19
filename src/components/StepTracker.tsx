import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Footprints, Dumbbell, TrendingUp, RefreshCw, Zap, Plus, Flame, Sparkles } from 'lucide-react';
import { PlayerStats, SimulationActivity } from '../types';
import { ACTIVITIES } from '../data';
import { sfx } from '../utils/audio';

interface StepTrackerProps {
  stats: PlayerStats;
  onUpdateStats: (updates: Partial<PlayerStats>) => void;
  onTriggerToast: (msg: string) => void;
}

export default function StepTracker({ stats, onUpdateStats, onTriggerToast }: StepTrackerProps) {
  // Workout simulation states
  const [activeActivity, setActiveActivity] = useState<SimulationActivity | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [stepsPending, setStepsPending] = useState<number>(0);
  const [sessionProgress, setSessionProgress] = useState<number>(0);

  // Conversion rates: 20 steps = 1 gold coin
  const CONVERSION_RATE = 20;
  const [conversionSteps, setConversionSteps] = useState<number>(0);

  // Shake sensor state
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [lastShake, setLastShake] = useState<number>(0);

  // Handle local shake step trigger if orientation permissions are allowed
  useEffect(() => {
    let handleMotion: (e: DeviceMotionEvent) => void;

    if (sensorActive) {
      handleMotion = (event: DeviceMotionEvent) => {
        const acc = event.accelerationIncludingGravity;
        if (!acc) return;
        const speed = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
        const threshold = 17.5; // Shake movement limit
        const now = Date.now();

        if (speed > threshold && now - lastShake > 320) {
          setLastShake(now);
          // Trigger shake step!
          onUpdateStats({
            steps: stats.steps + 2,
            totalStepsAllTime: stats.totalStepsAllTime + 2,
          });
          sfx.playJump('high');
        }
      };
      window.addEventListener('devicemotion', handleMotion);
    }

    return () => {
      if (handleMotion) {
        window.removeEventListener('devicemotion', handleMotion);
      }
    };
  }, [sensorActive, stats.steps, stats.totalStepsAllTime]);

  const toggleSensor = () => {
    if (!sensorActive) {
      // Prompt orientation permissions on newer browsers
      if (
        typeof DeviceMotionEvent !== 'undefined' &&
        typeof (DeviceMotionEvent as any).requestPermission === 'function'
      ) {
        (DeviceMotionEvent as any)
          .requestPermission()
          .then((permissionState: string) => {
            if (permissionState === 'granted') {
              setSensorActive(true);
              onTriggerToast('Device motion triggers active! Shake your phone to take steps.');
            } else {
              onTriggerToast('Sensor permission denied');
            }
          })
          .catch((e: Error) => {
            console.error('Sensor error', e);
            setSensorActive(true); // fallback attempt
          });
      } else {
        setSensorActive(true);
        onTriggerToast('Sensor active! Feel free to walk or shake.');
      }
    } else {
      setSensorActive(false);
      onTriggerToast('Sensor disabled.');
    }
  };

  // Sneaker tap incremental steps
  const handleSneakerTap = () => {
    const increment = 1;
    onUpdateStats({
      steps: stats.steps + increment,
      totalStepsAllTime: stats.totalStepsAllTime + increment,
    });
    // Tiny subtle popping sound
    sfx.playJump('low');
  };

  // Launch Workout simulator loops
  const startWorkout = (activity: SimulationActivity) => {
    if (activeActivity) {
      onTriggerToast('You are already in an active workout session!');
      return;
    }
    setActiveActivity(activity);
    setSecondsLeft(activity.durationSeconds);
    setStepsPending(0);
    setSessionProgress(0);
    onTriggerToast(`Starting ${activity.name}! Get moving...`);
  };

  // Workout timing ticks
  useEffect(() => {
    if (!activeActivity) return;

    const tickSteps = Math.ceil(activeActivity.stepsGranted / activeActivity.durationSeconds);

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Finish workout!
          const actualGranted = activeActivity.stepsGranted;
          onUpdateStats({
            steps: stats.steps + actualGranted,
            totalStepsAllTime: stats.totalStepsAllTime + actualGranted,
          });
          onTriggerToast(`Workout Completed! You logged +${actualGranted} steps! 🎉`);
          sfx.playUnlock();
          setActiveActivity(null);
          return 0;
        }

        const nextSeconds = prev - 1;
        // update pending increments
        setStepsPending((prevPending) => prevPending + tickSteps);
        // update progress ratio
        const passed = activeActivity.durationSeconds - nextSeconds;
        setSessionProgress((passed / activeActivity.durationSeconds) * 100);

        // Sound beat
        sfx.playJump('funny');

        return nextSeconds;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeActivity, stats.steps, stats.totalStepsAllTime]);

  // Adjust conversion steps count matching stats bounds
  useEffect(() => {
    if (conversionSteps > stats.steps) {
      setConversionSteps(stats.steps);
    }
  }, [stats.steps]);

  // Handle step swap for tokens
  const handleStepConversion = (exactSteps: number) => {
    if (exactSteps < CONVERSION_RATE) {
      onTriggerToast(`Requires at least ${CONVERSION_RATE} steps to convert!`);
      return;
    }

    const stepsToConsume = Math.floor(exactSteps / CONVERSION_RATE) * CONVERSION_RATE;
    const coinsEarned = Math.floor(stepsToConsume / CONVERSION_RATE);

    onUpdateStats({
      steps: stats.steps - stepsToConsume,
      coins: stats.coins + coinsEarned,
      totalCoinsEarned: stats.totalCoinsEarned + coinsEarned,
    });

    sfx.playConvert();
    onTriggerToast(`Success! Converted ${stepsToConsume} steps into +${coinsEarned} Coins 🪙`);

    if (conversionSteps >= stepsToConsume) {
      setConversionSteps(prev => prev - stepsToConsume);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. SNEAKER TAP PUSH AREA & STAT PANEL */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Statistics highlightsCard */}
        <div className="md:col-span-1 bg-white border border-slate-100 p-5 rounded-2xl flex flex-col justify-between shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50 rounded-full select-none -translate-y-6 translate-x-6 opacity-40"></div>
          <div>
            <div className="flex items-center space-x-2 text-purple-600 font-bold text-xs uppercase font-mono mb-2">
              <Zap size={14} className="animate-pulse" />
              <span>Step Balance</span>
            </div>
            <p className="text-4xl font-black text-slate-900 font-mono tracking-tight leading-none mt-1">
              {stats.steps.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">
              Pending Exchange
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>All-time:</span>
            <span className="font-bold text-slate-800">{stats.totalStepsAllTime.toLocaleString()} m</span>
          </div>
        </div>

        {/* Sneaker Active Tap Button Card */}
        <div className="md:col-span-2 bg-gradient-to-tr from-slate-900 to-zinc-950 p-5 rounded-3xl text-white shadow-xl flex flex-col md:flex-row items-center gap-5 justify-between">
          <div className="space-y-1.5 flex-1 text-center md:text-left">
            <h4 className="text-sm font-black uppercase tracking-widest text-emerald-400 font-mono flex items-center justify-center md:justify-start gap-1">
              <Flame size={15} className="animate-bounce" /> Tap Station
            </h4>
            <p className="text-xs text-slate-300 leading-normal">
              Not moving on foot? Tap the athletic sneakers below to take manual digital steps or toggle active mobile physics tracking!
            </p>
            
            {/* Mobile sensor toggle */}
            <button
              onClick={toggleSensor}
              className={`text-[10px] mt-2 font-mono px-3.5 py-1.5 rounded-lg border font-bold uppercase transition active:scale-95 cursor-pointer ${
                sensorActive 
                  ? 'bg-emerald-500/10 border-emerald-400 hover:bg-emerald-500/20 text-emerald-300' 
                  : 'bg-white/10 border-white/20 hover:bg-white/15 text-white'
              }`}
            >
              {sensorActive ? '🟢 Shake Sensor Active' : '📳 Enable Shake Steps'}
            </button>
          </div>

          <div className="flex-shrink-0 flex items-center justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92, rotate: -3 }}
              onClick={handleSneakerTap}
              className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full shadow-2xl shadow-emerald-400/20 border-4 border-slate-900 active:shadow-inner flex items-center justify-center relative cursor-pointer"
            >
              <span className="text-4xl">👟</span>
              <span className="absolute -bottom-1 px-2.5 py-0.5 bg-emerald-700 text-[8px] border border-slate-900 font-black rounded-full uppercase tracking-widest text-white">
                STEP +1
              </span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* 2. WORKOUT SIMULATION TRAINING NODES */}
      <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
              <Dumbbell className="text-purple-600 w-4.5 h-4.5" /> Physical Training Gym
            </h3>
            <p className="text-[11px] text-slate-400">Lock into simulated training sessions to auto-log heavy packages of steps under countdown active runs.</p>
          </div>
        </div>

        {/* Training countdown dialog */}
        <AnimatePresence>
          {activeActivity && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-4 rounded-xl bg-purple-50/50 border border-purple-100 flex flex-col items-center justify-center text-center overflow-hidden"
            >
              <span className="text-4xl animate-bounce mb-1">{activeActivity.icon}</span>
              <h4 className="text-xs font-black uppercase text-purple-900 font-mono">
                {activeActivity.name} session
              </h4>
              <p className="text-[10px] text-purple-600 max-w-xs leading-normal mt-1 mb-3">
                Do physical exercises in real life (jogging back and forth, jumping jacks) while the step generator completes synchronization!
              </p>

              {/* Progress Bar counters */}
              <div className="w-full max-w-xs space-y-1">
                <div className="w-full bg-purple-200/50 h-3 rounded-full overflow-hidden border border-purple-200">
                  <div
                    className="bg-purple-600 h-full transition-all duration-1000"
                    style={{ width: `${sessionProgress}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-purple-800 font-bold px-1">
                  <span>{secondsLeft}s left</span>
                  <span>+{stepsPending} steps syncing</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Activity nodes cards list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACTIVITIES.map((act) => {
            const isSelectable = !activeActivity;
            return (
              <div
                key={act.id}
                className={`p-4 rounded-xl border flex flex-col justify-between hover:shadow-md transition ${
                  activeActivity?.id === act.id 
                    ? 'border-purple-600 bg-purple-50/20' 
                    : 'bg-slate-50/50 border-slate-100'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-2xl">{act.icon}</span>
                    <span className="text-[9px] font-mono px-2 py-0.5 bg-slate-200 text-slate-700 font-bold uppercase rounded-full">
                      {act.durationSeconds}s
                    </span>
                  </div>
                  <h5 className="text-xs font-bold text-slate-900 truncate mt-1">
                    {act.name}
                  </h5>
                  <p className="text-[10px] text-slate-400 mt-1 leading-normal line-clamp-2">
                    {act.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-mono">REWARD</span>
                    <span className="text-xs font-bold text-purple-600">+{act.stepsGranted} Steps</span>
                  </div>
                  <button
                    disabled={!isSelectable}
                    onClick={() => startWorkout(act)}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white font-bold rounded-lg text-[10px] uppercase cursor-pointer transition active:scale-95"
                  >
                    Start
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. COINS CONVERSION EXCHANGE BANK TERMINAL */}
      <div className="bg-gradient-to-tr from-yellow-500/5 to-amber-500/10 border border-yellow-200/50 p-5 rounded-2xl shadow-sm flex flex-col lg:flex-row gap-5 items-center justify-between">
        <div className="space-y-1 text-center lg:text-left">
          <h3 className="text-sm font-black text-amber-800 uppercase tracking-tight flex items-center justify-center lg:justify-start gap-1">
            <Sparkles className="text-amber-600 w-4.5 h-4.5" /> STEP EXCHANGE BANK & TREASURY
          </h3>
          <p className="text-[11px] text-amber-700 max-w-lg leading-normal">
            Convert logged steps into high-value arcade Coins to purchase map extensions and characters. <br />
            Exchange Rate: <strong className="text-amber-800 font-mono">{CONVERSION_RATE} Steps = 1 Coin 🪙</strong>
          </p>
        </div>

        <div className="bg-white border border-yellow-100 p-4 rounded-xl flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
          {/* Conversions adjustment */}
          <div className="space-y-1.5 w-full sm:w-48 text-left">
            <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-slate-600">
              <span>Steps to convert</span>
              <span className="font-bold text-purple-600">{conversionSteps} steps</span>
            </div>
            {/* Slider */}
            <input
              type="range"
              min={0}
              max={Math.floor(stats.steps / CONVERSION_RATE) * CONVERSION_RATE}
              step={CONVERSION_RATE}
              value={conversionSteps}
              onChange={(e) => setConversionSteps(Number(e.target.value))}
              className="w-full accent-yellow-500 cursor-pointer h-1.5 bg-slate-100 rounded-lg"
              disabled={stats.steps < CONVERSION_RATE}
            />
            {/* Output value prediction */}
            <div className="text-[10px] text-slate-400 font-mono">
              Yields: <strong className="text-amber-600">+{Math.floor(conversionSteps / CONVERSION_RATE)} Coins</strong>
            </div>
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            {/* Convert Custom Select Slider */}
            <button
              onClick={() => handleStepConversion(conversionSteps)}
              disabled={conversionSteps < CONVERSION_RATE}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-40 text-slate-950 font-black rounded-lg text-[10px] uppercase cursor-pointer border-b-2 border-yellow-700 active:scale-95 transition"
            >
              Exchange
            </button>

            {/* Direct bulk conversions */}
            <button
              onClick={() => handleStepConversion(stats.steps)}
              disabled={stats.steps < CONVERSION_RATE}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-bold rounded-lg text-[10px] uppercase cursor-pointer active:scale-95 transition"
            >
              All ({Math.floor(stats.steps / CONVERSION_RATE) * CONVERSION_RATE} s)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
