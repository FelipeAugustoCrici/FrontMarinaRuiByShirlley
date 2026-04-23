import { useState } from 'react';
import { Mail, Phone, MessageCircle } from 'lucide-react';
import { api } from '../../services/api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/api/v1/contact', form);
      setSent(true);
    } catch (err: any) {
      setError('Não foi possível enviar a mensagem. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center mb-14">
        <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">Fale Conosco</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-gray-900">Contato</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Info */}
        <div>
          <h2 className="font-serif text-2xl text-gray-900 mb-6">Estamos aqui para você</h2>
          <p className="text-gray-500 leading-relaxed mb-8">
            Tem alguma dúvida sobre nossas peças, pedidos ou entregas? Entre em contato pelos canais abaixo.
          </p>
          <div className="space-y-4">
            {[
              { icon: Phone, label: 'Telefone', value: '(48) 99124-3762' },
              { icon: Mail, label: 'E-mail', value: 'shirlleymaciel85@gmail.com' },
              { icon: MessageCircle, label: 'WhatsApp', value: '(48) 99124-3762' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                <div className="w-10 h-10 bg-primary/15 rounded-full flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">{label}</p>
                  <p className="text-gray-800 text-sm font-medium">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <div>
          {sent ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center p-8 bg-primary/10 rounded-3xl border border-primary/20">
                <p className="font-serif text-2xl text-gray-900 mb-2">Mensagem enviada!</p>
                <p className="text-gray-500 text-sm">Entraremos em contato em breve. ✨</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {(['name', 'email'] as const).map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5 capitalize">
                    {field === 'name' ? 'Nome' : 'E-mail'}
                  </label>
                  <input
                    type={field === 'email' ? 'email' : 'text'}
                    value={form[field]}
                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Mensagem</label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                  rows={5}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-none"
                />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white py-3 rounded-full font-medium hover:bg-primary-dark transition-colors shadow-md disabled:opacity-60"
              >
                {loading ? 'Enviando...' : 'Enviar Mensagem'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
