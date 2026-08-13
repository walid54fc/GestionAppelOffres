import { useState, useEffect } from 'react';
import { appelOffreApi, articleApi } from '../services/api';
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
  faList,
  faPen,
  faPaperPlane,
  faTrash,
  faXmark,
  faSave,
  faClipboardList,
} from '@fortawesome/free-solid-svg-icons';

const emptyForm = {
  numero: '', reference: '', titre: '', objet: '', description: '',
  typeMarche: '', datePublication: '', dateLimite: '', estimationTtc: 0, statut: 'Brouillon'
};

const emptyArticle = { designation: '', quantite: 0, unite: 'unités' };

export default function AppelOffres() {
  const [appels, setAppels] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const { hasRole } = useAuth();

  const [articlesAoId, setArticlesAoId] = useState(null);
  const [articlesAoTitre, setArticlesAoTitre] = useState('');
  const [articles, setArticles] = useState([]);
  const [articleForm, setArticleForm] = useState(emptyArticle);
  const [editArticleId, setEditArticleId] = useState(null);

  const load = () => appelOffreApi.getAll(filter || undefined).then((res) => setAppels(res.data));
  useEffect(() => { load(); }, [filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      datePublication: form.datePublication,
      dateLimite: form.dateLimite,
    };
    if (editId) {
      await appelOffreApi.update(editId, payload);
    } else {
      await appelOffreApi.create(payload);
    }
    setShowForm(false);
    setEditId(null);
    setForm(emptyForm);
    load();
  };

  const handleEdit = (a) => {
    setForm({
      numero: a.numero, reference: a.reference, titre: a.titre,
      objet: a.objet || '', description: a.description || '',
      typeMarche: a.typeMarche || '', datePublication: a.datePublication,
      dateLimite: a.dateLimite, estimationTtc: a.estimationTtc, statut: a.statut
    });
    setEditId(a.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Supprimer cet appel d\'offres?')) {
      await appelOffreApi.delete(id);
      load();
    }
  };

  const handlePublish = async (a) => {
    await appelOffreApi.update(a.id, { statut: 'Publié' });
    load();
  };

  const openArticles = async (a) => {
    setArticlesAoId(a.id);
    setArticlesAoTitre(`${a.numero} — ${a.titre}`);
    setEditArticleId(null);
    setArticleForm(emptyArticle);
    const res = await articleApi.getAll(a.id);
    setArticles(res.data);
  };

  const closeArticles = () => {
    setArticlesAoId(null);
    setArticles([]);
  };

  const handleArticleSubmit = async (e) => {
    e.preventDefault();
    if (!articlesAoId) return;
    if (editArticleId) {
      await articleApi.update(editArticleId, { designation: articleForm.designation, quantite: articleForm.quantite, unite: articleForm.unite });
    } else {
      await articleApi.create({ ...articleForm, appelOffreId: articlesAoId });
    }
    setArticleForm(emptyArticle);
    setEditArticleId(null);
    const res = await articleApi.getAll(articlesAoId);
    setArticles(res.data);
    load();
  };

  const handleEditArticle = (art) => {
    setArticleForm({ designation: art.designation, quantite: art.quantite, unite: art.unite });
    setEditArticleId(art.id);
  };

  const handleDeleteArticle = async (id) => {
    if (confirm('Supprimer cet article?')) {
      try {
        await articleApi.delete(id);
        if (articlesAoId) {
          const res = await articleApi.getAll(articlesAoId);
          setArticles(res.data);
          load();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Erreur lors de la suppression');
      }
    }
  };

  const canManage = hasRole('Administrateur') || hasRole('Gestionnaire');

  return (
    <div>
      <div className={pageHeaderClass}>
        <div>
          <h1 className={pageTitleClass}>Appels d'Offres</h1>
          <p className="mt-1 text-sm text-slate-500">Gérez les appels d'offres et leurs articles.</p>
        </div>
        {canManage && (
          <button className={btnPrimary} onClick={() => { setShowForm(!showForm); setEditId(null); }}>
            <FontAwesomeIcon icon={faPlus} />
            Nouvel Appel d'Offre
          </button>
        )}
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-slate-600">Statut :</label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className={`${selectClass} w-auto`}>
          <option value="">Tous les statuts</option>
          <option value="Brouillon">Brouillon</option>
          <option value="Publié">Publié</option>
          <option value="En cours">En cours</option>
          <option value="Clôturé">Clôturé</option>
          <option value="Attribué">Attribué</option>
        </select>
      </div>

      {showForm && (
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">
            {editId ? "Modifier l'Appel d'Offre" : "Nouvel Appel d'Offre"}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Numéro</label>
              <input value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Référence</label>
              <input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Titre</label>
              <input value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Type de Marché</label>
              <select value={form.typeMarche} onChange={(e) => setForm({ ...form, typeMarche: e.target.value })} required className={inputClass}>
                <option value="" disabled>Sélectionner un type de marché</option>
                <option value="Travaux">Travaux</option>
                <option value="Fournitures">Fournitures</option>
                <option value="Services autres que les études">Services autres que les études</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Objet</label>
              <input value={form.objet} onChange={(e) => setForm({ ...form, objet: e.target.value })} className={inputClass} />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${inputClass} min-h-20 resize-y`} />
            </div>
            <div>
              <label className={labelClass}>Date de Publication</label>
              <input type="date" value={form.datePublication} onChange={(e) => setForm({ ...form, datePublication: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Date Limite</label>
              <input type="date" value={form.dateLimite} onChange={(e) => setForm({ ...form, dateLimite: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Estimation TTC (MAD)</label>
              <input type="number" step="0.01" value={form.estimationTtc} onChange={(e) => setForm({ ...form, estimationTtc: parseFloat(e.target.value) })} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Statut</label>
              <select value={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.value })} className={selectClass}>
                <option value="Brouillon">Brouillon</option>
                <option value="Publié">Publié</option>
                <option value="En cours">En cours</option>
                <option value="Clôturé">Clôturé</option>
              </select>
            </div>
            <div className="flex gap-3 md:col-span-2">
              <button type="submit" className={btnPrimary}>
                <FontAwesomeIcon icon={faSave} />
                {editId ? 'Modifier' : 'Créer'}
              </button>
              <button type="button" className={btnSecondary} onClick={() => { setShowForm(false); setEditId(null); }}>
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
              <th className={thClass}>Numéro</th>
              <th className={thClass}>Référence</th>
              <th className={thClass}>Titre</th>
              <th className={thClass}>Type</th>
              <th className={thClass}>Date Publication</th>
              <th className={thClass}>Date Limite</th>
              <th className={thClass}>Estimation TTC</th>
              <th className={thClass}>Statut</th>
              <th className={thClass}>Articles</th>
              <th className={thClass}>Offres</th>
              <th className={thClass}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appels.map((a) => (
              <tr key={a.id} className="transition-colors hover:bg-slate-50">
                <td className={tdClass}>{a.numero}</td>
                <td className={tdClass}>{a.reference}</td>
                <td className={tdClass}>{a.titre}</td>
                <td className={tdClass}>{a.typeMarche}</td>
                <td className={tdClass}>{a.datePublication}</td>
                <td className={tdClass}>{a.dateLimite}</td>
                <td className={tdClass}>{a.estimationTtc.toLocaleString('fr-FR')} MAD</td>
                <td className={tdClass}>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusBadgeClass(a.statut)}`}>
                    {a.statut}
                  </span>
                </td>
                <td className={tdClass}>{a.articlesCount}</td>
                <td className={tdClass}>{a.offresCount}</td>
                <td className={tdClass}>
                  {canManage && (
                    <div className="flex flex-wrap gap-1.5">
                      <button className={`${btnSecondary} ${btnSm}`} onClick={() => openArticles(a)} title="Articles">
                        <FontAwesomeIcon icon={faList} />
                        Articles
                      </button>
                      <button className={`${btnSecondary} ${btnSm}`} onClick={() => handleEdit(a)}>
                        <FontAwesomeIcon icon={faPen} />
                        Modifier
                      </button>
                      {a.statut === 'Brouillon' && (
                        <button className={`${btnSuccess} ${btnSm}`} onClick={() => handlePublish(a)}>
                          <FontAwesomeIcon icon={faPaperPlane} />
                          Publier
                        </button>
                      )}
                      {hasRole('Administrateur') && (
                        <button className={`${btnDanger} ${btnSm}`} onClick={() => handleDelete(a.id)}>
                          <FontAwesomeIcon icon={faTrash} />
                          Supprimer
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {appels.length === 0 && (
              <tr>
                <td colSpan={11} className={`${tdClass} py-10 text-center italic text-slate-400`}>
                  Aucun appel d'offres trouvé.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {articlesAoId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm" onClick={closeArticles}>
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <FontAwesomeIcon icon={faClipboardList} className="text-brand-700" />
                Articles — {articlesAoTitre}
              </h3>
              <button className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600" onClick={closeArticles} aria-label="Fermer">
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              <form onSubmit={handleArticleSubmit} className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-[1fr_5rem_6rem_auto]">
                <input
                  placeholder="Désignation"
                  value={articleForm.designation}
                  onChange={(e) => setArticleForm({ ...articleForm, designation: e.target.value })}
                  required
                  className={inputClass}
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Qté"
                  value={articleForm.quantite || ''}
                  onChange={(e) => setArticleForm({ ...articleForm, quantite: parseFloat(e.target.value) || 0 })}
                  required
                  className={inputClass}
                />
                <input
                  placeholder="Unité"
                  value={articleForm.unite}
                  onChange={(e) => setArticleForm({ ...articleForm, unite: e.target.value })}
                  required
                  className={inputClass}
                />
                <button type="submit" className={`${btnPrimary} ${btnSm}`}>
                  <FontAwesomeIcon icon={editArticleId ? faSave : faPlus} />
                  {editArticleId ? 'Modifier' : 'Ajouter'}
                </button>
                {editArticleId && (
                  <button
                    type="button"
                    className={`${btnSecondary} ${btnSm} sm:col-start-1`}
                    onClick={() => { setEditArticleId(null); setArticleForm(emptyArticle); }}
                  >
                    <FontAwesomeIcon icon={faXmark} />
                    Annuler
                  </button>
                )}
              </form>

              {articles.length === 0 ? (
                <p className="py-10 text-center italic text-slate-400">Aucun article. Ajoutez le premier ci-dessus.</p>
              ) : (
                <div className={tableWrapperClass}>
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className={thClass}>#</th>
                        <th className={thClass}>Désignation</th>
                        <th className={thClass}>Quantité</th>
                        <th className={thClass}>Unité</th>
                        <th className={thClass}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {articles.map((art, idx) => (
                        <tr key={art.id} className="transition-colors hover:bg-slate-50">
                          <td className={tdClass}>{idx + 1}</td>
                          <td className={tdClass}>{art.designation}</td>
                          <td className={tdClass}>{art.quantite}</td>
                          <td className={tdClass}>{art.unite}</td>
                          <td className={tdClass}>
                            <div className="flex gap-1.5">
                              <button className={`${btnSecondary} ${btnSm}`} onClick={() => handleEditArticle(art)}>
                                <FontAwesomeIcon icon={faPen} />
                                Modifier
                              </button>
                              <button className={`${btnDanger} ${btnSm}`} onClick={() => handleDeleteArticle(art.id)}>
                                <FontAwesomeIcon icon={faTrash} />
                                Supprimer
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
