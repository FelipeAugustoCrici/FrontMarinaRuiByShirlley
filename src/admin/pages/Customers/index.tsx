import { useEffect, useState } from 'react';
import { Search, Shield, ShoppingBag, Plus, X, Trash2 } from 'lucide-react';
import { api } from '../../../services/api';
import ConfirmModal from '../../../components/ui/ConfirmModal';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'customer';
  is_admin: boolean;
  created_at: string;
}

const emptyForm = { name: '', email: '', phone: '', role: 'customer' };

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = () => api.get<Customer[]>('/api/v1/admin/users').then(setCustomers).catch(() => {});
  useEffect(() => { load(); }, []);

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );
  const customers_only = filtered.filter((c) => !c.is_admin);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/api/v1/admin/users', form);
      setModal(false);
      setForm(emptyForm);
      load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await api.delete(`/api/v1/admin/users/${deleteId}`).catch(() => {});
    setDeleteId(null);
    setSelected(null);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Clientes</h1>
          <p className="text-sm text-gray-400 mt-0.5">{customers_only.length} clientes cadastrados</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setError(''); setModal(true); }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors">
          <Plus size={16} /> Novo cliente
        </button>
      </div>

      <div className="mb-4 relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome ou e-mail..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">Nenhum cliente encontrado</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Nome</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">E-mail</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Telefone</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Tipo</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Cadastro</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                        {c.name[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-800">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500">{c.email}</td>
                  <td className="px-5 py-3.5 text-gray-500">{c.phone || '—'}</td>
                  <td className="px-5 py-3.5">
                    {c.is_admin ? (
                      <span className="inline-flex items-center gap-1 text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full">
                        <Shield size={11} /> Admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                        <ShoppingBag size={11} /> Cliente
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-gray-400 text-xs">{formatDate(c.created_at)}</td>
                  <td className="px-5 py-3.5">
                    <button onClick={() => setSelected(c)} className="text-xs text-primary hover:underline">
                      Ver detalhes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal criar cliente */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-lg text-gray-900">Novo cliente</h2>
              <button onClick={() => setModal(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nome completo</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nome do cliente"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">E-mail</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="email@exemplo.com"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Telefone / WhatsApp</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="(48) 99999-9999"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <p className="text-xs text-gray-400 bg-gray-50 rounded-xl px-3 py-2.5">
                Uma senha temporária será gerada e enviada por e-mail ao cliente.
              </p>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 py-2.5 rounded-full border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-60">
                  {loading ? 'Criando...' : 'Criar cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal detalhes */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-lg text-gray-900">Detalhes do cliente</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                {selected.name[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-gray-900">{selected.name}</p>
                <p className="text-sm text-gray-400">{selected.email}</p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2.5 border-b border-gray-50">
                <span className="text-gray-400">Telefone</span>
                <span className="text-gray-700">{selected.phone || '—'}</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-gray-50">
                <span className="text-gray-400">Tipo de conta</span>
                <span className="text-gray-700">{selected.is_admin ? 'Administrador' : 'Cliente'}</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-gray-50">
                <span className="text-gray-400">Cadastrado em</span>
                <span className="text-gray-700">{formatDate(selected.created_at)}</span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-gray-400">ID</span>
                <span className="text-gray-400 font-mono text-xs">{selected.id}</span>
              </div>
            </div>

            {!selected.is_admin && (
              <button onClick={() => setDeleteId(selected.id)}
                className="mt-5 w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-red-100 text-red-500 text-sm hover:bg-red-50 transition-colors">
                <Trash2 size={14} /> Excluir cliente
              </button>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteId}
        message="Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
