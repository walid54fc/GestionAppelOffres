import { useState, useEffect } from 'react';
import { userApi } from '../services/api';
import {
  btnPrimary,
  btnSecondary,
  btnDanger,
  btnSm,
  thClass,
  tdClass,
  tableWrapperClass,
  pageHeaderClass,
  pageTitleClass,
  inputClass,
  labelClass,
} from '../utils/classes';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBan, faCheck, faTrash, faCircleCheck, faCircleXmark, faUsers, faPlus, faPenToSquare, faSave, faXmark } from '@fortawesome/free-solid-svg-icons';

const emptyForm = { username: '', email: '', password: '', role: 'Soumissionnaire', societeNom: '', isActive: true };

export default function Utilisateurs() {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = () => userApi.getAll().then((res) => setUsers(res.data));
  useEffect(() => { load(); }, []);

  const handleToggle = async (u) => {
    await userApi.update(u.id, { isActive: !u.isActive });
    load();
  };

  const handleDelete = async (id) => {
    if (confirm('Supprimer cet utilisateur?')) {
      await userApi.delete(id);
      load();
    }
  };

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (u) => {
    setEditId(u.id);
    setForm({ username: u.username, email: u.email, password: '', role: u.role, societeNom: '', isActive: u.isActive });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        const payload = { username: form.username, email: form.email, role: form.role, isActive: form.isActive };
        if (form.password) payload.password = form.password;
        await userApi.update(editId, payload);
      } else {
        await userApi.create({
          username: form.username,
          email: form.email,
          password: form.password,
          role: form.role,
          societeNom: form.role === 'Soumissionnaire' ? form.societeNom : null,
        });
      }
      closeForm();
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Erreur lors de l'enregistrement");
    }
  };

  return (
    <div>
      <div className={pageHeaderClass}>
        <div>
          <h1 className={pageTitleClass}>Utilisateurs</h1>
          <p className="mt-1 text-sm text-slate-500">Gestion des comptes utilisateurs.</p>
        </div>
        <button className={btnPrimary} onClick={openCreate}>
          <FontAwesomeIcon icon={faPlus} />
          Nouvel utilisateur
        </button>
      </div>

      {showForm && (
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">
            {editId ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Nom d'utilisateur</label>
              <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Mot de passe</label>
              <input type="password" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={!editId}
                placeholder={editId ? 'Laisser vide pour conserver' : ''}
                className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Rôle</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass}>
                <option value="Administrateur">Administrateur</option>
                <option value="Gestionnaire">Gestionnaire</option>
                <option value="Soumissionnaire">Soumissionnaire</option>
              </select>
            </div>
            {!editId && form.role === 'Soumissionnaire' && (
              <div>
                <label className={labelClass}>Nom de la société</label>
                <input value={form.societeNom} onChange={(e) => setForm({ ...form, societeNom: e.target.value })} className={inputClass} />
              </div>
            )}
            {editId && (
              <div className="flex items-center gap-2 pt-6">
                <input type="checkbox" id="userActive" checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-emerald-600" />
                <label htmlFor="userActive" className="text-sm font-medium text-slate-600">Compte actif</label>
              </div>
            )}
            <div className="flex gap-3 md:col-span-2">
              <button type="submit" className={btnPrimary}>
                <FontAwesomeIcon icon={faSave} />
                Enregistrer
              </button>
              <button type="button" className={btnSecondary} onClick={closeForm}>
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
              <th className={thClass}>Nom d'utilisateur</th>
              <th className={thClass}>Email</th>
              <th className={thClass}>Rôle</th>
              <th className={thClass}>Actif</th>
              <th className={thClass}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="transition-colors hover:bg-slate-50">
                <td className={tdClass}>{u.id}</td>
                <td className={tdClass}>{u.username}</td>
                <td className={tdClass}>{u.email}</td>
                <td className={tdClass}>
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                    {u.role}
                  </span>
                </td>
                <td className={tdClass}>
                  {u.isActive ? (
                    <FontAwesomeIcon icon={faCircleCheck} className="text-emerald-500" />
                  ) : (
                    <FontAwesomeIcon icon={faCircleXmark} className="text-red-500" />
                  )}
                </td>
                <td className={tdClass}>
                  <div className="flex flex-wrap gap-1.5">
                    <button className={`${btnSecondary} ${btnSm}`} onClick={() => openEdit(u)}>
                      <FontAwesomeIcon icon={faPenToSquare} />
                      Modifier
                    </button>
                    <button className={`${btnSecondary} ${btnSm}`} onClick={() => handleToggle(u)}>
                      <FontAwesomeIcon icon={u.isActive ? faBan : faCheck} />
                      {u.isActive ? 'Désactiver' : 'Activer'}
                    </button>
                    <button className={`${btnDanger} ${btnSm}`} onClick={() => handleDelete(u.id)}>
                      <FontAwesomeIcon icon={faTrash} />
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={6} className={`${tdClass} py-10 text-center italic text-slate-400`}>
                  <FontAwesomeIcon icon={faUsers} className="mr-2" />
                  Aucun utilisateur.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
