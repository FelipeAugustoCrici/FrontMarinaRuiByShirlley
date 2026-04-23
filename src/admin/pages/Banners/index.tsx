import { useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, X, Upload, CheckCircle, XCircle } from 'lucide-react';
import { api } from '../../../services/api';
import ConfirmModal from '../../../components/ui/ConfirmModal';

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image_url: string;
  button_text: string;
  button_link: string;
  active: boolean;
}

const empty = { title: '', subtitle: '', description: '', image_url: '', button_text: '', button_link: '', active: true };
const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export default function AdminBanners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => api.get<Banner[]>('/api/v1/admin/banners').then(setBanners).catch(() => {});

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setError(''); setModal(true); };
  const openEdit = (b: Banner) => {
    setEditing(b);
    setForm({ title: b.title, subtitle: b.subtitle, description: b.description, image_url: b.image_url, button_text: b.button_text, button_link: b.button_link, active: b.active });
    setError('');
    setModal(true);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await fetch(`${API}/api/v1/admin/banners/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('mrbs_token')}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      setForm((f) => ({ ...f, image_url: data.data.url }));
    } catch (err: any) {
      setError('Erro no upload: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/api/v1/admin/banners/${editing.id}`, form);
      } else {
        await api.post('/api/v1/admin/banners', form);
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
    await api.delete(`/api/v1/admin/banners/${deleteId}`).catch(() => {});
    setDeleteId(null);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Banners</h1>
          <p className="text-sm text-gray-400 mt-0.5">{banners.length} banners cadastrados</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors">
          <Plus size={16} /> Novo banner
        </button>
      </div>

      {/* Grid de banners */}
      {banners.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center text-gray-400 text-sm">
          Nenhum banner cadastrado
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              {b.image_url && (
                <div className="h-36 bg-gray-50 overflow-hidden">
                  <img src={b.image_url} alt={b.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="font-medium text-gray-800 text-sm">{b.title}</p>
                  {b.active
                    ? <span className="inline-flex items-center gap-1 text-xs text-green-600 shrink-0"><CheckCircle size={12} /> Ativo</span>
                    : <span className="inline-flex items-center gap-1 text-xs text-gray-400 shrink-0"><XCircle size={12} /> Inativo</span>
                  }
                </div>
                {b.subtitle && <p className="text-xs text-gray-400 mb-2">{b.subtitle}</p>}
                {b.button_text && (
                  <p className="text-xs text-gray-400">Botão: <span className="text-primary">{b.button_text}</span> → {b.button_link}</p>
                )}
                <div className="flex gap-2 mt-3">
                  <button onClick={() => openEdit(b)} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary transition-colors px-3 py-1.5 rounded-lg border border-gray-100 hover:border-primary/30">
                    <Pencil size={13} /> Editar
                  </button>
                  <button onClick={() => setDeleteId(b.id)} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-500 transition-colors px-3 py-1.5 rounded-lg border border-gray-100 hover:border-red-100">
                    <Trash2 size={13} /> Excluir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-lg text-gray-900">{editing ? 'Editar banner' : 'Novo banner'}</h2>
              <button onClick={() => setModal(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Título</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Subtítulo</label>
                <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Descrição</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3} placeholder="Texto descritivo exibido abaixo do título"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none" />
              </div>

              {/* Upload de imagem */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Imagem</label>
                {form.image_url && (
                  <div className="mb-2 rounded-xl overflow-hidden h-28 bg-gray-50">
                    <img src={form.image_url} className="w-full h-full object-cover" />
                  </div>
                )}
                <div onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors">
                  {uploading
                    ? <span className="text-xs text-gray-400">Enviando...</span>
                    : <><Upload size={16} className="text-gray-300 mx-auto mb-1" /><p className="text-xs text-gray-400">Clique para enviar imagem</p></>
                  }
                  <input ref={fileRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
                </div>
                {form.image_url && (
                  <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="ou cole uma URL"
                    className="mt-2 w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/40" />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Texto do botão</label>
                  <input value={form.button_text} onChange={(e) => setForm({ ...form, button_text: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Link do botão</label>
                  <input value={form.button_link} onChange={(e) => setForm({ ...form, button_link: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="w-4 h-4 accent-primary" />
                <span className="text-sm text-gray-700">Banner ativo</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 py-2.5 rounded-full border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={loading || uploading}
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
        message="Tem certeza que deseja excluir este banner? Esta ação não pode ser desfeita."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
