const normalize = (s = '') =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');

const STATUS_STYLES = {
  brouillon: 'bg-amber-50 text-amber-700 ring-amber-200',
  publie: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'en-cours': 'bg-blue-50 text-blue-700 ring-blue-200',
  cloture: 'bg-slate-100 text-slate-600 ring-slate-200',
  attribue: 'bg-violet-50 text-violet-700 ring-violet-200',
  deposee: 'bg-amber-50 text-amber-700 ring-amber-200',
  recevable: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'non-recevable': 'bg-red-50 text-red-700 ring-red-200',
  retenue: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  rejetee: 'bg-red-50 text-red-700 ring-red-200',
  'en-preparation': 'bg-amber-50 text-amber-700 ring-amber-200',
  signe: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  notifie: 'bg-blue-50 text-blue-700 ring-blue-200',
};

export const statusBadgeClass = (statut) =>
  STATUS_STYLES[normalize(statut)] || 'bg-slate-100 text-slate-600 ring-slate-200';
