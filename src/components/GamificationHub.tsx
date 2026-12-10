import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Gamepad2,
  Leaf,
  Play,
  RotateCcw,
  ShieldCheck,
  Target,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getLevelInfo,
  MISSIONS,
  QUIZ_QUESTIONS,
  ROUTING_SCENARIOS,
} from '../data/playbook';
import type {
  MissionDefinition,
  ProspectAccount,
  ProspectStateOverlay,
  UserProfile,
} from '../types/itad';

interface GamificationHubProps {
  accounts: ProspectAccount[];
  states: Record<string, ProspectStateOverlay>;
  profile: UserProfile;
  onClaimMission: (mission: MissionDefinition) => Promise<void>;
  onCompleteGame: (
    gameId: 'quiz' | 'routing',
    score: number,
    xpEarned: number,
    summaryLabel: string
  ) => Promise<void>;
}

type ActiveGame = 'none' | 'quiz' | 'routing';
type GameStage = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

function playTone(type: 'good' | 'bad' | 'win', muted: boolean) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'good') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (type === 'bad') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(170, now + 0.16);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.21);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.1);
      osc.frequency.setValueAtTime(783.99, now + 0.2);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.42);
    }
  } catch {
    // Ignore audio context restrictions
  }
}

export const GamificationHub: React.FC<GamificationHubProps> = ({
  accounts,
  states,
  profile,
  onClaimMission,
  onCompleteGame,
}) => {
  const [subTab, setSubTab] = useState<'missions' | 'games'>('missions');
  const [muted, setMuted] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  // Mini-Game state machine
  const [activeGame, setActiveGame] = useState<ActiveGame>('none');
  const [gameStage, setGameStage] = useState<GameStage>('TITLE_MENU');

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCombo, setQuizCombo] = useState(0);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Routing game state
  const [routeIndex, setRouteIndex] = useState(0);
  const [routeScore, setRouteScore] = useState(0);
  const [routeCo2Saved, setRouteCo2Saved] = useState(0);
  const [wipeChoice, setWipeChoice] = useState<string>('');
  const [channelChoice, setChannelChoice] = useState<string>('');
  const [deliverableChoice, setDeliverableChoice] = useState<string>('');
  const [routeSubmitted, setRouteSubmitted] = useState(false);

  const levelInfo = useMemo(() => getLevelInfo(profile.xp), [profile.xp]);

  const missionProgress = useMemo(() => {
    return MISSIONS.map((m) => {
      const current = m.evaluate(accounts, states, profile);
      const claimed = profile.claimedMissions.includes(m.id);
      const completed = current >= m.targetCount;
      return { mission: m, current: Math.min(current, m.targetCount), completed, claimed };
    });
  }, [accounts, states, profile]);

  const handleClaim = async (m: MissionDefinition) => {
    setClaimingId(m.id);
    try {
      await onClaimMission(m);
      playTone('win', muted);
    } finally {
      setClaimingId(null);
    }
  };

  // === QUIZ HANDLERS ===
  const startQuiz = () => {
    setActiveGame('quiz');
    setGameStage('PLAYING');
    setQuizIndex(0);
    setQuizScore(0);
    setQuizCombo(0);
    setQuizCorrectCount(0);
    setSelectedOption(null);
  };

  const handleAnswerQuiz = (optionId: string, isCorrect: boolean) => {
    if (selectedOption) return;
    setSelectedOption(optionId);
    if (isCorrect) {
      const nextCombo = quizCombo + 1;
      const pts = 100 + (nextCombo - 1) * 25;
      setQuizCombo(nextCombo);
      setQuizScore((s) => s + pts);
      setQuizCorrectCount((c) => c + 1);
      playTone('good', muted);
    } else {
      setQuizCombo(0);
      playTone('bad', muted);
    }
  };

  const nextQuizStep = async () => {
    if (quizIndex + 1 < QUIZ_QUESTIONS.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setGameStage('GAME_OVER');
      playTone('win', muted);
      const xpEarned = Math.max(40, Math.round(quizScore / 5));
      await onCompleteGame(
        'quiz',
        quizScore,
        xpEarned,
        `Duel d'Objections terminé (${quizCorrectCount}/${QUIZ_QUESTIONS.length})`
      );
    }
  };

  // === ROUTING GAME HANDLERS ===
  const startRouting = () => {
    setActiveGame('routing');
    setGameStage('PLAYING');
    setRouteIndex(0);
    setRouteScore(0);
    setRouteCo2Saved(0);
    setWipeChoice('');
    setChannelChoice('');
    setDeliverableChoice('');
    setRouteSubmitted(false);
  };

  const submitRouteDecision = () => {
    if (!wipeChoice || !channelChoice || !deliverableChoice || routeSubmitted) return;
    const scenario = ROUTING_SCENARIOS[routeIndex];
    let matches = 0;
    if (wipeChoice === scenario.correctWipe) matches += 1;
    if (channelChoice === scenario.correctChannel) matches += 1;
    if (deliverableChoice === scenario.correctDeliverable) matches += 1;

    const roundPts = matches * 60 + (matches === 3 ? 70 : 0);
    setRouteScore((s) => s + roundPts);
    if (matches >= 2) {
      setRouteCo2Saved((c) => c + scenario.co2SavedKg);
    }
    setRouteSubmitted(true);
    playTone(matches === 3 ? 'good' : 'bad', muted);
  };

  const nextRouteStep = async () => {
    if (routeIndex + 1 < ROUTING_SCENARIOS.length) {
      setRouteIndex((i) => i + 1);
      setWipeChoice('');
      setChannelChoice('');
      setDeliverableChoice('');
      setRouteSubmitted(false);
    } else {
      setGameStage('GAME_OVER');
      playTone('win', muted);
      const xpEarned = Math.max(50, Math.round(routeScore / 6));
      await onCompleteGame(
        'routing',
        routeScore,
        xpEarned,
        `Tri & Routing 60 FR (${(routeCo2Saved / 1000).toFixed(1)} t CO₂e)`
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Player Progression Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              <span>Profil Alternant ITAD · Niveau {levelInfo.current.level}</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {levelInfo.current.title}
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Chaque action réelle sur vos 70 comptes IDF (contact, multi-threading DSI + RSE, RDV, lot pilote) et chaque simulation réussie débloquent des points XP et des badges.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 shrink-0">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <div className="text-xs text-slate-500">Total XP</div>
              <div className="font-mono text-xl font-bold text-slate-900 mt-1 tabular-nums">
                {profile.xp}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <div className="text-xs text-slate-500">Badges</div>
              <div className="font-mono text-xl font-bold text-emerald-700 mt-1 tabular-nums">
                {profile.claimedMissions.length} / {MISSIONS.length}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <div className="text-xs text-slate-500">Parties jouées</div>
              <div className="font-mono text-xl font-bold text-slate-900 mt-1 tabular-nums">
                {profile.gamesPlayed}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs text-slate-500 mb-1.5 tabular-nums">
            <span>
              Progression : {levelInfo.current.title}
            </span>
            <span>
              {levelInfo.next
                ? `Prochain palier : ${levelInfo.next.title} (${levelInfo.next.minXp} XP)`
                : 'Niveau maximal atteint'}
            </span>
          </div>
          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('missions')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'missions'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Target className="w-3.5 h-3.5" aria-hidden="true" />
            Missions & Objectifs Terrain ({MISSIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('games')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'games'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
            Jeux d&apos;entraînement ITAD (2)
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          {muted ? (
            <>
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              Son coupé
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              Effets sonores actifs
            </>
          )}
        </button>
      </div>

      {/* === TAB 1: MISSIONS === */}
      {subTab === 'missions' && (
        <div className="space-y-6">
          {/* Barème XP */}
          <div className="bg-slate-900 text-slate-100 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm font-medium">
              Barème automatique sur vos 70 comptes :
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-slate-300 tabular-nums">
              <span>Accroche copiée : +10 XP</span>
              <span>Contacté : +25 XP</span>
              <span>Multi-threading (2+ rôles) : +40 XP</span>
              <span>RDV obtenu : +100 XP</span>
              <span>Lot pilote : +150 XP</span>
              <span>Gagné : +500 XP</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {missionProgress.map(({ mission, current, completed, claimed }) => {
              const pct = Math.round((current / mission.targetCount) * 100);
              return (
                <div
                  key={mission.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-500 inline-flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        Badge : {mission.badgeLabel}
                      </span>
                      <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                        +{mission.xpReward} XP
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mt-1.5">
                      {mission.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {mission.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div>
                      <div className="flex justify-between text-xs text-slate-600 mb-1 tabular-nums">
                        <span>Progression réelle portefeuille</span>
                        <span className="font-mono font-semibold">
                          {current} / {mission.targetCount}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            completed ? 'bg-emerald-600' : 'bg-slate-800'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      {claimed ? (
                        <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Mission validée & réclamée
                        </span>
                      ) : completed ? (
                        <button
                          type="button"
                          disabled={claimingId === mission.id}
                          onClick={() => handleClaim(mission)}
                          className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
                        >
                          {claimingId === mission.id
                            ? 'Validation...'
                            : `Réclamer +${mission.xpReward} XP`}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500">
                          Encore {mission.targetCount - current} étape(s) requise(s)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* === TAB 2: MINI-GAMES === */}
      {subTab === 'games' && (
        <div className="space-y-6">
          {activeGame === 'none' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Game Card 1 */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-emerald-700">
                    Simulation Commerciale · 6 cas réels IDF
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    01. Duel d&apos;Objections & Angle d&apos;Attaque
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Affrontez les vraies objections des DSI, RSSI et DRH sur TotalEnergies, Dentons, Ministère de l&apos;Éducation, Viatris Santé, AstraZeneca et BNP Paribas. Enchaînez les bonnes répliques pour multiplier votre combo et gagner des XP.
                  </p>
                  <div className="text-xs text-slate-500 font-mono tabular-nums pt-1">
                    Meilleur score : {profile.bestQuizScore} pts
                  </div>
                </div>
                <button
                  type="button"
                  onClick={startQuiz}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Lancer le Duel d&apos;Objections
                </button>
              </div>

              {/* Game Card 2 */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-emerald-700">
                    Simulateur Opérationnel · Réseau 60 Reconditionneurs FR
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    02. Tri & Routing ITAD : Zéro Broyage Inutile
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    5 lots réels arrivent sur votre quai logistique (Novartis, TBWA, Ministère, BNP Paribas, Safran). Choisissez le niveau d&apos;effacement NIST 800-88, la filière (60 reconditionneurs FR vs DEEE) et les certificats conformes pour maximiser le CO₂ évité.
                  </p>
                  <div className="text-xs text-slate-500 font-mono tabular-nums pt-1">
                    Meilleur score : {profile.bestRoutingScore} pts
                  </div>
                </div>
                <button
                  type="button"
                  onClick={startRouting}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Lancer le Tri & Routing
                </button>
              </div>
            </div>
          )}

          {/* === ACTIVE GAME 1: QUIZ === */}
          {activeGame === 'quiz' && gameStage === 'PLAYING' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="text-xs font-mono text-slate-500 tabular-nums">
                    Scénario {quizIndex + 1} / {QUIZ_QUESTIONS.length} · Combo x
                    {Math.max(1, quizCombo)}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    {QUIZ_QUESTIONS[quizIndex].accountName} —{' '}
                    {QUIZ_QUESTIONS[quizIndex].sector}
                  </h3>
                </div>
                <div className="flex items-center gap-4">
                  <div className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                    {quizScore} pts
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveGame('none')}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
                  >
                    Quitter
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="text-xs font-semibold text-slate-500">
                  Compelling Event · {QUIZ_QUESTIONS[quizIndex].location}
                </div>
                <div className="text-xs text-slate-700">
                  {QUIZ_QUESTIONS[quizIndex].compellingEvent}
                </div>
                <p className="text-sm font-semibold text-slate-900 pt-2">
                  {QUIZ_QUESTIONS[quizIndex].scenario}
                </p>
              </div>

              <div className="space-y-3">
                {QUIZ_QUESTIONS[quizIndex].options.map((opt) => {
                  const isPicked = selectedOption === opt.id;
                  const showState = Boolean(selectedOption);
                  let style =
                    'bg-white border-slate-200 hover:border-slate-400 text-slate-800';
                  if (showState) {
                    if (opt.isCorrect) {
                      style = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                    } else if (isPicked && !opt.isCorrect) {
                      style = 'bg-rose-50 border-rose-400 text-rose-950';
                    } else {
                      style = 'bg-slate-50 border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={showState}
                      onClick={() => handleAnswerQuiz(opt.id, opt.isCorrect)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${style}`}
                    >
                      <div className="text-sm font-medium">{opt.text}</div>
                      {showState && (isPicked || opt.isCorrect) && (
                        <div className="text-xs mt-2 pt-2 border-t border-black/10">
                          {opt.explanation}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={nextQuizStep}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    {quizIndex + 1 < QUIZ_QUESTIONS.length
                      ? 'Scénario suivant'
                      : 'Voir le bilan'}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeGame === 'quiz' && gameStage === 'GAME_OVER' && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700">
                <Trophy className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Duel d&apos;Objections terminé
                </h3>
                <p className="text-sm text-slate-600 mt-1 tabular-nums">
                  Réponses justes : {quizCorrectCount} / {QUIZ_QUESTIONS.length} · Score final :{' '}
                  <span className="font-mono font-bold text-slate-900">{quizScore} pts</span>{' '}
                  (+{Math.max(40, Math.round(quizScore / 5))} XP enregistrés)
                </p>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={startQuiz}
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Rejouer
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGame('none')}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Retour aux jeux
                </button>
              </div>
            </div>
          )}

          {/* === ACTIVE GAME 2: ROUTING === */}
          {activeGame === 'routing' && gameStage === 'PLAYING' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="text-xs font-mono text-slate-500 tabular-nums">
                    Lot {routeIndex + 1} / {ROUTING_SCENARIOS.length} · CO₂e préservé :{' '}
                    {(routeCo2Saved / 1000).toFixed(1)} t
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    {ROUTING_SCENARIOS[routeIndex].accountName} —{' '}
                    {ROUTING_SCENARIOS[routeIndex].lotTitle}
                  </h3>
                </div>
                <div className="flex items-center gap-4">
                  <div className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                    {routeScore} pts
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveGame('none')}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
                  >
                    Quitter
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="text-sm font-semibold text-slate-900">
                  Contenu du lot : {ROUTING_SCENARIOS[routeIndex].deviceSummary}
                </div>
                <p className="text-xs text-slate-600">
                  Contexte conformité : {ROUTING_SCENARIOS[routeIndex].contextClue}
                </p>
              </div>

              {/* 3 Decision Columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Step 1: Wipe */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    1. Traitement des données
                  </div>
                  {[
                    { id: 'nist_purge', label: 'Effacement NIST 800-88 Purge + ISO 27001' },
                    { id: 'physical_hs', label: 'Destruction physique ciblée (supports HS)' },
                    { id: 'basic_reset', label: 'Réinitialisation standard Windows' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={routeSubmitted}
                      onClick={() => setWipeChoice(opt.id)}
                      className={`w-full text-left p-3 text-xs font-medium rounded-lg border transition-colors ${
                        wipeChoice === opt.id
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Step 2: Channel */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    2. Orientation logistique
                  </div>
                  {[
                    { id: 'reemploi_60fr', label: 'Réseau 60 Reconditionneurs France (Réemploi)' },
                    { id: 'deee_only', label: 'Filière recyclage matière DEEE agréée' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={routeSubmitted}
                      onClick={() => setChannelChoice(opt.id)}
                      className={`w-full text-left p-3 text-xs font-medium rounded-lg border transition-colors ${
                        channelChoice === opt.id
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Step 3: Deliverable */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    3. Livrable client
                  </div>
                  {[
                    {
                      id: 'full_pack',
                      label: 'Certificats nominatifs N° série (≥5 ans) + Bilan carbone CSRD / REEN',
                    },
                    { id: 'deee_only', label: 'Bordereau de suivi de déchets DEEE uniquement' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={routeSubmitted}
                      onClick={() => setDeliverableChoice(opt.id)}
                      className={`w-full text-left p-3 text-xs font-medium rounded-lg border transition-colors ${
                        deliverableChoice === opt.id
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {routeSubmitted ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-emerald-950 space-y-1">
                    <div className="font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                      Correction opérationnelle
                    </div>
                    <p>{ROUTING_SCENARIOS[routeIndex].explanation}</p>
                  </div>
                  <button
                    type="button"
                    onClick={nextRouteStep}
                    className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0"
                  >
                    {routeIndex + 1 < ROUTING_SCENARIOS.length
                      ? 'Lot suivant'
                      : 'Terminer la session'}
                  </button>
                </div>
              ) : (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!wipeChoice || !channelChoice || !deliverableChoice}
                    onClick={submitRouteDecision}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 rounded-lg transition-colors"
                  >
                    Valider l&apos;orientation du lot
                  </button>
                </div>
              )}
            </div>
          )}

          {activeGame === 'routing' && gameStage === 'GAME_OVER' && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700">
                <Leaf className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Session Tri & Routing 60 FR terminée
                </h3>
                <p className="text-sm text-slate-600 mt-1 tabular-nums">
                  CO₂e préservé : {(routeCo2Saved / 1000).toFixed(1)} tonnes · Score :{' '}
                  <span className="font-mono font-bold text-slate-900">{routeScore} pts</span>{' '}
                  (+{Math.max(50, Math.round(routeScore / 6))} XP enregistrés)
                </p>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={startRouting}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Rejouer
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGame('none')}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Retour aux jeux
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
