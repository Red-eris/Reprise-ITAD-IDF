import React, { useMemo } from 'react';
import { ArrowUpRight, CalendarClock, CheckCircle2, Leaf, Target, Trophy } from 'lucide-react';
import { getLevelInfo } from '../data/playbook';
import {
  STATUS_META,
  type ActivityLogItem,
  type DepartmentCode,
  type ProspectAccount,
  type ProspectStateOverlay,
  type TriggerCategory,
  type UserProfile,
} from '../types/itad';

interface DashboardOverviewProps {
  accounts: ProspectAccount[];
  states: Record<string, ProspectStateOverlay>;
  profile: UserProfile;
  logs: ActivityLogItem[];
  onSelectAccount: (account: ProspectAccount) => void;
  onFilterDepartment: (dept: DepartmentCode) => void;
  onFilterTrigger: (trigger: TriggerCategory) => void;
  onOpenGames: () => void;
}

const DEPT_ORDER: { code: DepartmentCode; label: string }[] = [
  { code: '92', label: '92 · Hauts-de-Seine' },
  { code: '75', label: '75 · Paris' },
  { code: '91', label: '91 · Essonne' },
  { code: '94', label: '94 · Val-de-Marne' },
  { code: '93', label: '93 · Seine-St-Denis' },
  { code: '78', label: '78 · Yvelines' },
  { code: 'IDF', label: 'IDF · Multi-sites' },
];

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  accounts,
  states,
  profile,
  logs,
  onSelectAccount,
  onFilterDepartment,
  onFilterTrigger,
  onOpenGames,
}) => {
  const stats = useMemo(() => {
    const total = accounts.length;
    const p1Total = accounts.filter((a) => a.priority === 'P1').length;
    let engaged = 0;
    let advanced = 0;
    let won = 0;
    let estimatedDevicesEngaged = 0;
    let totalEstimatedDevices = 0;

    for (const acc of accounts) {
      const st = states[acc.id];
      const devices = st ? st.estimatedDevices : acc.defaultEstimatedDevices;
      totalEstimatedDevices += devices;
      if (st && st.status !== 'a_contacter' && st.status !== 'non_retenu') {
        engaged += 1;
        estimatedDevicesEngaged += devices;
      }
      if (
        st &&
        (st.status === 'rdv_obtenu' ||
          st.status === 'lot_pilote' ||
          st.status === 'reprise_planifiee' ||
          st.status === 'gagne')
      ) {
        advanced += 1;
      }
      if (st && st.status === 'gagne') {
        won += 1;
      }
    }

    // ~125 kg CO2e avoided per reused IT device (laptop/screen average)
    const co2EngagedTons = ((estimatedDevicesEngaged * 125) / 1000).toFixed(1);
    const co2PotentialTons = ((totalEstimatedDevices * 125) / 1000).toFixed(0);

    return {
      total,
      p1Total,
      engaged,
      advanced,
      won,
      estimatedDevicesEngaged,
      co2EngagedTons,
      co2PotentialTons,
    };
  }, [accounts, states]);

  const deptBreakdown = useMemo(() => {
    return DEPT_ORDER.map((d) => {
      const items = accounts.filter((a) => a.department === d.code);
      const p1 = items.filter((a) => a.priority === 'P1').length;
      const p2 = items.filter((a) => a.priority === 'P2').length;
      const engaged = items.filter((a) => {
        const st = states[a.id];
        return st && st.status !== 'a_contacter';
      }).length;
      return { ...d, total: items.length, p1, p2, engaged };
    });
  }, [accounts, states]);

  const triggerBreakdown = useMemo(() => {
    const map = new Map<TriggerCategory, { count: number; engaged: number }>();
    for (const acc of accounts) {
      const curr = map.get(acc.triggerCategory) || { count: 0, engaged: 0 };
      curr.count += 1;
      const st = states[acc.id];
      if (st && st.status !== 'a_contacter') {
        curr.engaged += 1;
      }
      map.set(acc.triggerCategory, curr);
    }
    return Array.from(map.entries())
      .map(([category, v]) => ({
        category,
        count: v.count,
        engaged: v.engaged,
        pct: Math.round((v.count / accounts.length) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [accounts, states]);

  const urgentAccounts = useMemo(
    () => accounts.filter((a) => a.isDec2026Urgent),
    [accounts]
  );

  const levelInfo = useMemo(() => getLevelInfo(profile.xp), [profile.xp]);
  const maxDeptCount = Math.max(...deptBreakdown.map((d) => d.total), 1);

  return (
    <div className="space-y-8">
      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Portefeuille IDF</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {stats.total}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              50 Base · 20 Vivier
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600">
            Réseau 60 reconditionneurs FR
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Priorité P1 immédiate</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {stats.p1Total}
            </span>
            <span className="text-xs text-emerald-700 font-medium tabular-nums">
              {Math.round((stats.p1Total / stats.total) * 100)} % du portefeuille
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600">
            5 échéances critiques déc. 2026
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Comptes engagés</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {stats.engaged}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              / {stats.total} ({Math.round((stats.engaged / stats.total) * 100)} %)
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${Math.round((stats.engaged / stats.total) * 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">RDV & Lots pilotes</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {stats.advanced}
            </span>
            <span className="text-xs text-amber-700 font-medium tabular-nums">
              {stats.won} gagnés
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            {stats.estimatedDevicesEngaged.toLocaleString('fr-FR')} postes en pipeline
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 flex items-center justify-between">
            <span>Impact CO₂e engagé</span>
            <Leaf className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-emerald-700 tabular-nums">
              {stats.co2EngagedTons} t
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              / {stats.co2PotentialTons} t pot.
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600">
            Reporting CSRD / Scope 3 auditable
          </div>
        </div>
      </section>

      {/* Main Analytics Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Department P1 vs P2 Bar Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Répartition par département (P1 vs P2)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Cliquez sur un département pour filtrer les comptes correspondants.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-900 inline-block" />
                P1 (Immédiat)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                P2 (Structuré)
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {deptBreakdown.map((dept) => {
              const p1Width = (dept.p1 / maxDeptCount) * 100;
              const p2Width = (dept.p2 / maxDeptCount) * 100;
              return (
                <button
                  key={dept.code}
                  type="button"
                  onClick={() => onFilterDepartment(dept.code)}
                  className="w-full text-left group rounded-lg p-2 -mx-2 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-800 group-hover:text-emerald-700 transition-colors">
                      {dept.label}
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {dept.p1} P1 · {dept.p2} P2 · {dept.total} total ({dept.engaged} engagés)
                    </span>
                  </div>
                  <div className="h-5 w-full bg-slate-100 rounded-md overflow-hidden flex">
                    {dept.p1 > 0 && (
                      <div
                        className="h-full bg-slate-900 group-hover:bg-slate-800 transition-all"
                        style={{ width: `${p1Width}%` }}
                        title={`${dept.p1} comptes P1`}
                      />
                    )}
                    {dept.p2 > 0 && (
                      <div
                        className="h-full bg-emerald-500 group-hover:bg-emerald-600 transition-all"
                        style={{ width: `${p2Width}%` }}
                        title={`${dept.p2} comptes P2`}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Trigger Categories */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Compelling Events par déclencheur
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              70 dossiers qualifiés en Île-de-France (2025–2026) · Cliquez pour filtrer.
            </p>

            <div className="mt-5 space-y-3">
              {triggerBreakdown.map((item) => (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => onFilterTrigger(item.category)}
                  className="w-full text-left p-3 rounded-lg border border-slate-200/80 hover:border-emerald-500/60 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {item.category}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {item.engaged} / {item.count} comptes engagés
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {item.count}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {item.pct} %
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Split: Semaine 1 Urgent Accounts + Gamification & Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Urgent Dec 2026 Spotlight */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-amber-700">
                <CalendarClock className="w-4 h-4" aria-hidden="true" />
                <span>Séquence Semaine 1 · Échéances actives (déc. 2026)</span>
              </div>
              <h2 className="text-base font-semibold text-slate-900 mt-1">
                5 comptes prioritaires à traiter immédiatement
              </h2>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {urgentAccounts.map((acc) => {
              const st = states[acc.id];
              const statusKey = st?.status || 'a_contacter';
              const meta = STATUS_META[statusKey];
              return (
                <div
                  key={acc.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        #{String(acc.rank).padStart(2, '0')}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {acc.company}
                      </span>
                      <span className="text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-500 truncate">
                        {acc.location}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                      {acc.compellingEvent}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs font-medium ${meta.textColor}`}>
                      {meta.shortLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectAccount(acc)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      Ouvrir
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gamification & Recent Log */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  <span>Progression Alternant · Niveau {levelInfo.current.level}</span>
                </div>
                <h2 className="text-base font-semibold text-slate-900 mt-1">
                  {levelInfo.current.title}
                </h2>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {profile.xp} XP
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  {profile.claimedMissions.length} / 7 missions
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-500 mb-1.5 tabular-nums">
                <span>Vers {levelInfo.next ? levelInfo.next.title : 'Rang maximal'}</span>
                <span>
                  {levelInfo.next ? `${profile.xp} / ${levelInfo.next.minXp} XP` : '100 %'}
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${levelInfo.progressPct}%` }}
                />
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="text-xs font-medium text-slate-500 mb-2.5">
                Dernières actions enregistrées
              </div>
              {logs.length === 0 ? (
                <div className="text-xs text-slate-500 py-3">
                  Aucune action enregistrée pour le moment. Ouvrez un compte pour logger un appel, copier une accroche ou lancez une mission.
                </div>
              ) : (
                <ul className="space-y-2">
                  {logs.slice(0, 4).map((log) => (
                    <li
                      key={log.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-slate-700 truncate flex items-center gap-1.5">
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{log.label}</span>
                      </span>
                      <span className="font-mono font-semibold text-emerald-700 shrink-0 tabular-nums">
                        +{log.pointsDelta} XP
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenGames}
            className="w-full py-2.5 px-4 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Target className="w-4 h-4" aria-hidden="true" />
            Accéder aux Missions & Mini-Jeux
          </button>
        </div>
      </section>
    </div>
  );
};
