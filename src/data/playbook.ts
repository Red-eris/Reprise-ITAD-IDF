import type { MissionDefinition, ProspectAccount, ProspectStateOverlay } from '../types/itad';

export interface ExecutionSequence {
  step: number;
  title: string;
  timing: string;
  summary: string;
  keyAccounts: string[];
}

export const EXECUTION_SEQUENCES: ExecutionSequence[] = [
  {
    step: 1,
    title: 'Priorité échéances actives (déc. 2026)',
    timing: 'Immédiat — Semaine 1',
    summary:
      'Contacter en priorité TotalEnergies (emménagement The Link), Viatris Santé SAS et Yposekis (PSE déc. 2026), Garance (post-emménagement 9 rue Louis le Grand depuis juil. 2026) et Sanofi (anticipation chantier CB3).',
    keyAccounts: ['TotalEnergies', 'Viatris Santé SAS', 'Yposekis', 'Garance', 'Sanofi'],
  },
  {
    step: 2,
    title: 'Adapter le discours à la taille du compte',
    timing: 'Campagne appels & LinkedIn',
    summary:
      'Sur les ETI, cabinets (RSM, BDO, Dentons) et sites en PSE : reprise sans frais clé en main et enlèvement rapide. Sur les grands comptes (Engie, BNP Paribas, Microsoft, Safran) : proposer un lot pilote gratuit sur le matériel hors leasing ou le stock dormant.',
    keyAccounts: ['RSM', 'BDO', 'Dentons', 'Engie', 'BNP Paribas', 'Microsoft', 'Safran'],
  },
  {
    step: 3,
    title: 'Neutraliser la destruction physique',
    timing: 'Réponse à objection technique',
    summary:
      "Expliquer que seul le support de stockage contient les données : le broyage systématique détruit la valeur résiduelle et pénalise les quotas de réemploi, alors que l'effacement certifié NIST 800-88 niveau Purge (certificat par N° de série conservé ≥ 5 ans) sécurise le RGPD et permet le réemploi via 60 reconditionneurs en France.",
    keyAccounts: ['Dentons', 'Dassault Systèmes', 'JP Morgan', 'Safran'],
  },
  {
    step: 4,
    title: 'Binôme DSI / RSSI + Immobilier / RSE',
    timing: 'Multi-threading systématique',
    summary:
      "Adresser au DSI/RSSI la conformité RGPD/NIS 2 et certificats ISO 27001 / NIST 800-88, et doubler auprès d'Immobilier/RSE sur le débarras gratuit des plateaux et le bilan carbone auditable (CSRD, REEN, AGEC).",
    keyAccounts: ['TotalEnergies', 'Engie', 'Hermès', 'Nexans'],
  },
];

export interface MarketLever {
  id: string;
  category: string;
  headline: string;
  application: string;
  metrics: { label: string; value: string }[];
  argument: string;
}

export const MARKET_LEVERS: MarketLever[] = [
  {
    id: 'immobilier',
    category: 'Levier Immobilier IDF',
    headline: 'Contraction de la demande & vacance élevée',
    application: 'Contexte marché tertiaire',
    metrics: [
      { label: 'Demande placée 2025', value: '-9 % (1,64 M m²)' },
      { label: 'Demande placée 9M 2026', value: '-14 % (1,05 M m²)' },
      { label: 'Stock vacant total IDF', value: '~8 M m² (Evalium)' },
    ],
    argument:
      'Le passage au travail hybride et la restitution de plateaux libèrent massivement des postes fixes, écrans et stations d’accueil sans budget dédié au déséquipement.',
  },
  {
    id: 'cyber',
    category: 'Levier Cyber & RGPD',
    headline: 'Sanctions CNIL, fuites de données & NIS 2',
    application: 'Argument DSI / RSSI / DPO',
    metrics: [
      { label: 'Sanctions CNIL 2025', value: '83 (~487 M€)' },
      { label: 'Fuites de données FR 2026', value: '163 (313 depuis 2025)' },
      { label: 'Organisations visées NIS 2', value: '~15 000 (Sénat nov. 2026)' },
    ],
    argument:
      'Amendes RGPD jusqu’à 10–20 M€ ou 2–4 % du CA mondial. Exigence absolue d’effacement certifié NIST 800-88 Purge sur SSD avec certificat nominatif par N° de série conservé ≥ 5 ans.',
  },
  {
    id: 'rse',
    category: 'Levier Réglementaire RSE',
    headline: 'CSRD / Omnibus, REEN & Loi AGEC',
    application: 'Argument RSE / Achats publics',
    metrics: [
      { label: 'Omnibus (UE) 2026/470', value: '>1 000 sal. & >450 M€ CA' },
      { label: 'Quotas réemploi REEN', value: '50 % (public > 50k hab.)' },
      { label: 'Loi AGEC achat IT public', value: '20 % (25 % en 2027)' },
    ],
    argument:
      'Même après recentrage CSRD, la pression Scope 3 reste forte sur les fournisseurs et ETI. Notre bilan carbone auditable et notre réseau de 60 reconditionneurs en France alimentent directement les indicateurs extra-financiers.',
  },
  {
    id: 'pse',
    category: 'Levier Restructurations',
    headline: 'Vague de PSE en pharma & Île-de-France',
    application: 'Gisement à forte conversion',
    metrics: [
      { label: 'Cœur géographique PSE', value: '92 & 91 (Santé/Pharma)' },
      { label: 'Source terrain', value: 'Recensement CGT mars 2026' },
      { label: 'Frein budgétaire levé', value: 'Reprise à coût zéro' },
    ],
    argument:
      'Les PSE génèrent des retours massifs de PC portables et smartphones rendus par les salariés sortants sans budget de débarras. La reprise sans frais avec traçabilité RGPD lève immédiatement l’objection financière.',
  },
];

export interface ObjectionCard {
  id: string;
  objection: string;
  persona: string;
  response: string;
  proofPoint: string;
}

export const OBJECTION_CARDS: ObjectionCard[] = [
  {
    id: 'obj_shred',
    objection: '« Par sécurité, on préfère broyer physiquement tous nos disques et machines. »',
    persona: 'RSSI / DSI / DPO',
    response:
      "Seul le support de stockage contient les données. Le broyage systématique détruit la valeur résiduelle des machines et pénalise vos quotas de réemploi RSE/REEN. L'effacement logique NIST 800-88 niveau Purge + norme ISO 27001 garantit une suppression irréversible même sur SSD modernes, avec un certificat nominatif par N° de série conservé ≥ 5 ans — tout en permettant le reconditionnement en France.",
    proofPoint: 'NIST 800-88 Purge · ISO 27001 · Certificat N° série ≥ 5 ans',
  },
  {
    id: 'obj_leasing',
    objection: '« Notre parc principal est géré en leasing par notre loueur. »',
    persona: 'Achats IT / IT Asset Manager',
    response:
      "Nous n'intervenons pas contre votre contrat de leasing : nous ciblons en approche « lot pilote gratuit » tout le hors-leasing qui encombre vos locaux lors d'un déménagement ou d'un passage au travail hybride — écrans, stations d'accueil, périphériques, switches, smartphones et stocks dormants hérités.",
    proofPoint: 'Lot pilote gratuit · Hors-leasing & stocks dormants',
  },
  {
    id: 'obj_budget',
    objection: '« Suite au PSE / déménagement, nous n’avons aucun budget pour le déséquipement IT. »',
    persona: 'DAF / Services Généraux / RH',
    response:
      'Notre modèle est justement une reprise sans frais (coût zéro) financée par la revalorisation auprès de notre réseau de 60 reconditionneurs en France. Vous économisez les coûts de débarras et de destruction DEEE tout en recevant gratuitement les certificats d’effacement et le bilan carbone auditable.',
    proofPoint: 'Reprise sans frais · Réseau 60 reconditionneurs France',
  },
  {
    id: 'obj_incumbent',
    objection: '« Nous avons déjà un prestataire DEEE historique. »',
    persona: 'Direction Immobilière / RSE',
    response:
      "Un prestataire DEEE classique privilégie souvent le recyclage matière (broyage), ce qui dégrade votre taux de réemploi REEN/AGEC (50 % requis dans le public) et votre bilan carbone Scope 3. Proposez-nous en second sourcing sur un bâtiment libéré ou un lot périphérique pour comparer nos certificats nominatifs et notre bilan carbone CSRD.",
    proofPoint: 'Second sourcing · Bilan carbone CSRD Scope 3 · Quotas REEN 50 %',
  },
];

export const GAMIFICATION_LEVELS = [
  { level: 1, title: 'Alternant Éclaireur', minXp: 0 },
  { level: 2, title: 'Chasseur ITAD IDF', minXp: 250 },
  { level: 3, title: 'Expert Conformité NIST 800-88', minXp: 700 },
  { level: 4, title: 'Stratège Scope 3 & CSRD', minXp: 1400 },
  { level: 5, title: 'Architecte Réemploi 60 FR', minXp: 2400 },
  { level: 6, title: 'Directeur Économie Circulaire', minXp: 3800 },
];

export function getLevelInfo(xp: number) {
  let current = GAMIFICATION_LEVELS[0];
  let next = GAMIFICATION_LEVELS[1];
  for (let i = 0; i < GAMIFICATION_LEVELS.length; i++) {
    if (xp >= GAMIFICATION_LEVELS[i].minXp) {
      current = GAMIFICATION_LEVELS[i];
      next = GAMIFICATION_LEVELS[i + 1] ?? null;
    }
  }
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, progressPct };
}

const isTouched = (
  account: ProspectAccount,
  states: Record<string, ProspectStateOverlay>
) => {
  const s = states[account.id];
  return Boolean(s && s.status !== 'a_contacter');
};

const isAdvanced = (
  account: ProspectAccount,
  states: Record<string, ProspectStateOverlay>
) => {
  const s = states[account.id];
  return Boolean(
    s &&
      (s.status === 'rdv_obtenu' ||
        s.status === 'lot_pilote' ||
        s.status === 'reprise_planifiee' ||
        s.status === 'gagne')
  );
};

export const MISSIONS: MissionDefinition[] = [
  {
    id: 'mission_dec2026',
    title: 'Opération Échéances Décembre 2026',
    description:
      'Contacter les 5 comptes urgents identifiés en Semaine 1 : TotalEnergies, Sanofi, Garance, Viatris Santé SAS et Yposekis.',
    xpReward: 250,
    badgeLabel: 'Sprinter Déc. 2026',
    targetCount: 5,
    evaluate: (accounts, states) =>
      accounts.filter((a) => a.isDec2026Urgent && isTouched(a, states)).length,
  },
  {
    id: 'mission_pharma_pse',
    title: 'Raid Pharma PSE (91 & 92)',
    description:
      'Contacter au moins 6 comptes pharmaceutiques ou santé en restructuration / PSE dans les Hauts-de-Seine ou en Essonne.',
    xpReward: 200,
    badgeLabel: 'Spécialiste PSE Santé',
    targetCount: 6,
    evaluate: (accounts, states) =>
      accounts.filter(
        (a) =>
          a.triggerCategory === "Plan de Sauvegarde de l'Emploi (PSE)" &&
          (a.department === '91' || a.department === '92') &&
          isTouched(a, states)
      ).length,
  },
  {
    id: 'mission_arboretum',
    title: 'Écosystème Campus Arboretum',
    description:
      'Engager 5 preneurs du campus bas carbone Arboretum à Nanterre (AstraZeneca, Spie Batignolles, RATP, DKV, Stora Enso, CCI 92, Comet, Sinea).',
    xpReward: 180,
    badgeLabel: 'Ambassadeur Arboretum',
    targetCount: 5,
    evaluate: (accounts, states) =>
      accounts.filter((a) => a.isArboretum && isTouched(a, states)).length,
  },
  {
    id: 'mission_public_reen',
    title: 'Conformité Publique REEN & AGEC',
    description:
      'Contacter les 5 acteurs publics soumis au quota de 50 % de réemploi (Ministère Éducation, Seine-Saint-Denis, RATP, Dauphine, CCI 92).',
    xpReward: 220,
    badgeLabel: 'Garant REEN / AGEC',
    targetCount: 5,
    evaluate: (accounts, states) =>
      accounts.filter((a) => a.isPublicSector && isTouched(a, states)).length,
  },
  {
    id: 'mission_multithread',
    title: 'Maître du Multi-Threading',
    description:
      'Valider le binôme cible (au moins 2 interlocuteurs contactés, ex. DSI/RSSI + Immobilier/RSE) sur 5 comptes différents.',
    xpReward: 240,
    badgeLabel: 'Binôme DSI + RSE',
    targetCount: 5,
    evaluate: (accounts, states) =>
      accounts.filter((a) => (states[a.id]?.checkedTargets.length ?? 0) >= 2).length,
  },
  {
    id: 'mission_pipeline_rdv',
    title: 'Décrocher 5 RDV ou Lots Pilotes',
    description:
      'Faire progresser au moins 5 comptes au stade RDV obtenu, Lot pilote, Reprise planifiée ou Gagné.',
    xpReward: 400,
    badgeLabel: 'Closer ITAD',
    targetCount: 5,
    evaluate: (accounts, states) => accounts.filter((a) => isAdvanced(a, states)).length,
  },
  {
    id: 'mission_sim_master',
    title: 'Maîtrise des Jeux & Argumentaires',
    description:
      'Terminer au moins 3 parties d’entraînement (Duel d’Objections ou Tri & Routing 60 FR).',
    xpReward: 150,
    badgeLabel: 'Stratège Certifié',
    targetCount: 3,
    evaluate: (_accounts, _states, profile) => Math.min(3, profile.gamesPlayed),
  },
];

export interface OutreachTemplates {
  emailSubject: string;
  emailBody: string;
  linkedinNote: string;
  callOpener: string;
}

export function generateOutreachScripts(account: ProspectAccount): OutreachTemplates {
  const isPse = account.triggerCategory === "Plan de Sauvegarde de l'Emploi (PSE)";
  const isPublic = Boolean(account.isPublicSector);
  const targetStr = account.targets.join(' / ');

  const leverNote = isPublic
    ? "En tant qu'acteur soumis aux obligations REEN (50 % de réemploi) et AGEC, nos bordereaux et certificats nominatifs alimentent directement vos audits publics."
    : isPse
      ? "Dans un contexte de restitution de postes sans budget dédié au déséquipement, notre reprise à coût zéro inclut la logistique, l'effacement et la traçabilité RGPD."
      : "Dans un contexte d'emménagement / réaménagement de plateaux, notre reprise sans frais libère vos équipes des équipements hors leasing ou stocks dormants tout en générant un bilan carbone CSRD Scope 3 auditable.";

  return {
    emailSubject: `${account.company} (${account.location}) — Reprise sans frais du parc IT & certificats NIST 800-88`,
    emailBody: `Bonjour,\n\nÀ la suite de votre actualité (${account.triggerType} — ${account.compellingEvent}), les équipes ${targetStr} sont souvent confrontées à l'évacuation rapide d'équipements informatiques excédentaires ou hors leasing.\n\nNous proposons aux grands comptes d'Île-de-France une reprise 100 % sans frais adossée à un réseau de 60 reconditionneurs en France, incluant :\n- Effacement certifié ISO 27001 / NIST 800-88 niveau Purge (certificat nominatif par N° de série conservé ≥ 5 ans, même sur SSD modernes)\n- Bilan carbone auditable prêt pour votre reporting RSE / CSRD (Scope 3)\n- Enlèvement clé en main sans mobiliser vos équipes internes.\n\n${leverNote}\n\nSeriez-vous disponible 15 minutes cette semaine pour évaluer un premier lot pilote gratuit ?\n\nBien cordialement,`,
    linkedinNote: `Bonjour, j'ai suivi l'actualité de ${account.company} (${account.triggerType} sur ${account.location}). Nous accompagnons les directions ${account.targets[0] || 'IT & RSE'} en IDF sur la reprise sans frais de matériels IT via 60 reconditionneurs français, avec certificats NIST 800-88 / ISO 27001 et bilan carbone auditable. Ravi d'échanger !`,
    callOpener: `« Bonjour, je vous appelle au sujet de votre actualité sur ${account.location} (${account.triggerType}). Lorsque les équipes ${account.targets[0] || 'IT'} libèrent des postes ou du matériel hors leasing, le réflexe est souvent de payer un broyage DEEE. Nous intervenons gratuitement en Île-de-France via 60 reconditionneurs français en délivrant un certificat d'effacement NIST 800-88 Purge par numéro de série et un bilan carbone CSRD. Est-ce que vous avez déjà défini le schéma de sortie pour le matériel non réemployé en interne ? »`,
  };
}

// === MINI-GAME 1: DUEL D'OBJECTIONS & ANGLES D'ATTAQUE ===
export interface QuizQuestion {
  id: string;
  accountName: string;
  sector: string;
  location: string;
  compellingEvent: string;
  scenario: string;
  options: { id: string; text: string; isCorrect: boolean; explanation: string }[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    accountName: 'TotalEnergies',
    sector: 'Énergie (92)',
    location: 'Puteaux — The Link (130 000 m²)',
    compellingEvent:
      'Regroupement fin 2026 de 5 500 à 6 000 salariés des tours Coupole et Michelet vers The Link.',
    scenario:
      "Le responsable IT vous répond : « Nos PC portables sont en leasing, donc nous n'avons besoin de rien. » Quelle est la meilleure réplique ?",
    options: [
      {
        id: 'a',
        text: 'Proposer un rachat massif de leur parc en leasing avant échéance.',
        isCorrect: false,
        explanation:
          'Le leasing appartient au loueur : attaquer frontalement le contrat bloquera la discussion.',
      },
      {
        id: 'b',
        text: 'Cibler les reliquats hors leasing des 2 tours libérées (écrans, stations, périphériques) avec bilan carbone CSRD et certificats par N° de série.',
        isCorrect: true,
        explanation:
          "Exact ! C'est l'approche challenger recommandée : évacuer sans frais les reliquats hors leasing des deux tours et fournir un bilan Scope 3 / CSRD auditable.",
      },
      {
        id: 'c',
        text: 'Proposer uniquement un broyage sur site facturé au kilo.',
        isCorrect: false,
        explanation:
          'Facturer du broyage détruit votre valeur différenciante (reprise sans frais + réemploi 60 FR).',
      },
    ],
  },
  {
    id: 'q2',
    accountName: 'Dentons',
    sector: "Cabinet d'avocats (75)",
    location: 'Paris 8e — 26-28 rue de Madrid (5 200 m²)',
    compellingEvent: 'Prise à bail majeure de 5 200 m² dans le QCA parisien.',
    scenario:
      'Le RSSI / IT Manager refuse le réemploi par crainte du secret professionnel des dossiers clients sur les SSD. Que répondez-vous ?',
    options: [
      {
        id: 'a',
        text: 'Expliquer que seul le support contient les données : effacement NIST 800-88 niveau Purge + ISO 27001 avec certificat nominatif par N° de série conservé ≥ 5 ans.',
        isCorrect: true,
        explanation:
          'Parfait ! Vous neutralisez la destruction physique en prouvant la conformité RGPD/NIS 2 sur SSD modernes avec une preuve auditable par numéro de série.',
      },
      {
        id: 'b',
        text: 'Lui dire qu’un formatage rapide Windows suffit avant la revente.',
        isCorrect: false,
        explanation:
          'Inacceptable en sécurité juridique : seul le niveau NIST 800-88 Purge est opposable en audit.',
      },
      {
        id: 'c',
        text: 'Accepter de tout broyer sans tenter le tri ni le réemploi.',
        isCorrect: false,
        explanation:
          'Le broyage systématique détruit la valeur résiduelle et annule votre modèle économique de réemploi.',
      },
    ],
  },
  {
    id: 'q3',
    accountName: "Ministère de l'Éducation, de la Jeunesse et des Sports",
    sector: 'Secteur public (94)',
    location: 'Gentilly — Six Degrés (39 000 m²)',
    compellingEvent:
      'Prise à bail majeure de 37 400 à 39 000 m² soumise à la loi REEN depuis 2025.',
    scenario:
      'Quel argument réglementaire fait mouche immédiatement auprès de l’acheteur public et de la DSI ministérielle ?',
    options: [
      {
        id: 'a',
        text: 'La directive Omnibus (UE) qui supprime toutes les obligations RSE dans le public.',
        isCorrect: false,
        explanation:
          "Faux : la directive Omnibus recentre la CSRD privée, mais les lois REEN (50 % de réemploi) et AGEC s'appliquent pleinement au secteur public.",
      },
      {
        id: 'b',
        text: 'La fourniture de bordereaux et certificats de réemploi prouvant le quota légal REEN de 50 % et AGEC (20 % à 30 %) lors du regroupement.',
        isCorrect: true,
        explanation:
          "Exactement ! Les entités publiques doivent prouver 50 % de réemploi des matériels réformés (loi REEN) avec pièces justificatives d'audit.",
      },
      {
        id: 'c',
        text: 'Une remise exceptionnelle de 15 % sur nos frais d’enlèvement.',
        isCorrect: false,
        explanation:
          "Notre reprise est déjà sans frais ! Mettre en avant une remise crée de la confusion.",
      },
    ],
  },
  {
    id: 'q4',
    accountName: 'Viatris Santé SAS',
    sector: 'Pharmacie (92)',
    location: 'Hauts-de-Seine — PSE déc. 2026',
    compellingEvent: 'PSE de 117 personnes daté de décembre 2026 (échéance immédiate).',
    scenario:
      "La DRH et la DSI signalent un afflux de 117 PC portables rendus sans ligne budgétaire prévue pour le débarras. Quelle proposition soumettre ?",
    options: [
      {
        id: 'a',
        text: 'Attendre le prochain budget annuel 2027 pour planifier une mission payante.',
        isCorrect: false,
        explanation:
          'Le pic de restitution est immédiat (déc. 2026) et le stock dormant perd de la valeur chaque mois.',
      },
      {
        id: 'b',
        text: 'Enlèvement planifié à coût zéro (reprise sans frais), effacement certifié ISO 27001 / NIST 800-88 des données santé/RH et bordereau DEEE.',
        isCorrect: true,
        explanation:
          'Bravo ! La gratuité de la reprise lève immédiatement le blocage budgétaire post-PSE tout en sécurisant les données sensibles santé.',
      },
      {
        id: 'c',
        text: 'Demander aux salariés sortants de déposer leurs PC en déchetterie.',
        isCorrect: false,
        explanation:
          'Risque critique de fuite de données RGPD (sanctions CNIL jusqu’à 4 % du CA).',
      },
    ],
  },
  {
    id: 'q5',
    accountName: 'AstraZeneca',
    sector: 'Pharmacie (92)',
    location: 'Nanterre — Campus Arboretum (11 200 m²)',
    compellingEvent: 'Installation sur le campus en bois massif bas carbone Arboretum à Nanterre.',
    scenario:
      'Comment aligner votre prise de contact avec le positionnement du campus Arboretum ?',
    options: [
      {
        id: 'a',
        text: "Mettre en avant la cohérence bas carbone : éviter la destruction physique, privilégier l'effacement NIST 800-88 et le réemploi via 60 reconditionneurs français avec bilan carbone Scope 3.",
        isCorrect: true,
        explanation:
          "Parfait ! Les preneurs d'Arboretum (AstraZeneca, Spie Batignolles, DKV, Stora Enso...) ont une forte sensibilité bas carbone.",
      },
      {
        id: 'b',
        text: 'Envoyer un argumentaire générique centré uniquement sur la destruction mécanique.',
        isCorrect: false,
        explanation:
          "Cela va à l'encontre de la démarche bas carbone d'un emménagement sur Arboretum.",
      },
      {
        id: 'c',
        text: 'Ne contacter que les Services Généraux sans jamais solliciter la DSI ou le RSSI.',
        isCorrect: false,
        explanation:
          'La séquence 4 recommande le multi-threading systématique : binôme DSI/RSSI + Immobilier/RSE.',
      },
    ],
  },
  {
    id: 'q6',
    accountName: 'BNP Paribas',
    sector: 'Banque (92)',
    location: 'Levallois-Perret — 20 000 m²',
    compellingEvent: 'Prise à bail de 20 000 m² au 20 avenue Georges Pompidou.',
    scenario:
      'Quelle porte d’entrée privilégier sur un très grand compte bancaire déjà équipé de contrats cadres ?',
    options: [
      {
        id: 'a',
        text: 'Un lot pilote gratuit sur le matériel hors leasing ou stock dormant (écrans, périphériques, switches) avec traçabilité bancaire RGPD / NIS 2.',
        isCorrect: true,
        explanation:
          'Exact ! Sur les grands comptes (Engie, BNP Paribas, Microsoft, Safran), la séquence 2 recommande un lot pilote gratuit hors leasing.',
      },
      {
        id: 'b',
        text: 'Exiger l’exclusivité mondiale immédiate sur l’ensemble des serveurs datacenter.',
        isCorrect: false,
        explanation:
          'Trop ambitieux en premier contact ; le lot pilote permet de prouver la qualité des certificats rapidement.',
      },
      {
        id: 'c',
        text: 'Ignorer la directive NIS 2 car le secteur bancaire n’est pas concerné.',
        isCorrect: false,
        explanation:
          'Le secteur financier et ~15 000 organisations en France sont au cœur des exigences NIS 2 adoptées par le Sénat en nov. 2026.',
      },
    ],
  },
];

// === MINI-GAME 2: TRI & ROUTING 60 RECONDITIONNEURS FR ===
export interface RoutingLotScenario {
  id: string;
  accountName: string;
  lotTitle: string;
  deviceSummary: string;
  deviceCount: number;
  contextClue: string;
  correctWipe: 'nist_purge' | 'physical_hs' | 'basic_reset';
  correctChannel: 'reemploi_60fr' | 'deee_only';
  correctDeliverable: 'full_pack' | 'deee_only';
  co2SavedKg: number;
  explanation: string;
}

export const ROUTING_SCENARIOS: RoutingLotScenario[] = [
  {
    id: 'lot_novartis',
    accountName: 'Novartis (Essonne 91)',
    lotTitle: 'Lot post-PSE R&D Pharma',
    deviceSummary: '180 PC portables SSD + 65 smartphones + 90 stations d’accueil',
    deviceCount: 335,
    contextClue: 'Données R&D santé hautement confidentielles (RGPD / secrets industriels), matériel de moins de 4 ans.',
    correctWipe: 'nist_purge',
    correctChannel: 'reemploi_60fr',
    correctDeliverable: 'full_pack',
    co2SavedKg: 42500,
    explanation:
      'Effacement NIST 800-88 Purge obligatoire sur SSD/smartphones, fléchage réemploi vers le réseau de 60 reconditionneurs FR et remise du pack complet (certificats par N° de série + bilan carbone CSRD).',
  },
  {
    id: 'lot_tbwa',
    accountName: 'TBWA (Boulogne 92)',
    lotTitle: 'Transfert Boucle Sud — Stations Créatives',
    deviceSummary: '65 stations graphiques & écrans calibrés',
    deviceCount: 65,
    contextClue: 'Matériel créatif à très forte valeur résiduelle lors du transfert vers Just Be.',
    correctWipe: 'nist_purge',
    correctChannel: 'reemploi_60fr',
    correctDeliverable: 'full_pack',
    co2SavedKg: 14800,
    explanation:
      'Les stations graphiques ont un potentiel de reconditionnement majeur en France après purge certifiée NIST 800-88 / ISO 27001.',
  },
  {
    id: 'lot_ministere',
    accountName: 'Ministère de l’Éducation (Gentilly 94)',
    lotTitle: 'Regroupement Six Degrés — Flotte Bureautique',
    deviceSummary: '240 PC fixes réformés + 20 écrans cassés non réparables',
    deviceCount: 260,
    contextClue: 'Acteur public soumis à la loi REEN (50 % de réemploi obligatoire) et loi AGEC.',
    correctWipe: 'nist_purge',
    correctChannel: 'reemploi_60fr',
    correctDeliverable: 'full_pack',
    co2SavedKg: 36400,
    explanation:
      'En orientant les 240 PC vers nos 60 reconditionneurs FR (92 % du lot) et les 20 écrans HS en DEEE agréé, vous dépassez largement le quota REEN de 50 % avec certificats à l’appui.',
  },
  {
    id: 'lot_bnp',
    accountName: 'BNP Paribas (Levallois 92)',
    lotTitle: 'Lot Pilote Hors Leasing',
    deviceSummary: '120 écrans + 45 switches & périphériques réseau',
    deviceCount: 165,
    contextClue: 'Équipements hors contrat de location libérés lors de l’installation au 20 av. Georges Pompidou.',
    correctWipe: 'nist_purge',
    correctChannel: 'reemploi_60fr',
    correctDeliverable: 'full_pack',
    co2SavedKg: 19200,
    explanation:
      'Même sur les équipements réseau (switches), la configuration interne est purgée (NIST 800-88 / NIS 2) avant reconditionnement et remise du bilan Scope 3.',
  },
  {
    id: 'lot_safran_hs',
    accountName: 'Safran (Vanves 92)',
    lotTitle: 'Supports industriels hors service',
    deviceSummary: '38 disques défectueux non lisibles (secteurs Défense)',
    deviceCount: 38,
    contextClue: 'Supports magnétiques/SSD endommagés ne répondant plus aux commandes logicielles d’effacement.',
    correctWipe: 'physical_hs',
    correctChannel: 'deee_only',
    correctDeliverable: 'deee_only',
    co2SavedKg: 450,
    explanation:
      'Le tri rigoureux impose la destruction physique ciblée uniquement lorsque le support est défectueux/illisible (puis filière DEEE agréée + bordereau), sans gaspiller les unités saines.',
  },
];
