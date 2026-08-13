import { useState, useEffect } from 'react';
import { dashboardApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFileContract,
  faPaperPlane,
  faAward,
  faBoxOpen,
  faCircleCheck,
  faTrophy,
  faBuilding,
  faFileSignature,
  faSackDollar,
  faChartLine,
  faHand,
} from '@fortawesome/free-solid-svg-icons';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const { user, hasRole } = useAuth();
  const isSoumissionnaire = hasRole('Soumissionnaire');

  useEffect(() => {
    dashboardApi.get().then((res) => setData(res.data));
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <FontAwesomeIcon icon={faChartLine} className="mr-2 animate-pulse" />
        Chargement...
      </div>
    );
  }

  const cards = [
    { title: "Appels d'Offres", value: data.totalAppelsOffre, icon: faFileContract, style: 'bg-blue-50 text-blue-600' },
    { title: 'Publiés', value: data.appelsPublies, icon: faPaperPlane, style: 'bg-emerald-50 text-emerald-600' },
    { title: 'Attribués', value: data.appelsAttribues, icon: faAward, style: 'bg-amber-50 text-amber-600' },
    { title: 'Total Offres', value: data.totalOffres, icon: faBoxOpen, style: 'bg-blue-50 text-blue-600' },
    { title: 'Offres Recevables', value: data.offresRecevables, icon: faCircleCheck, style: 'bg-emerald-50 text-emerald-600' },
    { title: 'Offres Retenues', value: data.offresRetenues, icon: faTrophy, style: 'bg-brand-50 text-brand-600' },
    { title: 'Soumissionnaires', value: data.totalSoumissionnaires, icon: faBuilding, style: 'bg-slate-100 text-slate-600' },
    { title: "Actes d'Engagement", value: data.totalActesEngagement, icon: faFileSignature, style: 'bg-brand-50 text-brand-600' },
  ];

  const visibleCards = isSoumissionnaire
    ? cards.filter((card) => card.title !== 'Soumissionnaires')
    : cards;

  return (
    <div>
      <div className="mb-6 flex flex-col items-start gap-4 rounded-2xl bg-gradient-to-r from-brand-700 to-brand-900 p-6 text-white shadow-md sm:flex-row sm:items-center">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl">
          <FontAwesomeIcon icon={faHand} />
        </span>
        <div>
          <p className="text-sm text-white/80">Bonjour,</p>
          <h1 className="text-2xl font-bold sm:text-3xl">{user?.username}</h1>
          <p className="mt-0.5 text-xs text-white/70">{user?.role}</p>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Tableau de Bord</h2>
        <p className="mt-1 text-sm text-slate-500">Vue d'ensemble du système de gestion des appels d'offres.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visibleCards.map((card) => (
          <div
            key={card.title}
            className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md"
          >
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg ${card.style}`}>
              <FontAwesomeIcon icon={card.icon} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-500">{card.title}</p>
              <p className="text-2xl font-bold text-slate-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-brand-800 to-brand-900 p-5 text-white shadow-md">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">
          <FontAwesomeIcon icon={faSackDollar} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white/80">Montant Total Engagé</p>
          <p className="truncate text-2xl font-bold">{data.montantTotalEngages.toLocaleString('fr-FR')} MAD</p>
        </div>
      </div>
    </div>
  );
}
