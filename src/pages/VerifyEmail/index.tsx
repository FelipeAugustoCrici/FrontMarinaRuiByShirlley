import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';

type Status = 'loading' | 'success' | 'error';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    const token = params.get('token');
    if (!token) { setStatus('error'); return; }

    fetch(`${import.meta.env.VITE_AUTH_URL ?? 'http://localhost:8081'}/api/v1/auth/verify-email?token=${token}`)
      .then((r) => r.json())
      .then((d) => setStatus(d.success ? 'success' : 'error'))
      .catch(() => setStatus('error'));
  }, [params]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-teal-50/30 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10 w-full max-w-md text-center">
        {status === 'loading' && (
          <>
            <Loader size={40} className="text-primary animate-spin mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Verificando seu e-mail...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle size={48} className="text-green-400 mx-auto mb-4" />
            <h1 className="font-serif text-2xl text-gray-900 mb-2">E-mail confirmado</h1>
            <p className="text-gray-400 text-sm mb-6">Sua conta está ativa. Pode fazer login agora.</p>
            <Link
              to="/login"
              className="inline-block bg-primary text-white px-8 py-3 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors"
            >
              Ir para o login
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <XCircle size={48} className="text-red-400 mx-auto mb-4" />
            <h1 className="font-serif text-2xl text-gray-900 mb-2">Link inválido</h1>
            <p className="text-gray-400 text-sm mb-6">O link expirou ou já foi utilizado.</p>
            <Link
              to="/login"
              className="inline-block text-primary text-sm font-medium hover:underline"
            >
              Voltar ao login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
