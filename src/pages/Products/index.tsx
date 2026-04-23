import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import ProductCard from '../../components/product/ProductCard';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';

const LIMIT = 12;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('categoria') ?? '';
  const currentPage = parseInt(searchParams.get('page') ?? '1', 10);

  const [searchInput, setSearchInput] = useState(searchParams.get('busca') ?? '');
  const [search, setSearch] = useState(searchParams.get('busca') ?? '');

  const { data: categoriesData } = useCategories();
  const categories = categoriesData ?? [];
  const activeCat = categories.find((c) => c.slug === activeCategory);

  const { data, isFetching } = useProducts({
    category_id: activeCat?.id,
    search: search || undefined,
    page: currentPage,
    limit: LIMIT,
  });

  const products = data?.data ?? [];
  const totalPages = data?.pages ?? 1;
  const total = data?.total ?? 0;

  // debounce da busca
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (searchInput) next.set('busca', searchInput); else next.delete('busca');
        next.delete('page');
        return next;
      });
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const setCategory = (slug: string) => {
    setSearchParams(slug ? { categoria: slug } : {});
    setSearchInput('');
    setSearch('');
  };

  const setPage = (p: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(p));
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
        <div>
          <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">Catálogo</p>
          <h1 className="font-serif text-4xl text-gray-900">
            {activeCategory ? (activeCat?.name ?? 'Produtos') : 'Todos os Produtos'}
          </h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <SlidersHorizontal size={15} className="text-primary" />
          {total} {total === 1 ? 'peça' : 'peças'}
        </div>
      </div>

      {/* Busca */}
      <div className="relative mb-6 max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Buscar produtos..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>

      {/* Filtros por categoria */}
      <div className="flex flex-wrap gap-2 mb-10">
        <button
          onClick={() => setCategory('')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
            !activeCategory
              ? 'bg-primary text-white border-primary shadow-sm'
              : 'bg-white text-gray-500 border-gray-200 hover:border-primary hover:text-primary'
          }`}
        >
          Todos
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            onClick={() => setCategory(cat.slug)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
              activeCategory === cat.slug
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'bg-white text-gray-500 border-gray-200 hover:border-primary hover:text-primary'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid */}
      {isFetching ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: LIMIT }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-gray-100 animate-pulse h-80" />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-gray-400 text-lg mb-4">Nenhuma peça encontrada.</p>
          <Link to="/produtos" className="text-primary font-medium hover:underline text-sm">Ver todos os produtos</Link>
        </div>
      )}

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12">
          <button
            onClick={() => setPage(currentPage - 1)}
            disabled={currentPage <= 1}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-primary hover:text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
            .reduce<(number | '...')[]>((acc, p, i, arr) => {
              if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push('...');
              acc.push(p);
              return acc;
            }, [])
            .map((p, i) =>
              p === '...' ? (
                <span key={`ellipsis-${i}`} className="w-9 h-9 flex items-center justify-center text-gray-400 text-sm">…</span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p as number)}
                  className={`w-9 h-9 flex items-center justify-center rounded-full text-sm font-medium transition-colors ${
                    currentPage === p
                      ? 'bg-primary text-white'
                      : 'border border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                  }`}
                >
                  {p}
                </button>
              )
            )}

          <button
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-primary hover:text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
