import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle, XCircle, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../../services/api';
import type { Product, Category } from '../../types';
import { formatBRL } from '../../../hooks/useCurrency';
import ConfirmModal from '../../../components/ui/ConfirmModal';
import { productsService, type PaginatedProducts } from '../../../services/products';

const LIMIT = 15;

export default function AdminProducts() {
  const [data, setData] = useState<PaginatedProducts | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // debounce busca
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = () => {
    productsService.list({ search: debouncedSearch || undefined, page, limit: LIMIT })
      .then(setData).catch(() => {});
  };

  useEffect(() => { load(); }, [debouncedSearch, page]);
  useEffect(() => { api.get<Category[]>('/api/v1/categories').then(setCategories).catch(() => {}); }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    await api.delete(`/api/v1/admin/products/${deleteId}`).catch(() => {});
    setDeleteId(null);
    load();
  };

  const getCategoryName = (id?: string) => categories.find((c) => c.id === id)?.name ?? '—';

  const products: Product[] = (data?.data ?? []) as unknown as Product[];
  const totalPages = data?.pages ?? 1;
  const total = data?.total ?? 0;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
    .reduce<(number | '...')[]>((acc, p, i, arr) => {
      if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push('...');
      acc.push(p);
      return acc;
    }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Produtos</h1>
          <p className="text-sm text-gray-400 mt-0.5">{total} produtos cadastrados</p>
        </div>
        <Link to="/admin/produtos/novo"
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors">
          <Plus size={16} /> Novo produto
        </Link>
      </div>

      <div className="mb-4 relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome ou SKU..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {products.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">Nenhum produto encontrado</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Produto</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">SKU</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Categoria</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Preço</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Estoque</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-gray-800">{p.name}</div>
                    {p.featured && <span className="text-[10px] text-primary font-medium">Destaque</span>}
                  </td>
                  <td className="px-5 py-3.5 text-gray-400 font-mono text-xs">{p.sku}</td>
                  <td className="px-5 py-3.5 text-gray-500">{getCategoryName(p.category_id)}</td>
                  <td className="px-5 py-3.5 text-gray-800">
                    {p.promotional_price ? (
                      <div>
                        <span className="text-green-600 font-medium">{formatBRL(p.promotional_price)}</span>
                        <span className="text-gray-400 line-through text-xs ml-1">{formatBRL(p.price)}</span>
                      </div>
                    ) : formatBRL(p.price)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs font-medium ${p.stock <= 5 ? 'text-red-500' : 'text-gray-700'}`}>{p.stock}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    {p.active
                      ? <span className="inline-flex items-center gap-1 text-xs text-green-600"><CheckCircle size={13} /> Ativo</span>
                      : <span className="inline-flex items-center gap-1 text-xs text-gray-400"><XCircle size={13} /> Inativo</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <Link to={`/admin/produtos/${p.id}`}
                        className="p-1.5 text-gray-400 hover:text-primary transition-colors rounded-lg hover:bg-primary/10">
                        <Pencil size={15} />
                      </Link>
                      <button onClick={() => setDeleteId(p.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50">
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

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button onClick={() => setPage((p) => p - 1)} disabled={page <= 1}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-primary hover:text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
            <ChevronLeft size={15} />
          </button>
          {pages.map((p, i) =>
            p === '...' ? (
              <span key={`e-${i}`} className="w-8 h-8 flex items-center justify-center text-gray-400 text-sm">…</span>
            ) : (
              <button key={p} onClick={() => setPage(p as number)}
                className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-colors ${
                  page === p ? 'bg-primary text-white' : 'border border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                }`}>
                {p}
              </button>
            )
          )}
          <button onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-primary hover:text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
            <ChevronRight size={15} />
          </button>
        </div>
      )}

      <ConfirmModal
        open={!!deleteId}
        message="Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
