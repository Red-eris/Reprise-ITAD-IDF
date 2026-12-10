import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Leaf, Save, ShieldCheck, Users, X } from 'lucide-react';
import { generateOutreachScripts } from '../data/playbook';
import {
  STATUS_META,
  type ProspectAccount,
  type ProspectStateOverlay,
  type ProspectStatus,
} from '../types/itad';

interface ProspectDrawerProps {
  account: ProspectAccount | null;
  state: ProspectStateOverlay | undefined;
  onClose: () => void;
  onSaveAccountState: (
    account: ProspectAccount,
    draft: {
      status: ProspectStatus;
      estimatedDevices: number;
      notes: string;
      checkedTargets: string[];
      nextFollowUp: string;
    }
  ) => Promise<void>;
  onCopyOutreach: (account: ProspectAccount, channel: 'email' | 'linkedin' | 'call') => Promise<void>;
}

export const ProspectDrawer: React.FC<ProspectDrawerProps> = ({
  account,
  state,
  onClose,
  onSaveAccountState,
  onCopyOutreach,
}) => {
  const [status, setStatus] = useState<ProspectStatus>('a_contacter');
  const [estimatedDevices, setEstimatedDevices] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [checkedTargets, setCheckedTargets] = useState<string[]>([]);
  const [nextFollowUp, setNextFollowUp] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const [pitchTab, setPitchTab] = useState<'email' | 'linkedin' | 'call'>('email');
  const [copiedTab, setCopiedTab] = useState<string | null>(null);

  useEffect(() => {
    if (!account) return;
    setStatus(state?.status || 'a_contacter');
    setEstimatedDevices(
      state ? state.estimatedDevices : account.defaultEstimatedDevices
    );
    setNotes(state?.notes || '');
    setCheckedTargets(state?.checkedTargets || []);
    setNextFollowUp(state?.nextFollowUp || '');
    setSavedFeedback(false);
    setCopiedTab(null);
  }, [account, state]);

  const scripts = useMemo(
    () => (account ? generateOutreachScripts(account) : null),
    [account]
  );

  if (!account || !scripts) return null;

  const toggleTarget = (role: string) => {
    setCheckedTargets((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveAccountState(account, {
        status,
        estimatedDevices,
        notes,
        checkedTargets,
        nextFollowUp,
      });
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    const text =
      pitchTab === 'email'
        ? `Objet : ${scripts.emailSubject}\n\n${scripts.emailBody}`
        : pitchTab === 'linkedin'
          ? scripts.linkedinNote
          : scripts.callOpener;
    await navigator.clipboard.writeText(text);
    setCopiedTab(pitchTab);
    await onCopyOutreach(account, pitchTab);
    setTimeout(() => setCopiedTab(null), 2000);
  };

  const estimatedCo2Kg = Math.round(estimatedDevices * 125);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-2xl bg-white h-full overflow-y-auto border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
        aria-label={`Détails du compte ${account.company}`}
      >
        {/* Drawer Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 tabular-nums">
              Compte #{String(account.rank).padStart(2, '0')} ·{' '}
              {account.pool === 'base50' ? 'Base 50' : 'Vivier +20'} · Priorité{' '}
              <span
                className={
                  account.priority === 'P1'
                    ? 'font-semibold text-emerald-700'
                    : 'font-semibold text-amber-700'
                }
              >
                {account.priority}
              </span>
              {account.isDec2026Urgent ? ' · Échéance déc. 2026' : ''}
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1 truncate">
              {account.company}
            </h2>
            <div className="text-xs text-slate-600 mt-0.5">
              {account.sector} · {account.location}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Fermer le volet"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Compelling Event & ITAD Angle */}
          <div className="grid grid-cols-1 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-semibold text-slate-500">
                Compelling Event documenté · {account.triggerType}
              </div>
              <p className="text-sm text-slate-800 mt-1.5 leading-relaxed">
                {account.compellingEvent}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/80">
              <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Angle d&apos;attaque ITAD recommandé (ISO 27001 / NIST 800-88 / RSE)
              </div>
              <p className="text-sm text-slate-800 mt-1.5 leading-relaxed">
                {account.itadAngle}
              </p>
            </div>
          </div>

          {/* CRM Tracking Form */}
          <form onSubmit={handleSave} className="space-y-5 border-t border-slate-200 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Suivi commercial & Multi-threading
              </h3>
              <span className="text-xs text-slate-500 flex items-center gap-1 tabular-nums">
                <Leaf className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                ~{(estimatedCo2Kg / 1000).toFixed(1)} t CO₂e évitables
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Statut pipeline
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProspectStatus)}
                  className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {Object.entries(STATUS_META).map(([key, meta]) => (
                    <option key={key} value={key}>
                      {meta.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Postes estimés (nb unités)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100000}
                  value={estimatedDevices}
                  onChange={(e) =>
                    setEstimatedDevices(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Prochaine relance
                </label>
                <input
                  type="date"
                  value={nextFollowUp}
                  onChange={(e) => setNextFollowUp(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            {/* Multi-threading Targets */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  Cibles prioritaires contactées (Bonus +40 XP dès 2 rôles)
                </span>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {checkedTargets.length} / {account.targets.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {account.targets.map((role) => {
                  const active = checkedTargets.includes(role);
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => toggleTarget(role)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                        active
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      {role}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Notes d&apos;appels, interlocuteurs identifiés & prochaines étapes
              </label>
              <textarea
                rows={3}
                maxLength={2000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Contacté la DSI sur LinkedIn, renvoyé vers le responsable Environnement de Travail pour le lot hors leasing..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 resize-y"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {savedFeedback
                  ? 'Suivi enregistré et points mis à jour.'
                  : 'Enregistrez pour synchroniser et gagner vos points XP.'}
              </span>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                {saving ? 'Enregistrement...' : 'Enregistrer le suivi'}
              </button>
            </div>
          </form>

          {/* Outreach Script Generator */}
          <div className="border-t border-slate-200 pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Générateur d&apos;accroche personnalisée (+10 XP au copier)
              </h3>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'email', label: 'Email' },
                    { id: 'linkedin', label: 'LinkedIn' },
                    { id: 'call', label: 'Script Appel' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPitchTab(t.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      pitchTab === t.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
              {pitchTab === 'email' && (
                <>
                  <div className="font-semibold text-slate-900 mb-2">
                    Objet : {scripts.emailSubject}
                  </div>
                  {scripts.emailBody}
                </>
              )}
              {pitchTab === 'linkedin' && scripts.linkedinNote}
              {pitchTab === 'call' && scripts.callOpener}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                {copiedTab === pitchTab ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Copié (+10 XP)
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Copier l&apos;accroche
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
