export type PriorityLevel = 'P1' | 'P2';
export type PoolType = 'base50' | 'vivier20';
export type DepartmentCode = '75' | '92' | '94' | '91' | '93' | '78' | 'IDF';

export type TriggerCategory =
  | 'Prise à bail majeure'
  | 'Siège social / Chantier'
  | 'Obligation légale REEN / AGEC'
  | 'Plan de Sauvegarde de l\'Emploi (PSE)'
  | 'Campus bas carbone'
  | 'Rapprochement / Fusion';

export type ProspectStatus =
  | 'a_contacter'
  | 'contacte'
  | 'rdv_obtenu'
  | 'lot_pilote'
  | 'reprise_planifiee'
  | 'gagne'
  | 'non_retenu';

export interface ProspectAccount {
  id: string;
  rank: number;
  pool: PoolType;
  company: string;
  sector: string;
  location: string;
  department: DepartmentCode;
  triggerType: string;
  triggerCategory: TriggerCategory;
  compellingEvent: string;
  itadAngle: string;
  priority: PriorityLevel;
  targets: string[];
  isDec2026Urgent?: boolean;
  isArboretum?: boolean;
  isPublicSector?: boolean;
  defaultEstimatedDevices: number;
}

export interface ProspectStateOverlay {
  ownerId: string;
  accountId: string;
  status: ProspectStatus;
  estimatedDevices: number;
  notes: string;
  checkedTargets: string[];
  multiThreadBonusAwarded: boolean;
  pitchCopiedCount: number;
  nextFollowUp: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  xp: number;
  gamesPlayed: number;
  bestQuizScore: number;
  bestRoutingScore: number;
  claimedMissions: string[];
}

export type ActivityActionType =
  | 'status_change'
  | 'note_saved'
  | 'pitch_copied'
  | 'multi_thread'
  | 'mission_claimed'
  | 'game_completed';

export interface ActivityLogItem {
  id: string;
  ownerId: string;
  actionType: ActivityActionType;
  accountId: string;
  label: string;
  pointsDelta: number;
  createdAtMs: number;
}

export const STATUS_META: Record<
  ProspectStatus,
  { label: string; shortLabel: string; xpReward: number; textColor: string; bgTint: string; dotColor: string }
> = {
  a_contacter: {
    label: 'À contacter',
    shortLabel: 'À contacter',
    xpReward: 0,
    textColor: 'text-slate-600',
    bgTint: 'bg-slate-100',
    dotColor: 'bg-slate-400',
  },
  contacte: {
    label: 'Contacté',
    shortLabel: 'Contacté',
    xpReward: 25,
    textColor: 'text-sky-700',
    bgTint: 'bg-sky-50',
    dotColor: 'bg-sky-600',
  },
  rdv_obtenu: {
    label: 'RDV obtenu',
    shortLabel: 'RDV obtenu',
    xpReward: 100,
    textColor: 'text-amber-700',
    bgTint: 'bg-amber-50',
    dotColor: 'bg-amber-600',
  },
  lot_pilote: {
    label: 'Lot pilote / Audit',
    shortLabel: 'Lot pilote',
    xpReward: 150,
    textColor: 'text-indigo-700',
    bgTint: 'bg-indigo-50',
    dotColor: 'bg-indigo-600',
  },
  reprise_planifiee: {
    label: 'Reprise planifiée',
    shortLabel: 'Planifiée',
    xpReward: 250,
    textColor: 'text-emerald-700',
    bgTint: 'bg-emerald-50',
    dotColor: 'bg-emerald-600',
  },
  gagne: {
    label: 'Clôturé / Gagné',
    shortLabel: 'Gagné',
    xpReward: 500,
    textColor: 'text-emerald-800',
    bgTint: 'bg-emerald-100',
    dotColor: 'bg-emerald-700',
  },
  non_retenu: {
    label: 'Non retenu',
    shortLabel: 'Non retenu',
    xpReward: 10,
    textColor: 'text-rose-700',
    bgTint: 'bg-rose-50',
    dotColor: 'bg-rose-600',
  },
};

export interface MissionDefinition {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  badgeLabel: string;
  targetCount: number;
  evaluate: (
    accounts: ProspectAccount[],
    states: Record<string, ProspectStateOverlay>,
    profile: UserProfile
  ) => number;
}
