import { useState } from 'react';
import { Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuthContext } from '../hooks/useAuthContext';

export default function ChangePasswordModal() {
  const { user, login, getToken } = useAuthContext();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user?.must_change_password) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { setError('A senha deve ter pelo menos 6 caracteres.'); return; }
    if (password !== confirm) { setError('As senhas não coincidem.'); return; }
    setError('');
    setLoading(true);
    try {
      await api.patch('/api/v1/users/change-password', { new_password: password });
      // Atualiza o user no contexto sem must_change_password
      login(getToken()!, { ...user, must_change_password: false });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-7">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
            <Lock size={22} className="text-primary" />
          </div>
          <h2 className="font-serif text-xl text-gray-900">Crie sua senha</h2>
          <p className="text-sm text-gray-400 mt-1.5 max-w-xs">
            Olá, <strong className="text-gray-700">{user.name}</strong>! Por segurança, defina uma senha pessoal para continuar.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <input
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nova senha (mín. 6 caracteres)"
              required
              className="w-full px-4 py-3 pr-11 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <button type="button" onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <input
            type={show ? 'text' : 'password'}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirmar nova senha"
            required
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <button type="submit" disabled={loading}
            className="w-full py-3 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2 mt-1">
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            Salvar senha
          </button>
        </form>
      </div>
    </div>
  );
}
