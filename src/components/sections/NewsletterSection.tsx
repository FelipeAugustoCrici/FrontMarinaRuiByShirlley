import { useState } from 'react';
import { Mail } from 'lucide-react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch(`${API}/api/v1/newsletter/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setSubmitted(true);
      setEmail('');
    } catch {}
    finally { setLoading(false); }
  };

  return (
    <section className="py-20 bg-gradient-to-br from-primary/10 via-teal-50/50 to-white">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <div className="w-14 h-14 bg-primary/15 rounded-full flex items-center justify-center mx-auto mb-6">
          <Mail size={24} className="text-primary" />
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl text-gray-900 mb-3">Fique por dentro</h2>
        <p className="text-gray-500 mb-8">Receba novidades, lançamentos e ofertas exclusivas diretamente no seu e-mail.</p>

        {submitted ? (
          <div className="bg-primary/10 border border-primary/30 rounded-2xl px-6 py-4 text-primary font-medium">
            Obrigada! Você está na nossa lista. ✨
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Seu melhor e-mail"
              required
              className="flex-1 px-5 py-3 rounded-full border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary bg-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-primary text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors shadow-md hover:shadow-lg whitespace-nowrap disabled:opacity-60"
            >
              {loading ? 'Enviando...' : 'Cadastrar'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
