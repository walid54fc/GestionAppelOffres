import { useState, useEffect } from 'react';
import { offreApi, appelOffreApi, articleApi, prixApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { statusBadgeClass } from '../utils/statusBadges';
import {
  btnPrimary,
  btnSecondary,
  btnSuccess,
  btnDanger,
  btnSm,
  inputClass,
  selectClass,
  labelClass,
  thClass,
  tdClass,
  tableWrapperClass,
  pageHeaderClass,
  pageTitleClass,
} from '../utils/classes';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faEye,
  faClipboardCheck,
  faTrash,
  faXmark,
  faSave,
  faTriangleExclamation,
  faScaleBalanced,
  faTrophy,
  faCalculator,
  faListOl,
  faInfoCircle,
} from '@fortawesome/free-solid-svg-icons';

export default function Offres() {
  const [offres, setOffres] = useState([]);
  const [appels, setAppels] = useState([]);
  const [articles, setArticles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [detail, setDetail] = useState(null);
  const [filterAO, setFilterAO] = useState('');
  const [evalForm, setEvalForm] = useState({ etatAdmin: '', noteAdmin: '', verifs: '', statut: '' });
  const [editEvalId, setEditEvalId] = useState(null);
  const { hasRole } = useAuth();

  const [form, setForm] = useState({
    appelOffreId: 0, pieces: '',
    prixes: []
  });

  const [prixWarning, setPrixWarning] = useState(null);
  const [estimation, setEstimation] = useState(0);
  const [typeMarche, setTypeMarche] = useState('');
  const [refData, setRefData] = useState(null);
  const [showReference, setShowReference] = useState(false);

  const load = () => {
    offreApi.getAll(filterAO || undefined).then((res) => setOffres(res.data));
  };
  useEffect(() => { load(); }, [filterAO]);
  useEffect(() => {
    appelOffreApi.getAll().then((res) => setAppels(res.data));
  }, []);

  const loadArticles = async (aoId) => {
    const res = await articleApi.getAll(aoId);
    setArticles(res.data);
    const ao = appels.find((a) => a.id === aoId);
    setEstimation(ao?.estimationTtc || 0);
    setTypeMarche(ao?.typeMarche || '');
    setForm({
      ...form,
      appelOffreId: aoId,
      prixes: res.data.map((a) => ({ articleId: a.id, prixUnitaire: 0, tva: 20 }))
    });
  };

  const computeLine = (prixUnitaire, quantite, tva) => {
    const totalHt = prixUnitaire * quantite;
    const tvaAmount = totalHt * tva / 100;
    const montantTtc = totalHt + tvaAmount;
    return { totalHt, tvaAmount, montantTtc };
  };

  const isTravaux = (typeMarche || '').toLowerCase().includes('travaux');
  const seuilMinCoef = isTravaux ? 0.80 : 0.75;
  const seuilMaxCoef = 1.20;

  const totalGeneral = articles.reduce((sum, art, idx) => {
    const p = form.prixes[idx];
    if (!p) return sum;
    return sum + computeLine(p.prixUnitaire, art.quantite, p.tva).montantTtc;
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await offreApi.create(form);
      setShowForm(false);
      setForm({ appelOffreId: 0, pieces: '', prixes: [] });
      setArticles([]);
      load();
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === 'OFFRE_ANORMALEMENT_BASSE' || data?.code === 'OFFRE_EXCESSIVE') {
        setPrixWarning({ code: data.code, message: data.message });
      } else {
        alert(data?.message || 'Erreur lors de la création');
      }
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Supprimer cette offre?')) {
      try {
        await offreApi.delete(id);
        load();
      } catch (err) {
        alert(err.response?.data?.message || 'Erreur lors de la suppression');
      }
    }
  };

  const handleEval = async (e) => {
    e.preventDefault();
    if (editEvalId) {
      try {
        await offreApi.update(editEvalId, evalForm);
        setEditEvalId(null);
        setEvalForm({ etatAdmin: '', noteAdmin: '', verifs: '', statut: '' });
        load();
      } catch (err) {
        alert(err.response?.data?.message || "Erreur lors de l'évaluation");
      }
    }
  };

  const openDetail = async (id) => {
    const res = await offreApi.getById(id);
    setDetail(res.data);
  };

  const updatePrix = (idx, field, value) => {
    const p = [...form.prixes];
    p[idx] = { ...p[idx], [field]: value };
    setForm({ ...form, prixes: p });
  };

  const handleOpenReference = async () => {
    if (!filterAO) return;
    const res = await prixApi.reference(filterAO);
    setRefData(res.data);
    setShowReference(true);
  };

  const handleCalculerReference = async () => {
    if (!filterAO) return;
    const res = await prixApi.calculerReference(filterAO);
    setRefData(res.data);
  };

  const handleValiderGagnant = async () => {
    if (!filterAO) return;
    const res = await prixApi.validerGagnant(filterAO);
    setRefData(res.data);
    load();
  };

  const refAppel = refData ? appels.find((a) => a.id === refData.appelOffreId) : null;

  return (
    <div>
      <div className={pageHeaderClass}>
        <div>
          <h1 className={pageTitleClass}>Offres</h1>
          <p className="mt-1 text-sm text-slate-500">Déposez et évaluez les offres des soumissionnaires.</p>
        </div>
        {hasRole('Soumissionnaire') && (
          <button className={btnPrimary} onClick={() => { setShowForm(!showForm); setEditEvalId(null); }}>
            <FontAwesomeIcon icon={faPlus} />
            Nouvelle Offre
          </button>
        )}
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-slate-600">Appel d'offres :</label>
        <select value={filterAO} onChange={(e) => setFilterAO(e.target.value ? Number(e.target.value) : '')} className={`${selectClass} w-auto`}>
          <option value="">Tous les appels d'offres</option>
          {appels.map((a) => (
            <option key={a.id} value={a.id}>{a.numero} - {a.titre}</option>
          ))}
        </select>
        {hasRole('Gestionnaire') && filterAO !== '' && (
          <button className={`${btnSuccess} ${btnSm}`} onClick={handleOpenReference}>
            <FontAwesomeIcon icon={faScaleBalanced} />
            Prix de Référence
          </button>
        )}
      </div>

      {showForm && (
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Nouvelle Offre</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Appel d'Offres</label>
              <select value={form.appelOffreId} onChange={(e) => loadArticles(Number(e.target.value))} required className={selectClass}>
                <option value={0}>Sélectionner un appel d'offres...</option>
                {appels.filter(a => a.statut === 'Publié' || a.statut === 'En cours').map((a) => (
                  <option key={a.id} value={a.id}>{a.numero} - {a.titre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Pièces Justificatives</label>
              <input value={form.pieces} onChange={(e) => setForm({ ...form, pieces: e.target.value })} placeholder="Documents joints..." className={inputClass} />
            </div>
            {articles.length > 0 && (
              <div className="md:col-span-2">
                <h4 className="mb-3 font-semibold text-slate-800">Chiffrage des Prix</h4>
                <div className={tableWrapperClass}>
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className={thClass}>Article</th>
                        <th className={thClass}>Quantité</th>
                        <th className={thClass}>Prix Unitaire (MAD)</th>
                        <th className={thClass}>TVA (%)</th>
                        <th className={`${thClass} text-right`}>Total HT</th>
                        <th className={`${thClass} text-right`}>TVA (MAD)</th>
                        <th className={`${thClass} text-right`}>Montant TTC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {articles.map((art, idx) => {
                        const p = form.prixes[idx];
                        const calc = p ? computeLine(p.prixUnitaire, art.quantite, p.tva) : { totalHt: 0, tvaAmount: 0, montantTtc: 0 };
                        return (
                          <tr key={art.id} className="transition-colors hover:bg-slate-50">
                            <td className={tdClass}><strong>{art.designation}</strong></td>
                            <td className={tdClass}>{art.quantite} {art.unite}</td>
                            <td className={tdClass}>
                              <input type="number" step="0.01" min="0"
                                value={form.prixes[idx]?.prixUnitaire || ''}
                                onChange={(e) => updatePrix(idx, 'prixUnitaire', parseFloat(e.target.value) || 0)}
                                required className={inputClass} />
                            </td>
                            <td className={tdClass}>
                              <input type="number" step="0.01" min="0"
                                value={form.prixes[idx]?.tva || 20}
                                onChange={(e) => updatePrix(idx, 'tva', parseFloat(e.target.value) || 0)}
                                required className={inputClass} />
                            </td>
                            <td className={`${tdClass} text-right`}>{calc.totalHt.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</td>
                            <td className={`${tdClass} text-right`}>{calc.tvaAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</td>
                            <td className={`${tdClass} text-right`}><strong>{calc.montantTtc.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</strong></td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50">
                        <td colSpan={6} className="px-4 py-3 text-right text-sm font-bold text-slate-700">
                          {estimation > 0 && (
                            <span className="mr-2 font-normal text-slate-500">
                              Estimation : {estimation.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD — Seuil min : {(estimation * seuilMinCoef).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD — Seuil max : {(estimation * seuilMaxCoef).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD
                            </span>
                          )}
                          Montant Total TTC :
                        </td>
                        <td className="px-4 py-3 text-right text-base font-bold text-brand-700">
                          {totalGeneral.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
            {form.appelOffreId > 0 && articles.length === 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 md:col-span-2">
                <FontAwesomeIcon icon={faTriangleExclamation} />
                Aucun article défini pour cet appel d'offres. Contactez le gestionnaire.
              </div>
            )}
            <div className="flex gap-3 md:col-span-2">
              <button type="submit" className={btnPrimary} disabled={articles.length === 0 || totalGeneral === 0}>
                <FontAwesomeIcon icon={faSave} />
                Créer l'Offre
              </button>
              <button type="button" className={btnSecondary} onClick={() => { setShowForm(false); setArticles([]); }}>
                <FontAwesomeIcon icon={faXmark} />
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {editEvalId && (
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
            <FontAwesomeIcon icon={faClipboardCheck} className="text-emerald-600" />
            Évaluation Administrative
          </h3>
          <form onSubmit={handleEval} className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>État Administratif</label>
              <select value={evalForm.etatAdmin} onChange={(e) => setEvalForm({ ...evalForm, etatAdmin: e.target.value })} className={selectClass}>
                <option value="">Sélectionner...</option>
                <option value="Recevable">Recevable</option>
                <option value="Non Recevable">Non Recevable</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Statut de l'Offre</label>
              <select value={evalForm.statut} onChange={(e) => setEvalForm({ ...evalForm, statut: e.target.value })} className={selectClass}>
                <option value="">Sélectionner...</option>
                <option value="Déposée">Déposée</option>
                <option value="Recevable">Recevable</option>
                <option value="Non recevable">Non recevable</option>
                <option value="Retenue">Retenue</option>
                <option value="Rejetée">Rejetée</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Vérifications</label>
              <textarea value={evalForm.verifs} onChange={(e) => setEvalForm({ ...evalForm, verifs: e.target.value })} className={`${inputClass} min-h-20 resize-y`} />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Notes d'Évaluation</label>
              <textarea value={evalForm.noteAdmin} onChange={(e) => setEvalForm({ ...evalForm, noteAdmin: e.target.value })} className={`${inputClass} min-h-20 resize-y`} />
            </div>
            <div className="flex gap-3 md:col-span-2">
              <button type="submit" className={btnPrimary}>
                <FontAwesomeIcon icon={faSave} />
                Enregistrer
              </button>
              <button type="button" className={btnSecondary} onClick={() => setEditEvalId(null)}>
                <FontAwesomeIcon icon={faXmark} />
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      <div className={tableWrapperClass}>
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="border-b border-slate-200">
              <th className={thClass}>ID</th>
              <th className={thClass}>Appel d'Offres</th>
              <th className={thClass}>Soumissionnaire</th>
              <th className={thClass}>Date Dépôt</th>
              <th className={thClass}>Montant TTC</th>
              <th className={thClass}>État Admin</th>
              <th className={thClass}>Statut</th>
              <th className={thClass}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {offres.map((o) => (
              <tr key={o.id} className="transition-colors hover:bg-slate-50">
                <td className={tdClass}>{o.id}</td>
                <td className={tdClass}>{o.appelOffreTitre}</td>
                <td className={tdClass}>{o.soumissionnaireNom}</td>
                <td className={tdClass}>{new Date(o.dateSoumission).toLocaleDateString('fr-FR')}</td>
                <td className={tdClass}>{o.montantTotal.toLocaleString('fr-FR')} MAD</td>
                <td className={tdClass}>{o.etatAdmin || '-'}</td>
                <td className={tdClass}>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusBadgeClass(o.statut)}`}>
                    {o.statut}
                  </span>
                </td>
                <td className={tdClass}>
                  <div className="flex flex-wrap gap-1.5">
                    <button className={`${btnSecondary} ${btnSm}`} onClick={() => openDetail(o.id)}>
                      <FontAwesomeIcon icon={faEye} />
                      Détails
                    </button>
                    {hasRole('Gestionnaire') && o.statut !== 'Rejetée' && !(o.acteEngagement?.statut === 'Signé') && (
                      <button className={`${btnSuccess} ${btnSm}`} onClick={() => { setEditEvalId(o.id); setEvalForm({ etatAdmin: o.etatAdmin || '', noteAdmin: o.noteAdmin || '', verifs: o.verifs || '', statut: o.statut }); }}>
                        <FontAwesomeIcon icon={faClipboardCheck} />
                        Évaluer
                      </button>
                    )}
                    {hasRole('Soumissionnaire') && (
                      <button className={`${btnDanger} ${btnSm}`} onClick={() => handleDelete(o.id)}>
                        <FontAwesomeIcon icon={faTrash} />
                        Supprimer
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {offres.length === 0 && (
              <tr>
                <td colSpan={8} className={`${tdClass} py-10 text-center italic text-slate-400`}>
                  Aucune offre trouvée.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showReference && refData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm" onClick={() => setShowReference(false)}>
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <FontAwesomeIcon icon={faScaleBalanced} className="text-emerald-600" />
                Prix de Référence & Choix du Gagnant
              </h3>
              <div className="flex items-center gap-3">
                {refData.valide && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    <FontAwesomeIcon icon={faTrophy} />
                    Validation effectuée
                  </span>
                )}
                <button className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600" onClick={() => setShowReference(false)} aria-label="Fermer">
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Type de Marché</p>
                  <p className="mt-1 font-semibold text-slate-900">{refData.typeMarche || '-'}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Estimation E</p>
                  <p className="mt-1 font-semibold text-slate-900">{refData.estimation.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Seuil minimum</p>
                  <p className="mt-1 font-semibold text-slate-900">{refData.seuilMin.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Seuil maximum</p>
                  <p className="mt-1 font-semibold text-slate-900">{refData.seuilMax.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD</p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
                  <p className="text-xs font-medium uppercase tracking-wide text-emerald-600">Prix de Référence</p>
                  <p className="mt-1 text-lg font-bold text-emerald-700">
                    {refData.prixReference ? `${refData.prixReference.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD` : '—'}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-brand-100 bg-gradient-to-br from-brand-50/80 to-white p-5">
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
                    <FontAwesomeIcon icon={faCalculator} className="text-sm" />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Méthode de calcul du Prix de Référence</h4>
                    <p className="text-xs text-slate-500">Règle du prix de référence — Art. 44 (Décret 2-22-431)</p>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-center">
                  <span className="text-base font-bold tracking-wide text-brand-700">PR = ( E + M ) / 2</span>
                </div>

                {refData.offres.length > 0 && (
                  <div className="mt-4 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between rounded-lg bg-white px-4 py-2.5 ring-1 ring-slate-200">
                      <span className="flex items-center gap-2 text-slate-600">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[11px] font-bold text-slate-700">1</span>
                        Estimation administrative <strong className="text-slate-800">(E)</strong>
                      </span>
                      <span className="font-semibold text-slate-900">{refData.estimation.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-white px-4 py-2.5 ring-1 ring-slate-200">
                      <span className="flex items-center gap-2 text-slate-600">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[11px] font-bold text-slate-700">2</span>
                        Moyenne des offres enregistrées <strong className="text-slate-800">(M)</strong>
                        <span className="text-xs text-slate-400">({refData.offres.length} offre{refData.offres.length > 1 ? 's' : ''})</span>
                      </span>
                      <span className="font-semibold text-slate-900">{refData.moyenneOffres.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-emerald-600 px-4 py-2.5 text-white">
                      <span className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/25 text-[11px] font-bold">3</span>
                        Prix de Référence — ({refData.estimation.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} + {refData.moyenneOffres.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}) / 2
                      </span>
                      <span className="text-base font-bold">{refData.prixReference ? `${refData.prixReference.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD` : '—'}</span>
                    </div>
                  </div>
                )}

                <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs text-slate-600 sm:grid-cols-2">
                  <p className="flex items-start gap-1.5">
                    <FontAwesomeIcon icon={faInfoCircle} className="mt-0.5 text-brand-600" />
                    <span><strong className="text-slate-800">Seuils de conformité :</strong> offres retenues comprises entre <strong className="text-slate-800">{refData.seuilMin.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</strong> et <strong className="text-slate-800">{refData.seuilMax.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</strong> MAD (selon le type de marché).</span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <FontAwesomeIcon icon={faListOl} className="mt-0.5 text-brand-600" />
                    <span><strong className="text-slate-800">Classement :</strong> le gagnant est l'offre la plus proche du Prix de Référence ; en cas d'égalité, le montant le plus bas l'emporte.</span>
                  </p>
                </div>
              </div>

              {refData.offres.length === 0 ? (
                <p className="py-10 text-center italic text-slate-400">Aucune offre enregistrée pour cet appel d'offres.</p>
              ) : (
                <div className={tableWrapperClass}>
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className={thClass}>Rang</th>
                        <th className={thClass}>Soumissionnaire</th>
                        <th className={`${thClass} text-right`}>Montant de l'Offre</th>
                        <th className={`${thClass} text-right`}>Écart vs Prix de Référence</th>
                        <th className={`${thClass} text-center`}>Gagnant</th>
                      </tr>
                    </thead>
                    <tbody>
                      {refData.offres.map((o) => (
                        <tr key={o.offreId} className={`transition-colors hover:bg-slate-50 ${o.estGagnant ? 'bg-emerald-50' : ''}`}>
                          <td className={tdClass}>
                            <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${o.estGagnant ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                              {o.rang}
                            </span>
                          </td>
                          <td className={tdClass}>
                            <strong>{o.soumissionnaireNom}</strong>
                          </td>
                          <td className={`${tdClass} text-right font-medium`}>{o.montant.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD</td>
                          <td className={`${tdClass} text-right ${o.ecartPrixReference != null && o.ecartPrixReference < 0 ? 'text-emerald-600' : o.ecartPrixReference != null && o.ecartPrixReference > 0 ? 'text-amber-600' : ''}`}>
                            {o.ecartPrixReference != null ? `${o.ecartPrixReference > 0 ? '+' : ''}${o.ecartPrixReference.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD` : '—'}
                          </td>
                          <td className={`${tdClass} text-center`}>
                            {o.estGagnant && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                                <FontAwesomeIcon icon={faTrophy} />
                                GAGNANT
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 px-6 py-4">
              <button className={`${btnSecondary} ${btnSm}`} onClick={() => setShowReference(false)}>
                <FontAwesomeIcon icon={faXmark} />
                Fermer
              </button>
              {!refData.valide && (
                <>
                  <button className={btnPrimary} onClick={handleCalculerReference} disabled={refData.offres.length === 0}>
                    <FontAwesomeIcon icon={faScaleBalanced} />
                    Calculer le Prix de Référence
                  </button>
                  <button className={btnSuccess} onClick={handleValiderGagnant} disabled={!refData.gagnant}>
                    <FontAwesomeIcon icon={faTrophy} />
                    Valider le gagnant
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {prixWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className={`flex w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${prixWarning.code === 'OFFRE_ANORMALEMENT_BASSE' ? '' : ''}`}>
            <div className={`flex items-center justify-between border-b px-6 py-4 ${prixWarning.code === 'OFFRE_ANORMALEMENT_BASSE' ? 'border-red-200 bg-red-50' : 'border-amber-200 bg-amber-50'}`}>
              <h3 className={`flex items-center gap-2 text-lg font-semibold ${prixWarning.code === 'OFFRE_ANORMALEMENT_BASSE' ? 'text-red-800' : 'text-amber-800'}`}>
                <FontAwesomeIcon icon={faTriangleExclamation} className={prixWarning.code === 'OFFRE_ANORMALEMENT_BASSE' ? 'text-red-600' : 'text-amber-500'} />
                {prixWarning.code === 'OFFRE_ANORMALEMENT_BASSE' ? 'Offre anormalement basse' : 'Offre excessive'}
              </h3>
              <button className={`rounded-lg p-2 transition hover:bg-red-100 ${prixWarning.code === 'OFFRE_ANORMALEMENT_BASSE' ? 'text-red-400 hover:text-red-600' : 'text-amber-400 hover:bg-amber-100 hover:text-amber-600'}`} onClick={() => setPrixWarning(null)} aria-label="Fermer">
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
            <div className="p-6 text-sm text-slate-700">
              <p className="font-medium text-slate-900">{prixWarning.message}</p>
              <p className="mt-3 text-slate-500">
                {prixWarning.code === 'OFFRE_ANORMALEMENT_BASSE'
                  ? 'Le montant proposé est inférieur au seuil autorisé pour cet appel d\'offres. Veuillez modifier le montant de votre offre et soumettre une nouvelle proposition.'
                  : 'Le montant proposé dépasse le seuil autorisé pour cet appel d\'offres. Veuillez modifier le montant de votre offre et soumettre une nouvelle proposition.'}
              </p>
            </div>
            <div className="flex justify-end border-t border-slate-200 px-6 py-4">
              <button className={btnPrimary} onClick={() => setPrixWarning(null)}>Compris</button>
            </div>
          </div>
        </div>
      )}

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm" onClick={() => setDetail(null)}>
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <FontAwesomeIcon icon={faEye} className="text-brand-700" />
                Détails de l'Offre #{detail.id}
              </h3>
              <button className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600" onClick={() => setDetail(null)} aria-label="Fermer">
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-6 text-sm text-slate-700">
              <p><strong>Appel d'Offres :</strong> {detail.appelOffreTitre}</p>
              <p><strong>Soumissionnaire :</strong> {detail.soumissionnaireNom}</p>
              <p><strong>Date de Dépôt :</strong> {new Date(detail.dateSoumission).toLocaleString('fr-FR')}</p>
              <p><strong>État Administratif :</strong> {detail.etatAdmin || '-'}</p>
              <p><strong>Statut :</strong> {detail.statut}</p>
              <p><strong>Pièces :</strong> {detail.pieces || '-'}</p>
              <p><strong>Vérifications :</strong> {detail.verifs || '-'}</p>
              <p><strong>Notes :</strong> {detail.noteAdmin || '-'}</p>
              {detail.prixes.length > 0 && (
                <>
                  <h4 className="pt-3 font-semibold text-slate-900">Lignes de Prix</h4>
                  <div className={tableWrapperClass}>
                    <table className="min-w-full border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className={thClass}>Article</th>
                          <th className={thClass}>Prix U.</th>
                          <th className={thClass}>Total HT</th>
                          <th className={thClass}>TVA</th>
                          <th className={thClass}>Montant TTC</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.prixes.map((p) => (
                          <tr key={p.id} className="transition-colors hover:bg-slate-50">
                            <td className={tdClass}>{p.articleDesignation}</td>
                            <td className={tdClass}>{p.prixUnitaire.toLocaleString('fr-FR')}</td>
                            <td className={tdClass}>{p.totalHt.toLocaleString('fr-FR')}</td>
                            <td className={tdClass}>{p.tva}%</td>
                            <td className={tdClass}><strong>{p.montantTtc.toLocaleString('fr-FR')}</strong></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p><strong>Montant Total TTC :</strong> {detail.montantTotal.toLocaleString('fr-FR')} MAD</p>
                </>
              )}
              {detail.acteEngagement && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <h4 className="mb-2 font-semibold text-emerald-900">Acte d'Engagement</h4>
                  <p><strong>Statut :</strong> {detail.acteEngagement.statut}</p>
                  <p><strong>Date Signature :</strong> {detail.acteEngagement.dateSignature}</p>
                  <p><strong>Montant TTC :</strong> {detail.acteEngagement.montantTtc.toLocaleString('fr-FR')} MAD</p>
                  <p><strong>Écart :</strong> {detail.acteEngagement.ecart?.toLocaleString('fr-FR') || 0} MAD</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
