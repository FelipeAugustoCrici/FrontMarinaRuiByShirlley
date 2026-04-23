import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { api } from '../../../services/api';
import type { Category, Product, ProductForm as IProductForm } from '../../types';
import ImageUploader from '../../components/ImageUploader';
import CurrencyInput from '../../components/CurrencyInput';

const emptyForm: IProductForm = {
  name: '', slug: '', description: '', short_description: '',
  price: '', promotional_price: '', sku: '', stock: '',
  active: true, featured: false, category_id: '',
};

const slugify = (v: string) =>
  v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState<IProductForm>(emptyForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<Product['images']>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<Category[]>('/api/v1/categories').then(setCategories).catch(() => {});
    if (isEdit) {
      api.get<Product>(`/api/v1/admin/products/${id}`).then((p) => {
        setForm({
          name: p.name, slug: p.slug, description: p.description,
          short_description: p.short_description, price: p.price,
          promotional_price: p.promotional_price ?? '',
          sku: p.sku, stock: p.stock, active: p.active,
          featured: p.featured, category_id: p.category_id ?? '',
        });
        setImages(p.images ?? []);
      }).catch(() => {});
    }
  }, [id]);

  const set = (field: keyof IProductForm, value: unknown) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      promotional_price: form.promotional_price !== '' ? Number(form.promotional_price) : null,
      category_id: form.category_id || null,
    };
    try {
      if (isEdit) {
        await api.put(`/api/v1/admin/products/${id}`, payload);
      } else {
        await api.post('/api/v1/admin/products', payload);
      }
      navigate('/admin/produtos');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/admin/produtos')} className="text-gray-400 hover:text-gray-700 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-serif text-2xl text-gray-900">{isEdit ? 'Editar produto' : 'Novo produto'}</h1>
      </div>

      {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-5">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Nome + Slug */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Informações básicas</h2>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Nome</label>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))}
              required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Slug</label>
            <input value={form.slug} onChange={(e) => set('slug', e.target.value)}
              required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Descrição curta</label>
            <input value={form.short_description} onChange={(e) => set('short_description', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Descrição completa</label>
            <textarea value={form.description} onChange={(e) => set('description', e.target.value)}
              rows={4} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none" />
          </div>
        </div>

        {/* Preço + Estoque */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Preço e estoque</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Preço</label>
              <CurrencyInput
                value={form.price}
                onChange={(v) => set('price', v)}
                required
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Preço promocional</label>
              <CurrencyInput
                value={form.promotional_price ?? ''}
                onChange={(v) => set('promotional_price', v || '')}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">SKU</label>
              <input value={form.sku} onChange={(e) => set('sku', e.target.value)}
                required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Estoque</label>
              <input type="number" min="0" value={form.stock} onChange={(e) => set('stock', e.target.value)}
                required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
            </div>
          </div>
        </div>

        {/* Categoria + Flags */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Organização</h2>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Categoria</label>
            <select value={form.category_id} onChange={(e) => set('category_id', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 bg-white">
              <option value="">Sem categoria</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)}
                className="w-4 h-4 accent-primary" />
              <span className="text-sm text-gray-700">Ativo</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)}
                className="w-4 h-4 accent-primary" />
              <span className="text-sm text-gray-700">Destaque</span>
            </label>
          </div>
        </div>

        {/* Imagens */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Imagens do produto</h2>
          <ImageUploader
            productId={isEdit ? id : undefined}
            existingImages={images}
            onUploaded={(newImgs) => setImages((prev) => [...(prev ?? []), ...newImgs])}
            onDeleted={(imgId) => setImages((prev) => prev?.filter((i) => i.id !== imgId))}
            onSetPrimary={(imgId) => setImages((prev) => prev?.map((i) => ({ ...i, is_primary: i.id === imgId })))}
          />
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/admin/produtos')}
            className="flex-1 py-3 rounded-full border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
            Cancelar
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 py-3 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {loading ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <><Save size={15} /> Salvar produto</>}
          </button>
        </div>
      </form>
    </div>
  );
}
