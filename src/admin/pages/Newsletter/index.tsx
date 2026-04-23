import { useEffect, useState } from 'react';
import { Search, Trash2, Mail, CheckCircle, XCircle } from 'lucide-react';
import { api } from '../../../services/api';
import ConfirmModal from '../../../components/ui/ConfirmModal';

interface Subscriber { id: string; email: string; active: boolean; created_at: string; }

export default function AdminNewsletter() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = () => api.get<Subscriber[]>('/api/v1/admin/newsletter/subscribers').then(setSubscribers).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    await api.delete(`/api/v1/admin/newsletter/subscribers/${deleteId}`).catch(() => {});
    setDeleteId(null);
    load();
  };

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const active = subscribers.filter((s) => s.active).length;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Newsletter</h1>
          <p className="text-sm text-gray-400 mt-0.5">{active} inscritos ativos de {subscribers.length} total</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Mail size={15} className="text-primary" />
            <p className="text-xs text-gray-400">Total</p>
          </div>
          <p className="text-2xl font-semibold text-gray-800">{subscribers.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle size={15} className="text-green-500" />
            <p className="text-xs text-gray-400">Ativos</p>
          </div>
          <p className="text-2xl font-semibold text-gray-800">{active}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-1">
            <XCircle size={15} className="text-gray-400" />
            <p className="text-xs text-gray-400">Inativos</p>
          </div>
          <p className="text-2xl font-semibold text-gray-800">{subscribers.length - active}</p>
        </div>
      </div>

      <div className="mb-4 relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por e-mail..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">Nenhum inscrito encontrado</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">E-mail</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Status</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Inscrito em</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5 text-gray-700">{s.email}</td>
                  <td className="px-5 py-3.5">
                    {s.active
                      ? <span className="inline-flex items-center gap-1 text-xs text-green-600"><CheckCircle size={12} /> Ativo</span>
                      : <span className="inline-flex items-center gap-1 text-xs text-gray-400"><XCircle size={12} /> Inativo</span>
                    }
                  </td>
                  <td className="px-5 py-3.5 text-gray-400 text-xs">{formatDate(s.created_at)}</td>
                  <td className="px-5 py-3.5">
                    <button onClick={() => setDeleteId(s.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50 float-right">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <ConfirmModal
        open={!!deleteId}
        message="Tem certeza que deseja remover este inscrito da newsletter?"
        confirmLabel="Remover"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
