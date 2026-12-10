/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Award, LogIn, LogOut } from 'lucide-react';
import { DashboardOverview } from './components/DashboardOverview';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GamificationHub } from './components/GamificationHub';
import { PlaybookView } from './components/PlaybookView';
import { ProspectDrawer } from './components/ProspectDrawer';
import { ProspectTable, type ProspectFilters } from './components/ProspectTable';
import { PROSPECT_ACCOUNTS } from './data/prospects';
import {
  auth,
  ensureUserProfile,
  loadActivityLogs,
  loadProspectStates,
  saveProspectOverlay,
  signInWithGoogle,
  signOutUser,
  updateProfileAndLog,
} from './lib/firebase';
import {
  STATUS_META,
  type ActivityLogItem,
  type DepartmentCode,
  type MissionDefinition,
  type ProspectAccount,
  type ProspectStateOverlay,
  type ProspectStatus,
  type TriggerCategory,
  type UserProfile,
} from './types/itad';

type MainTab = 'dashboard' | 'portfolio' | 'playbook' | 'gamification';

const DEFAULT_PROFILE: UserProfile = {
  uid: 'local',
  displayName: 'Mode Aperçu Local',
  xp: 0,
  gamesPlayed: 0,
  bestQuizScore: 0,
  bestRoutingScore: 0,
  claimedMissions: [],
};

const DEFAULT_FILTERS: ProspectFilters = {
  pool: 'all',
  priority: 'all',
  department: 'all',
  triggerCategory: 'all',
  status: 'all',
  urgentOnly: false,
  search: '',
};

function MainWorkspace() {
  const [activeTab, setActiveTab] = useState<MainTab>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [states, setStates] = useState<Record<string, ProspectStateOverlay>>({});
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [filters, setFilters] = useState<ProspectFilters>(DEFAULT_FILTERS);
  const [selectedAccount, setSelectedAccount] = useState<ProspectAccount | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const [prof, prospectMap, recentLogs] = await Promise.all([
            ensureUserProfile(firebaseUser),
            loadProspectStates(firebaseUser.uid),
            loadActivityLogs(firebaseUser.uid),
          ]);
          setProfile(prof);
          setStates(prospectMap);
          setLogs(recentLogs);
        } catch (err) {
          console.error(err);
        }
      } else {
        setProfile(DEFAULT_PROFILE);
        setStates({});
        setLogs([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      showToast('Connexion annulée ou bloquée par le navigateur.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
  };

  const prependLocalLog = (
    actionType: ActivityLogItem['actionType'],
    accountId: string,
    label: string,
    pointsDelta: number
  ) => {
    setLogs((prev) => [
      {
        id: `local_${Date.now()}`,
        ownerId: user?.uid || 'local',
        actionType,
        accountId,
        label,
        pointsDelta,
        createdAtMs: Date.now(),
      },
      ...prev.slice(0, 24),
    ]);
  };

  const handleSaveAccountState = async (
    account: ProspectAccount,
    draft: {
      status: ProspectStatus;
      estimatedDevices: number;
      notes: string;
      checkedTargets: string[];
      nextFollowUp: string;
    }
  ) => {
    const prev = states[account.id];
    const existsInDb = Boolean(prev);

    let xpGain = 0;
    const prevStatus = prev?.status || 'a_contacter';
    if (draft.status !== prevStatus) {
      xpGain += STATUS_META[draft.status].xpReward;
      if (account.isDec2026Urgent && prevStatus === 'a_contacter' && draft.status !== 'a_contacter') {
        xpGain += 50; // Urgent Dec 2026 bonus
      }
    }

    const hadNote = Boolean(prev?.notes?.trim());
    const hasNote = Boolean(draft.notes.trim());
    if (!hadNote && hasNote) {
      xpGain += 15;
    }

    let multiThreadAwarded = prev?.multiThreadBonusAwarded || false;
    if (!multiThreadAwarded && draft.checkedTargets.length >= 2) {
      multiThreadAwarded = true;
      xpGain += 40;
    }

    const nextState: ProspectStateOverlay = {
      ownerId: user?.uid || 'local',
      accountId: account.id,
      status: draft.status,
      estimatedDevices: draft.estimatedDevices,
      notes: draft.notes,
      checkedTargets: draft.checkedTargets,
      multiThreadBonusAwarded: multiThreadAwarded,
      pitchCopiedCount: prev?.pitchCopiedCount || 0,
      nextFollowUp: draft.nextFollowUp,
    };

    const nextXp = profile.xp + xpGain;
    const actionLabel =
      draft.status !== prevStatus
        ? `${account.company} → ${STATUS_META[draft.status].shortLabel}`
        : `Suivi mis à jour · ${account.company}`;

    setStates((curr) => ({ ...curr, [account.id]: nextState }));
    if (xpGain > 0) {
      setProfile((p) => ({ ...p, xp: nextXp }));
      prependLocalLog('status_change', account.id, actionLabel, xpGain);
      showToast(`+${xpGain} XP · ${actionLabel}`);
    } else {
      showToast(`Suivi sauvegardé · ${account.company}`);
    }

    if (user) {
      await saveProspectOverlay(
        user.uid,
        nextState,
        existsInDb,
        xpGain > 0 ? { nextXp } : undefined,
        xpGain > 0
          ? {
              actionType: 'status_change',
              accountId: account.id,
              label: actionLabel,
              pointsDelta: xpGain,
            }
          : undefined
      );
    }
  };

  const handleQuickStatusChange = async (
    account: ProspectAccount,
    nextStatus: ProspectStatus
  ) => {
    const prev = states[account.id];
    await handleSaveAccountState(account, {
      status: nextStatus,
      estimatedDevices: prev ? prev.estimatedDevices : account.defaultEstimatedDevices,
      notes: prev?.notes || '',
      checkedTargets: prev?.checkedTargets || [],
      nextFollowUp: prev?.nextFollowUp || '',
    });
  };

  const handleCopyOutreach = async (
    account: ProspectAccount,
    channel: 'email' | 'linkedin' | 'call'
  ) => {
    const prev = states[account.id];
    const existsInDb = Boolean(prev);
    const xpGain = 10;
    const nextXp = profile.xp + xpGain;

    const nextState: ProspectStateOverlay = {
      ownerId: user?.uid || 'local',
      accountId: account.id,
      status: prev?.status || 'a_contacter',
      estimatedDevices: prev ? prev.estimatedDevices : account.defaultEstimatedDevices,
      notes: prev?.notes || '',
      checkedTargets: prev?.checkedTargets || [],
      multiThreadBonusAwarded: prev?.multiThreadBonusAwarded || false,
      pitchCopiedCount: (prev?.pitchCopiedCount || 0) + 1,
      nextFollowUp: prev?.nextFollowUp || '',
    };

    const channelLabel =
      channel === 'email' ? 'Email' : channel === 'linkedin' ? 'LinkedIn' : 'Script appel';
    const label = `Accroche ${channelLabel} copiée · ${account.company}`;

    setStates((curr) => ({ ...curr, [account.id]: nextState }));
    setProfile((p) => ({ ...p, xp: nextXp }));
    prependLocalLog('pitch_copied', account.id, label, xpGain);
    showToast(`+10 XP · ${label}`);

    if (user) {
      await saveProspectOverlay(
        user.uid,
        nextState,
        existsInDb,
        { nextXp },
        {
          actionType: 'pitch_copied',
          accountId: account.id,
          label,
          pointsDelta: xpGain,
        }
      );
    }
  };

  const handleClaimMission = async (mission: MissionDefinition) => {
    if (profile.claimedMissions.includes(mission.id)) return;
    const nextClaimed = [...profile.claimedMissions, mission.id];
    const nextXp = profile.xp + mission.xpReward;
    const label = `Mission validée · ${mission.title}`;

    setProfile((p) => ({
      ...p,
      xp: nextXp,
      claimedMissions: nextClaimed,
    }));
    prependLocalLog('mission_claimed', 'mission', label, mission.xpReward);
    showToast(`+${mission.xpReward} XP · Badge ${mission.badgeLabel} débloqué`);

    if (user) {
      await updateProfileAndLog(
        user.uid,
        { xp: nextXp, claimedMissions: nextClaimed },
        {
          actionType: 'mission_claimed',
          accountId: mission.id,
          label,
          pointsDelta: mission.xpReward,
        }
      );
    }
  };

  const handleCompleteGame = async (
    gameId: 'quiz' | 'routing',
    score: number,
    xpEarned: number,
    summaryLabel: string
  ) => {
    const nextXp = profile.xp + xpEarned;
    const nextGamesPlayed = profile.gamesPlayed + 1;
    const nextBestQuiz =
      gameId === 'quiz' ? Math.max(profile.bestQuizScore, score) : profile.bestQuizScore;
    const nextBestRouting =
      gameId === 'routing'
        ? Math.max(profile.bestRoutingScore, score)
        : profile.bestRoutingScore;

    setProfile((p) => ({
      ...p,
      xp: nextXp,
      gamesPlayed: nextGamesPlayed,
      bestQuizScore: nextBestQuiz,
      bestRoutingScore: nextBestRouting,
    }));
    prependLocalLog('game_completed', gameId, summaryLabel, xpEarned);
    showToast(`+${xpEarned} XP · ${summaryLabel}`);

    if (user) {
      await updateProfileAndLog(
        user.uid,
        {
          xp: nextXp,
          gamesPlayed: nextGamesPlayed,
          bestQuizScore: nextBestQuiz,
          bestRoutingScore: nextBestRouting,
        },
        {
          actionType: 'game_completed',
          accountId: gameId,
          label: summaryLabel,
          pointsDelta: xpEarned,
        }
      );
    }
  };

  const jumpToDepartment = (dept: DepartmentCode) => {
    setFilters({ ...DEFAULT_FILTERS, department: dept });
    setActiveTab('portfolio');
  };

  const jumpToTrigger = (trigger: TriggerCategory) => {
    setFilters({ ...DEFAULT_FILTERS, triggerCategory: trigger });
    setActiveTab('portfolio');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (4 concise nav links) — Zone 3 (1 primary action) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1 */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left"
          >
            Reprise ITAD IDF
          </button>

          {/* Zone 2 */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            {(
              [
                { id: 'dashboard', label: 'Tableau de bord' },
                { id: 'portfolio', label: 'Portefeuille (70)' },
                { id: 'playbook', label: 'Argumentaire' },
                { id: 'gamification', label: 'Missions & Jeux' },
              ] as const
            ).map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === nav.id
                    ? 'border-emerald-600 text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>

          {/* Zone 3 */}
          <div className="flex items-center gap-3 shrink-0">
            {!authReady ? (
              <span className="text-xs text-slate-400 whitespace-nowrap">
                Chargement...
              </span>
            ) : user ? (
              <button
                type="button"
                onClick={handleSignOut}
                title="Se déconnecter"
                className="px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 tabular-nums"
              >
                <span>{profile.xp} XP</span>
                <span aria-hidden="true">·</span>
                <span className="max-w-[120px] truncate">{profile.displayName}</span>
                <LogOut className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleSignIn}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                {authBusy ? 'Connexion...' : 'Connexion Google'}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: 'dashboard', label: 'Tableau de bord' },
              { id: 'portfolio', label: 'Portefeuille (70)' },
              { id: 'playbook', label: 'Argumentaire' },
              { id: 'gamification', label: 'Missions & Jeux' },
            ] as const
          ).map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveTab(nav.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                activeTab === nav.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 bg-slate-100'
              }`}
            >
              {nav.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Non-blocking Sync Notice when signed out */}
        {authReady && !user && (
          <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-700">
              Vous consultez le portefeuille complet (70 comptes IDF) en mode aperçu. Connectez-vous avec Google pour sauvegarder votre suivi CRM, vos notes et vos points XP en ligne.
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="px-3.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              Activer la sauvegarde Google
            </button>
          </div>
        )}

        {/* Contextual Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
              {activeTab === 'dashboard' &&
                'Pilotage Commercial ITAD — Île-de-France'}
              {activeTab === 'portfolio' &&
                'Portefeuille Prospects Qualifiés (Base 50 + Vivier +20)'}
              {activeTab === 'playbook' &&
                'Argumentaire, Leviers Marché & Objections'}
              {activeTab === 'gamification' &&
                'Missions Terrain, Objectifs & Jeux ITAD'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Reprise sans frais · Réseau 60 reconditionneurs France · Effacement certifié ISO 27001 / NIST 800-88 Purge · Bilan carbone RSE auditable
            </p>
          </div>
        </div>

        {activeTab === 'dashboard' && (
          <DashboardOverview
            accounts={PROSPECT_ACCOUNTS}
            states={states}
            profile={profile}
            logs={logs}
            onSelectAccount={(acc) => setSelectedAccount(acc)}
            onFilterDepartment={jumpToDepartment}
            onFilterTrigger={jumpToTrigger}
            onOpenGames={() => setActiveTab('gamification')}
          />
        )}

        {activeTab === 'portfolio' && (
          <ProspectTable
            accounts={PROSPECT_ACCOUNTS}
            states={states}
            filters={filters}
            onFiltersChange={setFilters}
            onSelectAccount={(acc) => setSelectedAccount(acc)}
            onQuickStatusChange={handleQuickStatusChange}
          />
        )}

        {activeTab === 'playbook' && (
          <PlaybookView
            accounts={PROSPECT_ACCOUNTS}
            onSelectAccount={(acc) => setSelectedAccount(acc)}
          />
        )}

        {activeTab === 'gamification' && (
          <GamificationHub
            accounts={PROSPECT_ACCOUNTS}
            states={states}
            profile={profile}
            onClaimMission={handleClaimMission}
            onCompleteGame={handleCompleteGame}
          />
        )}
      </main>

      {/* Account Detail Slide-over Drawer */}
      <ProspectDrawer
        account={selectedAccount}
        state={selectedAccount ? states[selectedAccount.id] : undefined}
        onClose={() => setSelectedAccount(null)}
        onSaveAccountState={handleSaveAccountState}
        onCopyOutreach={handleCopyOutreach}
      />

      {/* Non-intrusive XP Feedback Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Reprise ITAD IDF · 70 comptes qualifiés (2025–2026) · 60 reconditionneurs partenaires en France
          </span>
          <span>Conformité ISO 27001 · NIST 800-88 Purge · RGPD / NIS 2 · CSRD / REEN / AGEC</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainWorkspace />
    </ErrorBoundary>
  );
}
