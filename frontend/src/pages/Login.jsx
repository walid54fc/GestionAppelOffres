import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../services/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faLock,
  faEnvelope,
  faBuilding,
  faRightToBracket,
  faUserPlus,
  faCircleQuestion,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';

const inputClass =
  'w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15 transition';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [societeNom, setSocieteNom] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch {
      setError('Identifiant ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.register({
        username, email, password,
        role: 'Soumissionnaire',
        societeNom: societeNom || undefined
      });
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-700 to-brand-900 px-4 py-8">
      <div className="w-full max-w-4xl">
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-2">
          {/* Left branding panel */}
          <div className="relative flex flex-col justify-between gap-8 overflow-hidden bg-gradient-to-b from-brand-700 to-brand-900 p-8 text-white sm:p-10">
            <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

            <div className="relative">
              <img
                src="/logo-msisf-1.png"
                alt="Logo du Ministère"
                className="mx-auto w-full max-w-[17rem] object-contain drop-shadow-lg sm:max-w-sm"
              />
            </div>

            <div className="relative">
              <h1 className="text-2xl font-bold leading-snug sm:text-3xl">
                Gestion des Appels d'Offres
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
                Consultez les appels d'offres lancés par le Ministère, déposez vos offres en
                ligne et suivez en toute transparence leur évolution, du dépôt jusqu'à
                l'attribution.
              </p>
            </div>

            <div className="relative flex items-center gap-2 text-xs text-white/80">
              <span className="inline-block h-px w-8 bg-white/50" />
              Ministère de la Solidarité, de l'Insertion Sociale et de la Famille
            </div>
          </div>

          {/* Right form panel */}
          <div className="flex flex-col justify-center p-8 sm:p-10">
            <div className="mb-6 text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                <FontAwesomeIcon icon={faUser} className="text-2xl" />
              </span>
              <h2 className="text-xl font-bold text-slate-900">
                {mode === 'login' ? 'Connexion à votre compte' : 'Créez votre compte Soumissionnaire'}
              </h2>
            </div>

            {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <FontAwesomeIcon icon={faTriangleExclamation} />
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Nom d'utilisateur</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faUser} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                  <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required className={inputClass} placeholder="votre identifiant" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Mot de passe</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faLock} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className={inputClass} placeholder="••••••••" />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
              >
                <FontAwesomeIcon icon={faRightToBracket} />
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Nom d'utilisateur</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faUser} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                  <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required className={inputClass} placeholder="votre identifiant" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faEnvelope} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} placeholder="exemple@email.com" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Mot de passe</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faLock} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className={inputClass} placeholder="6 caractères minimum" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Nom de la société</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faBuilding} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                  <input type="text" value={societeNom} onChange={(e) => setSocieteNom(e.target.value)} placeholder="Votre entreprise..." required className={inputClass} />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
              >
                <FontAwesomeIcon icon={faUserPlus} />
                {loading ? 'Inscription...' : "S'inscrire"}
              </button>
            </form>
          )}

          <div className="mt-5 flex flex-col items-center gap-2 text-sm">
            <Link to="/forgot-password" className="flex items-center gap-1.5 text-brand-700 hover:text-brand-900">
              <FontAwesomeIcon icon={faCircleQuestion} />
              Mot de passe oublié ?
            </Link>
            <button
              className="font-medium text-brand-700 hover:text-brand-900"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
            >
              {mode === 'login' ? "Pas encore inscrit ? S'inscrire" : 'Déjà un compte ? Se connecter'}
            </button>
          </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-white/10 px-5 py-4 text-xs text-white/80 backdrop-blur">
          <p className="mb-2 font-semibold text-white">Comptes de test :</p>
          <p><strong>Admin :</strong> admin / admin123</p>
          <p><strong>Gestionnaire :</strong> gestionnaire / gest123</p>
          <p><strong>Soumissionnaire :</strong> soumissionnaire / soum123</p>
        </div>
      </div>
    </div>
  );
}
