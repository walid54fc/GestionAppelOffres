import { useState } from 'react';
import { authApi } from '../services/api';
import { Link, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faEnvelope,
  faKey,
  faLock,
  faPaperPlane,
  faRotateRight,
  faCheckCircle,
  faTriangleExclamation,
  faCircleChevronLeft,
  faUnlockKeyhole,
} from '@fortawesome/free-solid-svg-icons';

const inputClass =
  'w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15 transition';

export default function ForgotPassword() {
  const [searchParams] = useSearchParams();
  const prefillToken = searchParams.get('token') || '';

  const [email, setEmail] = useState('');
  const [token, setToken] = useState(prefillToken);
  const [step, setStep] = useState(prefillToken ? 'reset' : 'request');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setMessage('Un email de réinitialisation a été envoyé à votre adresse. Vérifiez votre boîte de réception.');
    } catch {
      setError('Aucun compte associé à cette adresse email');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (newPassword.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword(token, newPassword);
      setMessage('Mot de passe réinitialisé avec succès !');
      setStep('done');
    } catch {
      setError('Code invalide ou expiré');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-700 to-brand-900 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="rounded-2xl bg-white p-8 shadow-2xl sm:p-10">
          <div className="mb-6 text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
              <FontAwesomeIcon icon={faUser} className="text-2xl" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">Gestion des Appels d'Offres</h1>
            <h2 className="mt-1 text-sm font-medium text-slate-500">Réinitialiser le mot de passe</h2>
          </div>

          {message && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              <FontAwesomeIcon icon={faCheckCircle} />
              {message}
            </div>
          )}
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <FontAwesomeIcon icon={faTriangleExclamation} />
              {error}
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequest} className="space-y-4">
              <p className="text-sm text-slate-500">
                Entrez votre adresse email pour recevoir un code de réinitialisation.
              </p>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Adresse email</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faEnvelope} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="exemple@email.com"
                    required
                    className={inputClass}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
              >
                <FontAwesomeIcon icon={faPaperPlane} />
                {loading ? 'Envoi en cours...' : 'Envoyer le code'}
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              <p className="text-sm text-slate-500">
                Entrez le code reçu par email et votre nouveau mot de passe.
              </p>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Code de réinitialisation</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faKey} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                  <input
                    type="text"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Collez le code reçu par email"
                    required
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Nouveau mot de passe</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faLock} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Confirmer le mot de passe</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faLock} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    className={inputClass}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
              >
                <FontAwesomeIcon icon={faRotateRight} />
                {loading ? 'Réinitialisation...' : 'Réinitialiser'}
              </button>
            </form>
          )}

          {step === 'done' && (
            <div className="text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <FontAwesomeIcon icon={faUnlockKeyhole} className="text-2xl" />
              </span>
              <p className="text-sm text-emerald-700">
                Votre mot de passe a été réinitialisé avec succès.
              </p>
            </div>
          )}

          <div className="mt-5 text-center">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-brand-700 hover:text-brand-900">
              <FontAwesomeIcon icon={faCircleChevronLeft} />
              Retour à la connexion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
