import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Anchor, Check, Gauge, Heart, Waves, Wind } from 'lucide-react';
import type { GameComponentProps, GamePhase } from '../../types';
import { GameLayout } from '../../components/GameLayout';
import { GameHeader } from '../../components/GameHeader';
import { GameButton } from '../../components/GameButton';
import { GameResult } from '../../components/GameResult';
import { useGameTimer, formatTime } from '../../utils/timer';
import { soundEngine } from '../../utils/sound';
import { CampusRaftRallyIllustration } from './CampusRaftRallyIllustration';
import {
  advanceRaftRace,
  CHECKPOINTS,
  createInitialRaftRace,
  RACE_LENGTH,
  RIVER_HAZARDS,
  scoreRaftRace,
  type CrewInput,
  type RaftRaceState,
} from './logic';

type CrewSide = 'port' | 'starboard';

function RiverScene({ race }: { race: RaftRaceState }) {
  const boatX = 180 + race.lane * 76;
  const visibleHazards = RIVER_HAZARDS.filter(
    (hazard) =>
      !race.passedHazards.includes(hazard.id) &&
      hazard.distance - race.distance >= 0 &&
      hazard.distance - race.distance < 390,
  );
  const visibleCheckpoints = CHECKPOINTS.filter(
    (checkpoint) =>
      !race.passedCheckpoints.includes(checkpoint) &&
      checkpoint - race.distance >= 0 &&
      checkpoint - race.distance < 390,
  );

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[#5EEAD4]/30 bg-[#082D35] shadow-[0_18px_45px_rgba(0,0,0,0.35)]">
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D9FFF7]/75">
        <span className="inline-flex items-center gap-1.5"><Waves className="h-3.5 w-3.5" /> Campus river</span>
        <span>Finish line ahead</span>
      </div>
      <svg
        viewBox="0 0 360 250"
        role="img"
        aria-label="A wooden raft travelling down a winding campus river"
        className="block h-[250px] w-full sm:h-[286px]"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="raft-water" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0D6670" />
            <stop offset="52%" stopColor="#0B8990" />
            <stop offset="100%" stopColor="#07505E" />
          </linearGradient>
          <linearGradient id="raft-wood" x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#F4C889" />
            <stop offset="100%" stopColor="#A96B3E" />
          </linearGradient>
          <filter id="raft-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect width="360" height="250" fill="#164B3D" />
        <path d="M0 0 H88 C49 51 126 77 74 124 C34 160 106 196 61 250 H0 Z" fill="#266C4B" />
        <path d="M360 0 H279 C322 51 247 82 298 128 C341 167 265 202 311 250 H360 Z" fill="#266C4B" />
        <path d="M80 -15 C35 42 132 72 83 122 C39 169 116 201 70 270 H293 C338 205 244 168 294 122 C337 75 242 43 288 -15 Z" fill="url(#raft-water)" stroke="#72E5CB" strokeOpacity=".55" strokeWidth="5" />
        <path d="M102 -15 C59 44 151 73 104 122 C60 169 137 201 91 270" fill="none" stroke="#A7FFF0" strokeOpacity=".27" strokeWidth="3" strokeDasharray="13 17" />
        <path d="M259 -15 C301 44 211 73 256 122 C302 169 224 201 269 270" fill="none" stroke="#A7FFF0" strokeOpacity=".25" strokeWidth="3" strokeDasharray="10 19" />
        <g fill="#D9A66A" opacity=".75">
          <circle cx="29" cy="34" r="4" /><circle cx="42" cy="93" r="3" /><circle cx="22" cy="177" r="5" />
          <circle cx="336" cy="49" r="4" /><circle cx="319" cy="148" r="3" /><circle cx="342" cy="211" r="5" />
        </g>
        {visibleCheckpoints.map((checkpoint) => {
          const remaining = checkpoint - race.distance;
          const y = 12 + (1 - remaining / 390) * 170;
          return (
            <g key={checkpoint} transform={\`translate(180 \${y})\`} opacity=".95">
              <path d="M-71 17 V-18 Q-71 -32 -57 -32 H57 Q71 -32 71 -18 V17" fill="none" stroke="#FBBF24" strokeWidth="5" filter="url(#raft-glow)" />
              <path d="M-79 18 H79" stroke="#FFF1F5" strokeOpacity=".65" strokeWidth="3" />
              <text y="-39" textAnchor="middle" fill="#FFF1F5" fontSize="9" fontWeight="700" letterSpacing="1.2">CHECKPOINT</text>
            </g>
          );
        })}
        {visibleHazards.map((hazard) => {
          const remaining = hazard.distance - race.distance;
          const y = 12 + (1 - remaining / 390) * 170;
          const x = 180 + hazard.lane * 76;
          return (
            <g key={hazard.id} transform={\`translate(\${x} \${y})\`}>
              {hazard.label === 'River rock' ? (
                <g>
                  <ellipse cy="5" rx="19" ry="8" fill="#052E35" opacity=".55" />
                  <path d="M-17 4 Q-22 -8 -10 -13 Q0 -22 11 -11 Q22 -6 16 5 Q0 10 -17 4 Z" fill="#A7A9B0" stroke="#E8ECF1" strokeWidth="2" />
                  <path d="M-8 -9 L-2 -15 L5 -10" fill="none" stroke="#F8FAFC" strokeOpacity=".6" strokeWidth="2" />
                </g>
              ) : (
                <g>
                  <ellipse cy="6" rx="22" ry="8" fill="#052E35" opacity=".5" />
                  <rect x="-17" y="-7" width="34" height="17" rx="5" fill={hazard.label === 'Campus buoy' ? '#FF85BE' : '#C58A56'} stroke="#FFF1F5" strokeWidth="1.6" />
                  <path d="M-10 -7 V9 M0 -7 V9 M10 -7 V9" stroke="#FFF1F5" strokeOpacity=".5" strokeWidth="1.5" />
                  {hazard.label === 'Campus buoy' && <path d="M-5 -10 Q0 -19 5 -10" fill="none" stroke="#FBBF24" strokeWidth="3" />}
                </g>
              )}
            </g>
          );
        })}
        <g transform={\`translate(\${boatX} 192) rotate(\${race.lane * 8})\`}>
          <ellipse cy="19" rx="42" ry="12" fill="#062B32" opacity=".45" />
          <path d="M-40 -16 Q0 -26 40 -16 L31 20 Q0 31 -31 20 Z" fill="url(#raft-wood)" stroke="#5C3425" strokeWidth="3" />
          <path d="M-31 -14 L-24 21 M-11 -19 L-8 25 M10 -19 L9 25 M30 -14 L24 21" stroke="#764529" strokeWidth="3" opacity=".72" />
          <path d="M-34 -3 Q0 5 34 -3" fill="none" stroke="#FFF0C9" strokeOpacity=".7" strokeWidth="2" />
          <circle cx="-19" cy="-13" r="8" fill="#FF85BE" stroke="#5A214A" strokeWidth="2" />
          <circle cx="0" cy="-19" r="8" fill="#FBBF24" stroke="#6D4B1D" strokeWidth="2" />
          <circle cx="19" cy="-13" r="8" fill="#5EEAD4" stroke="#145B55" strokeWidth="2" />
          <path d="M-22 -15 L-17 -15 M-3 -21 L2 -21 M16 -15 L21 -15" stroke="#190819" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-28 -28 Q-19 -38 -9 -28 M9 -28 Q19 -38 28 -28" fill="none" stroke="#FFF1F5" strokeWidth="3" strokeLinecap="round" opacity=".85" />
        </g>
        <text x="180" y="239" textAnchor="middle" fill="#E7FFF8" fontSize="8" fontWeight="700" letterSpacing="1.4" opacity=".8">CREW RAFT</text>
      </svg>
      <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between text-[10px] font-semibold text-white/80">
        <span>PORT ←</span><span>→ STARBOARD</span>
      </div>
    </div>
  );
}

export function CampusRaftRallyGame({ onBack, onComplete, onScoreUpdate, bestScore }: GameComponentProps) {
  const [phase, setPhase] = useState<GamePhase>('loading');
  const [race, setRace] = useState<RaftRaceState>(() => createInitialRaftRace());
  const [charges, setCharges] = useState<CrewInput>({ port: false, starboard: false });
  const [chargePercent, setChargePercent] = useState({ port: 0, starboard: 0 });
  const [eventMessage, setEventMessage] = useState('Your crew is ready at the boathouse.');
  const [finalResult, setFinalResult] = useState<ReturnType<typeof buildResult> | null>(null);
  const timer = useGameTimer({ mode: 'stopwatch', autoStart: false });
  const raceRef = useRef(race);
  const heldRef = useRef<CrewInput>({ port: false, starboard: false });
  const chargeRef = useRef({ port: 0, starboard: 0 });
  const finishedRef = useRef(false);
  const syncReleaseLockRef = useRef(false);
  const elapsedRef = useRef(0);

  const finishRace = useCallback((finalRace: RaftRaceState) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timer.pause();
    const result = buildResult(finalRace, elapsedRef.current);
    setRace(finalRace);
    setFinalResult(result);
    setPhase('result');
    onScoreUpdate?.(result.score);
    onComplete?.(result);
    soundEngine.win();
  }, [onComplete, onScoreUpdate, timer.pause]);

  const startRace = useCallback(() => {
    const initial = createInitialRaftRace();
    raceRef.current = initial;
    setRace(initial);
    heldRef.current = { port: false, starboard: false };
    chargeRef.current = { port: 0, starboard: 0 };
    syncReleaseLockRef.current = false;
    elapsedRef.current = 0;
    finishedRef.current = false;
    setCharges({ port: false, starboard: false });
    setChargePercent({ port: 0, starboard: 0 });
    setEventMessage('Hold either crew button to charge. Release to burst!');
    setFinalResult(null);
    timer.reset(0);
    timer.start();
    setPhase('playing');
    soundEngine.tap();
  }, [timer.reset, timer.start]);

  const beginHold = useCallback((side: CrewSide, event?: ReactPointerEvent<HTMLButtonElement>) => {
    event?.preventDefault();
    if (phase !== 'playing' || heldRef.current[side] || raceRef.current.fuel <= 0) return;
    if (event) {
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* webview may not support capture */ }
    }
    heldRef.current = { ...heldRef.current, [side]: true };
    setCharges({ ...heldRef.current });
    soundEngine.tap();
  }, [phase]);

  const releaseHold = useCallback((side: CrewSide) => {
    if (!heldRef.current[side]) return;
    const ownCharge = chargeRef.current[side];
    const otherSide: CrewSide = side === 'port' ? 'starboard' : 'port';
    const otherCharge = chargeRef.current[otherSide];
    heldRef.current = { ...heldRef.current, [side]: false };
    setCharges({ ...heldRef.current });

    // A two-finger release is one shared surge, not one surge per finger.
    if (syncReleaseLockRef.current) {
      if (!heldRef.current.port && !heldRef.current.starboard) {
        syncReleaseLockRef.current = false;
        chargeRef.current = { port: 0, starboard: 0 };
        setChargePercent({ port: 0, starboard: 0 });
      }
      return;
    }

    const synced = ownCharge >= 0.28 && otherCharge >= 0.28;
    if (synced) syncReleaseLockRef.current = true;
    const power = synced ? 1 : Math.max(0.18, Math.min(0.78, ownCharge * 0.72));
    const next: RaftRaceState = {
      ...raceRef.current,
      boost: Math.max(raceRef.current.boost, power),
      syncSurges: raceRef.current.syncSurges + (synced ? 1 : 0),
    };
    raceRef.current = next;
    setRace(next);

    if (!heldRef.current.port && !heldRef.current.starboard) {
      chargeRef.current = { port: 0, starboard: 0 };
      setChargePercent({ port: 0, starboard: 0 });
    }
    setEventMessage(synced ? 'SYNC SURGE! Both crews launched together. ⚡' : 'Crew burst released! Keep the raft on course.');
    soundEngine.pop();
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    let previous = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.08, (now - previous) / 1_000);
      previous = now;
      elapsedRef.current += dt;
      for (const side of ['port', 'starboard'] as const) {
        if (heldRef.current[side] && raceRef.current.fuel > 0) {
          chargeRef.current[side] = Math.min(1, chargeRef.current[side] + dt * 0.74);
        }
      }
      const result = advanceRaftRace(raceRef.current, heldRef.current, dt);
      raceRef.current = result.state;
      setRace(result.state);
      setChargePercent({ port: chargeRef.current.port, starboard: chargeRef.current.starboard });
      if (result.events.length > 0) {
        const last = result.events[result.events.length - 1];
        setEventMessage(last.message);
        if (result.events.some((item) => item.type === 'collision')) soundEngine.miss();
        else soundEngine.correct();
      }
      if (result.state.distance >= RACE_LENGTH) finishRace(result.state);
    }, 50);
    return () => window.clearInterval(interval);
  }, [finishRace, phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const keyToSide = (key: string): CrewSide | 'both' | null => {
      const normalized = key.toLowerCase();
      if (normalized === 'a' || normalized === 'arrowleft') return 'port';
      if (normalized === 'd' || normalized === 'arrowright') return 'starboard';
      if (normalized === ' ') return 'both';
      return null;
    };
    const down = (event: KeyboardEvent) => {
      const side = keyToSide(event.key);
      if (!side) return;
      event.preventDefault();
      if (side === 'both') { beginHold('port'); beginHold('starboard'); }
      else beginHold(side);
    };
    const up = (event: KeyboardEvent) => {
      const side = keyToSide(event.key);
      if (!side) return;
      event.preventDefault();
      if (side === 'both') { releaseHold('port'); releaseHold('starboard'); }
      else releaseHold(side);
    };
    const blur = () => { releaseHold('port'); releaseHold('starboard'); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [beginHold, phase, releaseHold]);

  useEffect(() => () => {
    heldRef.current = { port: false, starboard: false };
  }, []);

  const progress = Math.max(0, Math.min(100, (race.distance / RACE_LENGTH) * 100));
  const score = scoreRaftRace(race);

  if (phase === 'result' && finalResult) {
    return (
      <GameLayout>
        <GameResult
          result={finalResult}
          bestScore={bestScore}
          isNewBest={finalResult.score > (bestScore ?? 0)}
          illustration={<CampusRaftRallyIllustration className="h-24 w-24" />}
          onRestart={startRace}
          onExit={onBack}
        />
      </GameLayout>
    );
  }

  return (
    <GameLayout>
      <GameHeader
        title="Campus Raft Rally"
        subtitle="Hold, charge and launch your crew down the river."
        onBack={onBack}
        onRestart={phase === 'playing' ? startRace : undefined}
        scoreLabel={phase === 'playing' ? score.toLocaleString() + ' pts' : undefined}
        timeLabel={phase === 'playing' ? formatTime(timer.elapsedSeconds) : undefined}
        titleIcon={<Waves className="h-5 w-5 text-[#5EEAD4]" />}
      />
      {phase === 'loading' ? (
        <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center py-5">
          <div className="cc-panel-glow rounded-[30px] p-5 text-center sm:p-8">
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[#0A3E43] ring-1 ring-[#5EEAD4]/40">
              <CampusRaftRallyIllustration className="h-24 w-24" />
            </div>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#5EEAD4]/25 bg-[#0D5B5B]/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9CF4DF]">
              <Anchor className="h-3.5 w-3.5" /> Solo captain · AI crew
            </p>
            <h2 className="cc-font-display cc-text-glow mt-3 text-3xl font-bold text-[#FFF1F5] sm:text-4xl">Rally your crew.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#E5C3D8]">
              Steer a shared raft through the campus river, dodge floating obstacles and hit every checkpoint.
            </p>
            <div className="mx-auto mt-6 grid max-w-lg grid-cols-1 gap-3 text-left sm:grid-cols-3">
              <Rule icon={<Wind className="h-5 w-5 text-[#FF85BE]" />} title="Hold to charge" copy="Hold Port or Starboard, then release for a burst." />
              <Rule icon={<Waves className="h-5 w-5 text-[#5EEAD4]" />} title="Sync the crew" copy="Charge both sides together for a straight surge." />
              <Rule icon={<Check className="h-5 w-5 text-[#FBBF24]" />} title="Clear checkpoints" copy="Avoid rocks, logs and buoys to score bonus points." />
            </div>
            <div className="mt-7 flex flex-col items-center gap-3">
              <GameButton size="lg" onClick={startRace}><Heart className="h-4 w-4 fill-current" /> Start the rally</GameButton>
              <p className="text-[10px] text-[#AB82A5]">Single-player web game with AI crew. Online squad rooms are a separate backend integration.</p>
            </div>
          </div>
        </section>
      ) : (
        <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 pb-2 pt-1">
          <div className="grid grid-cols-3 gap-2">
            <Metric label="Speed" value={String(Math.round(race.speed))} icon={<Gauge className="h-4 w-4 text-[#5EEAD4]" />} />
            <Metric label="Distance" value={Math.floor(progress) + '%'} />
            <Metric label="Fuel" value={Math.round(race.fuel) + '%'} />
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#FFF1F5]/10">
            <div className="h-full rounded-full bg-gradient-to-r from-[#5EEAD4] via-[#FF85BE] to-[#FBBF24] transition-[width] duration-100" style={{ width: progress + '%' }} />
          </div>
          <RiverScene race={race} />
          <div className="rounded-2xl border border-[#FF2997]/25 bg-[#260B2C]/65 p-3">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-[#FFF1F5]" aria-live="polite">{eventMessage}</span>
              <span className="shrink-0 font-mono text-[#FF85BE]">{race.checkpoints}/3 gates</span>
            </div>
            <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-black/30">
              <div className="rounded-full bg-[#5EEAD4] transition-[width]" style={{ width: race.fuel + '%' }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <CrewControl side="port" title="Port crew" hint="Hold A / ←" charge={chargePercent.port} held={charges.port} onDown={(event) => beginHold('port', event)} onUp={() => releaseHold('port')} />
            <CrewControl side="starboard" title="Starboard crew" hint="Hold D / →" charge={chargePercent.starboard} held={charges.starboard} onDown={(event) => beginHold('starboard', event)} onUp={() => releaseHold('starboard')} />
          </div>
          <p className="text-center text-[10px] text-[#AB82A5]">Tip: use two fingers to charge both crews together, then release for a SYNC SURGE.</p>
        </section>
      )}
    </GameLayout>
  );
}

function buildResult(race: RaftRaceState, durationSeconds: number) {
  const score = scoreRaftRace(race);
  return {
    gameId: 'campus-raft-rally' as const,
    title: race.collisions === 0 ? 'Campus River Champions!' : 'You Made It to the Finish!',
    score,
    maxScore: 2_000,
    won: true,
    durationSeconds: Math.round(durationSeconds),
    summary: race.collisions === 0
      ? 'A flawless run. Your crew read the river like a campus timetable.'
      : 'The raft took a few splashes, but your crew crossed the finish line together.',
    details: [
      { label: 'Checkpoints', value: race.checkpoints + '/3' },
      { label: 'Clean passes', value: String(race.cleanPasses) },
      { label: 'River splashes', value: String(race.collisions) },
      { label: 'Sync surges', value: String(race.syncSurges) },
    ],
    timestamp: Date.now(),
  };
}

function Rule({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) {
  return (
    <div className="rounded-2xl border border-[#FF85BE]/20 bg-[#190819]/55 p-3">
      {icon}
      <p className="mt-2 text-xs font-bold text-[#FFF1F5]">{title}</p>
      <p className="mt-1 text-[11px] leading-relaxed text-[#AB82A5]">{copy}</p>
    </div>
  );
}

function Metric({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#5EEAD4]/20 bg-[#082D35]/85 px-3 py-2.5">
      <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#8FDCCF]">{label}</p>
      <p className="mt-1 inline-flex items-center gap-1.5 text-lg font-bold text-white cc-font-mono">
        {icon}{value}
      </p>
    </div>
  );
}

function CrewControl({
  side, title, hint, charge, held, onDown, onUp,
}: {
  side: CrewSide;
  title: string;
  hint: string;
  charge: number;
  held: boolean;
  onDown: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onUp: () => void;
}) {
  const isPort = side === 'port';
  return (
    <button
      type="button"
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onLostPointerCapture={onUp}
      onContextMenu={(event) => event.preventDefault()}
      aria-pressed={held}
      aria-label={title + '. Hold to charge and release to burst.'}
      className={
        'group relative flex min-h-[108px] select-none flex-col items-center justify-center overflow-hidden rounded-2xl border px-3 py-4 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF1F5] ' +
        (isPort ? 'border-[#FF85BE]/55 bg-[#5D173F]/75 active:bg-[#8A2058]' : 'border-[#5EEAD4]/55 bg-[#0C5353]/75 active:bg-[#0C7774]') +
        (held ? ' scale-[0.98] shadow-[0_0_30px_rgba(94,234,212,0.22)]' : '')
      }
      style={{ touchAction: 'none' }}
    >
      <span className={'absolute inset-x-0 bottom-0 origin-left transition-[height] duration-75 ' + (isPort ? 'bg-[#FF2997]/25' : 'bg-[#5EEAD4]/25')} style={{ height: Math.round(charge * 100) + '%' }} />
      <span className="relative z-10 text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">{isPort ? '← Left side' : 'Right side →'}</span>
      <span className="relative z-10 mt-1 text-lg font-extrabold text-white">{held ? 'Charging…' : title}</span>
      <span className="relative z-10 mt-1 text-[10px] font-medium text-white/70">{held ? Math.round(charge * 100) + '% charged · release!' : hint}</span>
    </button>
  );
}
