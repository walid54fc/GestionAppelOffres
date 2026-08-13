import { useState, useEffect } from 'react';
import { soumissionnaireApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import {
  btnPrimary,
  btnSecondary,
  btnDanger,
  btnSm,
  inputClass,
  labelClass,
  thClass,
  tdClass,
  tableWrapperClass,
  pageHeaderClass,
  pageTitleClass,
} from '../utils/classes';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faTrash, faSave, faXmark, faBuildingUser } from '@fortawesome/free-solid-svg-icons';

export default function Soumissionnaires() {
  const [list, setList] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nom: '', email: '', telephone: '' });
  const [editId, setEditId] = useState(null);
  const { hasRole } = useAuth();

  const load = () => soumissionnaireApi.getAll().then((res) => setList(res.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId) {
      await soumissionnaireApi.update(editId, form);
    } else {
      await soumissionnaireApi.create(form);
    }
    setShowForm(false);
    setEditId(null);
    setForm({ nom: '', email: '', telephone: '' });
    load();
  };

  const handleEdit = (s) => {
    setForm({ nom: s.nom, email: s.email, telephone: s.telephone });
    setEditId(s.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Supprimer ce soumissionnaire?')) {
      await soumissionnaireApi.delete(id);
      load();
    }
  };

  const canManage = hasRole('Administrateur') || hasRole('Gestionnaire');

  return (
    <div>
      <div className={pageHeaderClass}>
        <div>
          <h1 className={pageTitleClass}>Soumissionnaires</h1>
          <p className="mt-1 text-sm text-slate-500">Liste des entreprises soumissionnaires.</p>
        </div>
        {canManage && (
          <button className={btnPrimary} onClick={() => { setShowForm(!showForm); setEditId(null); }}>
            <FontAwesomeIcon icon={faPlus} />
            Nouveau Soumissionnaire
          </button>
        )}
      </div>

      {showForm && (
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
            <FontAwesomeIcon icon={faBuildingUser} className="text-brand-700" />
            {editId ? 'Modifier le Soumissionnaire' : 'Nouveau Soumissionnaire'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-3">
            <div>
              <label className={labelClass}>Nom</label>
              <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Téléphone</label>
              <input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} required className={inputClass} />
            </div>
            <div className="flex gap-3 md:col-span-3">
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
              <th className={thClass}>ID</th>
              <th className={thClass}>Nom</th>
              <th className={thClass}>Email</th>
              <th className={thClass}>Téléphone</th>
              <th className={thClass}>Offres</th>
              <th className={thClass}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id} className="transition-colors hover:bg-slate-50">
                <td className={tdClass}>{s.id}</td>
                <td className={tdClass}>{s.nom}</td>
                <td className={tdClass}>{s.email}</td>
                <td className={tdClass}>{s.telephone}</td>
                <td className={tdClass}>{s.offresCount}</td>
                <td className={tdClass}>
                  {canManage && (
                    <div className="flex flex-wrap gap-1.5">
                      <button className={`${btnSecondary} ${btnSm}`} onClick={() => handleEdit(s)}>
                        <FontAwesomeIcon icon={faPen} />
                        Modifier
                      </button>
                      {hasRole('Administrateur') && (
                        <button className={`${btnDanger} ${btnSm}`} onClick={() => handleDelete(s.id)}>
                          <FontAwesomeIcon icon={faTrash} />
                          Supprimer
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className={`${tdClass} py-10 text-center italic text-slate-400`}>
                  Aucun soumissionnaire.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
