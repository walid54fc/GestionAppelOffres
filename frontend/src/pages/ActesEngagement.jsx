import { useState, useEffect } from 'react';
import { acteEngagementApi, offreApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { statusBadgeClass } from '../utils/statusBadges';
import {
  btnPrimary,
  btnSecondary,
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
  faFilePdf,
  faTrash,
  faXmark,
  faSave,
  faFileSignature,
  faSackDollar,
} from '@fortawesome/free-solid-svg-icons';

export default function ActesEngagement() {
  const [actes, setActes] = useState([]);
  const [offresRetenues, setOffresRetenues] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedOffre, setSelectedOffre] = useState(null);
  const [form, setForm] = useState({
    offreId: 0, dateSignature: '',
    montantHt: 0, tva: 0, montantTtc: 0,
    motifEcart: '', statut: 'Signé'
  });
  const { hasRole } = useAuth();

  const load = () => {
    acteEngagementApi.getAll().then((res) => setActes(res.data));
    offreApi.getAll().then((res) => {
      setOffresRetenues(res.data.filter((o) => o.statut === 'Retenue'));
    });
  };
  useEffect(() => { load(); }, []);

  const handleSelectOffre = async (offreId) => {
    if (!offreId) {
      setSelectedOffre(null);
      setForm({ offreId: 0, dateSignature: '', montantHt: 0, tva: 0, montantTtc: 0, motifEcart: '', statut: 'Signé' });
      return;
    }
    const res = await offreApi.getById(offreId);
    const offre = res.data;
    setSelectedOffre(offre);

    const montantHt = offre.prixes.reduce((s, p) => s + p.totalHt, 0);
    const montantTtc = offre.montantTotal;
    setForm({
      offreId: offre.id,
      dateSignature: new Date().toISOString().split('T')[0],
      montantHt,
      tva: montantTtc - montantHt,
      montantTtc,
      motifEcart: '',
      statut: 'Signé'
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await acteEngagementApi.create(form);
      load();
      setShowForm(false);
      setSelectedOffre(null);

      // Auto-download PDF
      const token = localStorage.getItem('token');
      const pdfResp = await fetch(`http://localhost:5112/api/acteengagement/${res.data.id}/pdf`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await pdfResp.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ActeEngagement_${res.data.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la création');
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Supprimer cet acte d'engagement?")) {
      await acteEngagementApi.delete(id);
      load();
    }
  };

  const handleDownloadPdf = async (id) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:5112/api/acteengagement/${id}/pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      alert('Erreur lors de la génération du PDF');
      return;
    }
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ActeEngagement_${id}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const canManage = hasRole('Administrateur') || hasRole('Gestionnaire');

  return (
    <div>
      <div className={pageHeaderClass}>
        <div>
          <h1 className={pageTitleClass}>Actes d'Engagement</h1>
          <p className="mt-1 text-sm text-slate-500">Générez et suivez les actes d'engagement des offres retenues.</p>
        </div>
        {canManage && (
          <button className={btnPrimary} onClick={() => setShowForm(!showForm)}>
            <FontAwesomeIcon icon={faPlus} />
            Nouvel Acte
          </button>
        )}
      </div>

      {showForm && (
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
            <FontAwesomeIcon icon={faFileSignature} className="text-brand-700" />
            Nouvel Acte d'Engagement
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>Offre Retenue</label>
              <select value={form.offreId} onChange={(e) => handleSelectOffre(Number(e.target.value))} required className={selectClass}>
                <option value={0}>Sélectionner une offre retenue...</option>
                {offresRetenues.map((o) => (
                  <option key={o.id} value={o.id}>
                    #{o.id} — {o.appelOffreTitre} — {o.soumissionnaireNom} ({o.montantTotal.toLocaleString('fr-FR')} MAD)
                  </option>
                ))}
              </select>
            </div>

            {selectedOffre && (
              <>
                <div className="md:col-span-2">
                  <h4 className="mb-3 font-semibold text-slate-800">Détail des Prix</h4>
                  <div className={tableWrapperClass}>
                    <table className="min-w-full border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className={thClass}>Article</th>
                          <th className={`${thClass} text-right`}>Total HT</th>
                          <th className={`${thClass} text-right`}>TVA</th>
                          <th className={`${thClass} text-right`}>TTC</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOffre.prixes.map((p) => (
                          <tr key={p.id} className="transition-colors hover:bg-slate-50">
                            <td className={tdClass}>{p.articleDesignation}</td>
                            <td className={`${tdClass} text-right`}>{p.totalHt.toLocaleString('fr-FR')}</td>
                            <td className={`${tdClass} text-right`}>{(p.montantTtc - p.totalHt).toLocaleString('fr-FR')}</td>
                            <td className={`${tdClass} text-right`}><strong>{p.montantTtc.toLocaleString('fr-FR')}</strong></td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-slate-50">
                          <td className="px-4 py-3 text-sm font-bold text-slate-700">
                            <FontAwesomeIcon icon={faSackDollar} className="mr-1.5 text-emerald-600" />
                            Total
                          </td>
                          <td className="px-4 py-3 text-right text-sm">{form.montantHt.toLocaleString('fr-FR')}</td>
                          <td className="px-4 py-3 text-right text-sm">{form.tva.toLocaleString('fr-FR')}</td>
                          <td className="px-4 py-3 text-right text-sm font-bold">{form.montantTtc.toLocaleString('fr-FR')}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Montant HT (MAD)</label>
                  <input type="number" step="0.01" value={form.montantHt}
                    onChange={(e) => {
                      const ht = parseFloat(e.target.value) || 0;
                      setForm({ ...form, montantHt: ht, montantTtc: ht + form.tva });
                    }} required className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>TVA (MAD)</label>
                  <input type="number" step="0.01" value={form.tva}
                    onChange={(e) => {
                      const tva = parseFloat(e.target.value) || 0;
                      setForm({ ...form, tva, montantTtc: form.montantHt + tva });
                    }} required className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Montant TTC (MAD)</label>
                  <input type="number" step="0.01" value={form.montantTtc}
                    onChange={(e) => setForm({ ...form, montantTtc: parseFloat(e.target.value) || 0 })} required className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Date Signature</label>
                  <input type="date" value={form.dateSignature}
                    onChange={(e) => setForm({ ...form, dateSignature: e.target.value })} required className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Statut</label>
                  <input value="Signé" readOnly className={inputClass} />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>Motif de l'Écart</label>
                  <textarea value={form.motifEcart}
                    onChange={(e) => setForm({ ...form, motifEcart: e.target.value })}
                    className={`${inputClass} min-h-20 resize-y`} />
                </div>
              </>
            )}

            <div className="flex gap-3 md:col-span-2">
              <button type="submit" className={btnPrimary} disabled={!selectedOffre}>
                <FontAwesomeIcon icon={faSave} />
                Créer
              </button>
              <button type="button" className={btnSecondary} onClick={() => { setShowForm(false); setSelectedOffre(null); }}>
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
              <th className={thClass}>Date Signature</th>
              <th className={thClass}>Montant HT</th>
              <th className={thClass}>TVA</th>
              <th className={thClass}>Montant TTC</th>
              <th className={thClass}>Estimation</th>
              <th className={thClass}>Écart</th>
              <th className={thClass}>Statut</th>
              <th className={thClass}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {actes.map((a) => (
              <tr key={a.id} className="transition-colors hover:bg-slate-50">
                <td className={tdClass}>{a.id}</td>
                <td className={tdClass}>{a.appelOffreTitre}</td>
                <td className={tdClass}>{a.offreSoumissionnaireNom}</td>
                <td className={tdClass}>{a.dateSignature}</td>
                <td className={tdClass}>{a.montantHt.toLocaleString('fr-FR')} MAD</td>
                <td className={tdClass}>{a.tva.toLocaleString('fr-FR')} MAD</td>
                <td className={tdClass}>{a.montantTtc.toLocaleString('fr-FR')} MAD</td>
                <td className={tdClass}>{a.estimationInitiale.toLocaleString('fr-FR')} MAD</td>
                <td className={`${tdClass} ${a.ecart && a.ecart > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {a.ecart?.toLocaleString('fr-FR') || 0} MAD
                </td>
                <td className={tdClass}>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusBadgeClass(a.statut)}`}>
                    {a.statut}
                  </span>
                </td>
                <td className={tdClass}>
                  <div className="flex flex-wrap gap-1.5">
                    <button className={`${btnPrimary} ${btnSm}`} onClick={() => handleDownloadPdf(a.id)}>
                      <FontAwesomeIcon icon={faFilePdf} />
                      PDF
                    </button>
                    {hasRole('Administrateur') && (
                      <button className={`${btnDanger} ${btnSm}`} onClick={() => handleDelete(a.id)}>
                        <FontAwesomeIcon icon={faTrash} />
                        Supprimer
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {actes.length === 0 && (
              <tr>
                <td colSpan={11} className={`${tdClass} py-10 text-center italic text-slate-400`}>
                  Aucun acte d'engagement.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
