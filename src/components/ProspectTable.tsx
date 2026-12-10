import React, { useMemo } from 'react';
import { Download, Search, X } from 'lucide-react';
import {
  STATUS_META,
  type DepartmentCode,
  type PoolType,
  type PriorityLevel,
  type ProspectAccount,
  type ProspectStateOverlay,
  type ProspectStatus,
  type TriggerCategory,
} from '../types/itad';

export interface ProspectFilters {
  pool: 'all' | PoolType;
  priority: 'all' | PriorityLevel;
  department: 'all' | DepartmentCode;
  triggerCategory: 'all' | TriggerCategory;
  status: 'all' | ProspectStatus;
  urgentOnly: boolean;
  search: string;
}

interface ProspectTableProps {
  accounts: ProspectAccount[];
  states: Record<string, ProspectStateOverlay>;
  filters: ProspectFilters;
  onFiltersChange: (next: ProspectFilters) => void;
  onSelectAccount: (account: ProspectAccount) => void;
  onQuickStatusChange: (account: ProspectAccount, status: ProspectStatus) => void;
}

const TRIGGER_OPTIONS: TriggerCategory[] = [
  'Prise à bail majeure',
  "Plan de Sauvegarde de l'Emploi (PSE)",
  'Campus bas carbone',
  'Siège social / Chantier',
  'Obligation légale REEN / AGEC',
  'Rapprochement / Fusion',
];

const DEPT_OPTIONS: DepartmentCode[] = ['75', '92', '94', '91', '93', '78', 'IDF'];

export const ProspectTable: React.FC<ProspectTableProps> = ({
  accounts,
  states,
  filters,
  onFiltersChange,
  onSelectAccount,
  onQuickStatusChange,
}) => {
  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (filters.pool !== 'all' && acc.pool !== filters.pool) return false;
      if (filters.priority !== 'all' && acc.priority !== filters.priority) return false;
      if (filters.department !== 'all' && acc.department !== filters.department) return false;
      if (filters.triggerCategory !== 'all' && acc.triggerCategory !== filters.triggerCategory)
        return false;
      if (filters.urgentOnly && !acc.isDec2026Urgent) return false;

      const currentStatus: ProspectStatus = states[acc.id]?.status || 'a_contacter';
      if (filters.status !== 'all' && currentStatus !== filters.status) return false;

      if (q) {
        const haystack = [
          acc.company,
          acc.sector,
          acc.location,
          acc.triggerType,
          acc.compellingEvent,
          acc.itadAngle,
          ...acc.targets,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [accounts, states, filters]);

  const hasActiveFilters =
    filters.pool !== 'all' ||
    filters.priority !== 'all' ||
    filters.department !== 'all' ||
    filters.triggerCategory !== 'all' ||
    filters.status !== 'all' ||
    filters.urgentOnly ||
    filters.search.trim().length > 0;

  const resetFilters = () =>
    onFiltersChange({
      pool: 'all',
      priority: 'all',
      department: 'all',
      triggerCategory: 'all',
      status: 'all',
      urgentOnly: false,
      search: '',
    });

  const exportCsv = () => {
    const headers = [
      'Rang',
      'Vivier',
      'Entreprise',
      'Secteur',
      'Localisation',
      'Département',
      'Priorité',
      'Déclencheur',
      'Compelling Event',
      'Angle ITAD',
      'Cibles',
      'Statut CRM',
      'Postes estimés',
      'Notes',
    ];
    const escape = (val: string | number) =>
      `"${String(val).replace(/"/g, '""')}"`;

    const rows = filtered.map((acc) => {
      const st = states[acc.id];
      const statusLabel = STATUS_META[st?.status || 'a_contacter'].label;
      return [
        acc.rank,
        acc.pool === 'base50' ? 'Base 50' : 'Vivier +20',
        acc.company,
        acc.sector,
        acc.location,
        acc.department,
        acc.priority,
        acc.triggerType,
        acc.compellingEvent,
        acc.itadAngle,
        acc.targets.join(' | '),
        statusLabel,
        st ? st.estimatedDevices : acc.defaultEstimatedDevices,
        st?.notes || '',
      ]
        .map(escape)
        .join(';');
    });

    const csv = '\uFEFF' + [headers.join(';'), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prospection-itad-idf-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar & Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Pool Segmented Control */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'all', label: 'Tous (70)' },
                { id: 'base50', label: 'Base 50' },
                { id: 'vivier20', label: 'Vivier +20' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onFiltersChange({ ...filters, pool: tab.id })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filters.pool === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search + Export */}
          <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end min-w-[260px]">
            <div className="relative flex-1 max-w-sm min-w-[200px]">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={filters.search}
                onChange={(e) =>
                  onFiltersChange({ ...filters, search: e.target.value })
                }
                placeholder="Rechercher entreprise, immeuble, cible..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-colors"
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() => onFiltersChange({ ...filters, search: '' })}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Effacer la recherche"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={exportCsv}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Exporter CSV
            </button>
          </div>
        </div>

        {/* Secondary Filter Row */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
          <select
            value={filters.priority}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                priority: e.target.value as ProspectFilters['priority'],
              })
            }
            aria-label="Filtrer par priorité"
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="all">Toutes priorités</option>
            <option value="P1">Priorité P1 (Immédiate)</option>
            <option value="P2">Priorité P2 (Structuré)</option>
          </select>

          <select
            value={filters.department}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                department: e.target.value as ProspectFilters['department'],
              })
            }
            aria-label="Filtrer par département"
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="all">Tous départements IDF</option>
            {DEPT_OPTIONS.map((d) => (
              <option key={d} value={d}>
                Département {d}
              </option>
            ))}
          </select>

          <select
            value={filters.triggerCategory}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                triggerCategory: e.target.value as ProspectFilters['triggerCategory'],
              })
            }
            aria-label="Filtrer par déclencheur"
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="all">Tous déclencheurs</option>
            {TRIGGER_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                status: e.target.value as ProspectFilters['status'],
              })
            }
            aria-label="Filtrer par statut CRM"
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="all">Tous statuts CRM</option>
            {Object.entries(STATUS_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              onFiltersChange({ ...filters, urgentOnly: !filters.urgentOnly })
            }
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              filters.urgentOnly
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            Échéances déc. 2026 (5)
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Réinitialiser
            </button>
          )}

          <span className="ml-auto text-xs text-slate-500 tabular-nums">
            {filtered.length} compte{filtered.length > 1 ? 's' : ''} affiché
            {filtered.length > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-medium text-slate-900">
              Aucun compte ne correspond aux filtres actifs.
            </p>
            <p className="text-xs text-slate-500">
              Modifiez ou réinitialisez vos filtres pour retrouver l&apos;ensemble des 70 comptes IDF.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
            >
              Afficher tous les comptes
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4 w-14">N°</th>
                  <th className="py-3 px-4">Entreprise & Secteur</th>
                  <th className="py-3 px-4">Localisation</th>
                  <th className="py-3 px-4">Compelling Event (2025–2026)</th>
                  <th className="py-3 px-4 w-24">Priorité</th>
                  <th className="py-3 px-4 text-right w-24">Postes est.</th>
                  <th className="py-3 px-4 w-44">Statut suivi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((acc) => {
                  const st = states[acc.id];
                  const status: ProspectStatus = st?.status || 'a_contacter';
                  const devices = st ? st.estimatedDevices : acc.defaultEstimatedDevices;
                  const meta = STATUS_META[status];

                  return (
                    <tr
                      key={acc.id}
                      onClick={() => onSelectAccount(acc)}
                      className="hover:bg-slate-50/90 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums align-top">
                        #{String(acc.rank).padStart(2, '0')}
                      </td>
                      <td className="py-3 px-4 align-top min-w-[200px]">
                        <div className="font-semibold text-slate-900">
                          {acc.company}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {acc.sector} · {acc.pool === 'base50' ? 'Base 50' : 'Vivier +20'}
                          {acc.isDec2026Urgent ? ' · Échéance déc. 2026' : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top text-xs text-slate-600 min-w-[160px]">
                        <div className="font-medium text-slate-800">{acc.location}</div>
                        <div className="text-slate-500 mt-0.5">{acc.triggerType}</div>
                      </td>
                      <td className="py-3 px-4 align-top text-xs text-slate-600 max-w-md">
                        <p className="line-clamp-2 leading-relaxed">
                          {acc.compellingEvent}
                        </p>
                      </td>
                      <td className="py-3 px-4 align-top text-xs font-semibold tabular-nums">
                        <span
                          className={
                            acc.priority === 'P1' ? 'text-emerald-700' : 'text-amber-700'
                          }
                        >
                          {acc.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top text-right font-mono text-xs text-slate-700 tabular-nums">
                        {devices.toLocaleString('fr-FR')}
                      </td>
                      <td
                        className="py-3 px-4 align-top"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={status}
                          onChange={(e) =>
                            onQuickStatusChange(acc, e.target.value as ProspectStatus)
                          }
                          aria-label={`Statut de ${acc.company}`}
                          className={`w-full px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 ${meta.bgTint} ${meta.textColor}`}
                        >
                          {Object.entries(STATUS_META).map(([key, item]) => (
                            <option key={key} value={key} className="bg-white text-slate-900">
                              {item.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
