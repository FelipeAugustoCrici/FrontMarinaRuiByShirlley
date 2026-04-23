import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, CheckCircle, XCircle } from 'lucide-react';
import { api } from '../../../services/api';
import ConfirmModal from '../../../components/ui/ConfirmModal';

interface Collection {
  id: string; name: string; slug: string; description: string; active: boolean; created_at: string;
}

const empty = { name: '', slug: '', description: '', active: true };

export default function AdminCollections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = () => api.get<Collection[]>('/api/v1/collections').then(setCollections).catch(() => {});

  useEffect(() => { load(); }, []);

  const slugify = (v: string) =>
    v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const openCreate = () => { setEditing(null); setForm(empty); setError(''); setModal(true); };
  const openEdit = (col: Collection) => {
    setEditing(col);
    setForm({ name: col.name, slug: col.slug, description: col.description, active: col.active });
    setError('');
    setModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/api/v1/admin/collections/${editing.id}`, form);
      } else {
        await api.post('/api/v1/admin/collections', form);
      }
      setModal(false);
      load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await api.delete(`/api/v1/admin/collections/${deleteId}`).catch(() => {});
    setDeleteId(null);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Coleções</h1>
          <p className="text-sm text-gray-400 mt-0.5">{collections.length} coleções cadastradas</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors">
          <Plus size={16} /> Nova coleção
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {collections.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">Nenhuma coleção cadastrada</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Nome</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Slug</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Descrição</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {collections.map((col) => (
                <tr key={col.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-gray-800">{col.name}</td>
                  <td className="px-5 py-3.5 text-gray-400 font-mono text-xs">{col.slug}</td>
                  <td className="px-5 py-3.5 text-gray-500 truncate max-w-xs">{col.description || '—'}</td>
                  <td className="px-5 py-3.5">
                    {col.active
                      ? <span className="inline-flex items-center gap-1 text-xs text-green-600"><CheckCircle size={13} /> Ativa</span>
                      : <span className="inline-flex items-center gap-1 text-xs text-gray-400"><XCircle size={13} /> Inativa</span>
                    }
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(col)} className="p-1.5 text-gray-400 hover:text-primary transition-colors rounded-lg hover:bg-primary/10">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => setDeleteId(col.id)} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-lg text-gray-900">{editing ? 'Editar coleção' : 'Nova coleção'}</h2>
              <button onClick={() => setModal(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nome</label>
                <input value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value, slug: slugify(e.target.value) })}
                  required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Slug</label>
                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Descrição</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="w-4 h-4 accent-primary" />
                <span className="text-sm text-gray-700">Coleção ativa</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 py-2.5 rounded-full border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-60">
                  {loading ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={!!deleteId}
        message="Tem certeza que deseja excluir esta coleção?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
