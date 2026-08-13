export const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed';

export const btnPrimary = `${btnBase} bg-brand-600 text-white shadow-sm hover:bg-brand-700`;
export const btnSecondary = `${btnBase} border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-800`;
export const btnSuccess = `${btnBase} bg-emerald-600 text-white shadow-sm hover:bg-emerald-700`;
export const btnDanger = `${btnBase} bg-red-600 text-white shadow-sm hover:bg-red-700`;
export const btnSm = 'px-2.5 py-1.5 text-xs';

export const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15 transition';

export const selectClass = inputClass;

export const labelClass = 'mb-1.5 block text-sm font-medium text-slate-600';

export const thClass =
  'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 bg-slate-50';

export const tdClass = 'px-4 py-3 text-sm text-slate-700 border-b border-slate-100';

export const tableWrapperClass =
  'overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200';

export const pageHeaderClass = 'mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between';

export const pageTitleClass = 'text-2xl font-bold text-slate-900 sm:text-3xl';
