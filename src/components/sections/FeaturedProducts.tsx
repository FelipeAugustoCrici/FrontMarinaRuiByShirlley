import { Link } from 'react-router-dom';
import ProductCard, { type ApiProduct } from '../product/ProductCard';
import Button from '../ui/Button';
import { useFeaturedProducts } from '../../hooks/useProducts';

export default function FeaturedProducts() {
  const { data, isLoading } = useFeaturedProducts();
  const products: ApiProduct[] = data?.data ?? [];

  if (isLoading) return (
    <section className="py-20 bg-gray-50/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
              <div className="aspect-square bg-gray-100" />
              <div className="p-4 space-y-2">
                <div className="h-3 bg-gray-100 rounded w-1/3" />
                <div className="h-4 bg-gray-100 rounded w-2/3" />
                <div className="h-4 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  if (products.length === 0) return null;

  return (
    <section className="py-20 bg-gray-50/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">Seleção Especial</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-gray-900">Produtos em Destaque</h2>
          </div>
          <Link to="/produtos">
            <Button variant="outline" size="sm">Ver Todos</Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
