import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, ShieldAlert } from 'lucide-react';
import {
  EXECUTION_SEQUENCES,
  MARKET_LEVERS,
  OBJECTION_CARDS,
} from '../data/playbook';
import type { ProspectAccount } from '../types/itad';

interface PlaybookViewProps {
  accounts: ProspectAccount[];
  onSelectAccount: (account: ProspectAccount) => void;
}

export const PlaybookView: React.FC<PlaybookViewProps> = ({
  accounts,
  onSelectAccount,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const openCompanyByName = (name: string) => {
    const match = accounts.find(
      (a) => a.company.toLowerCase() === name.toLowerCase()
    );
    if (match) onSelectAccount(match);
  };

  const copyText = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-10">
      {/* Execution Sequences */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Séquence d&apos;exécution commerciale (Fin 2026)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Plan d&apos;attaque en 4 temps issu de l&apos;analyse des 70 comptes IDF. Cliquez sur un compte clé pour ouvrir sa fiche.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EXECUTION_SEQUENCES.map((seq) => (
            <div
              key={seq.step}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="text-xs font-medium text-emerald-700">
                  0{seq.step}. {seq.timing}
                </div>
                <h3 className="text-base font-semibold text-slate-900 mt-1">
                  {seq.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {seq.summary}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                {seq.keyAccounts.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => openCompanyByName(name)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    {name}
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Market & Regulatory Levers */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Leviers marché & réglementaires (2025–2026)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Données chiffrées vérifiées pour légitimer la prise de contact auprès des DSI, RSSI, DRH et Directions RSE.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {MARKET_LEVERS.map((lever) => (
            <div
              key={lever.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div>
                <div className="text-xs font-medium text-slate-500">
                  {lever.category} · {lever.application}
                </div>
                <h3 className="text-base font-semibold text-slate-900 mt-1">
                  {lever.headline}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {lever.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70"
                  >
                    <div className="text-xs text-slate-500">{m.label}</div>
                    <div className="font-mono text-xs font-semibold text-slate-900 mt-0.5 tabular-nums">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {lever.argument}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Objection Battlecards */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Traitement des objections ITAD
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Répliques prêtes à l&apos;emploi pour neutraliser le broyage systématique, le tout-leasing ou le blocage budgétaire.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OBJECTION_CARDS.map((card) => (
            <div
              key={card.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    Interlocuteur : {card.persona}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {card.objection}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {card.response}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 truncate">
                  {card.proofPoint}
                </span>
                <button
                  type="button"
                  onClick={() => copyText(card.id, card.response)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {copiedId === card.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      Copié
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copier
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
