import { ShoppingBag } from 'lucide-react';
import Badge from '../ui/Badge';
import { formatBRL } from '../../hooks/useCurrency';
import { useCartContext } from '../../hooks/useCartContext';

interface ProductImage {
  id: string;
  url: string;
  alt: string;
  is_primary: boolean;
}

export interface ApiProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  promotional_price?: number;
  category_id?: string;
  images?: ProductImage[];
  featured?: boolean;
}

interface Props {
  product: ApiProduct;
  categoryName?: string;
}

export default function ProductCard({ product, categoryName }: Props) {
  const primaryImage = product.images?.find((i) => i.is_primary) ?? product.images?.[0];
  const { addItem } = useCartContext();

  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
      <div className="relative overflow-hidden aspect-square bg-gray-50">
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.alt || product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-200">
            <ShoppingBag size={40} />
          </div>
        )}
        {product.promotional_price && (
          <div className="absolute top-3 left-3">
            <Badge label="Promoção" />
          </div>
        )}
        {product.featured && !product.promotional_price && (
          <div className="absolute top-3 left-3">
            <Badge label="Destaque" />
          </div>
        )}
      </div>
      <div className="p-4">
        {categoryName && <p className="text-xs text-primary font-medium uppercase tracking-wider mb-1">{categoryName}</p>}
        <h3 className="font-serif text-gray-900 font-medium text-base mb-2 leading-snug">{product.name}</h3>
        <div className="flex items-center justify-between mt-3">
          <div>
            {product.promotional_price ? (
              <div>
                <span className="text-lg font-semibold text-gray-900">{formatBRL(product.promotional_price)}</span>
                <span className="text-xs text-gray-400 line-through ml-1.5">{formatBRL(product.price)}</span>
              </div>
            ) : (
              <span className="text-lg font-semibold text-gray-900">{formatBRL(product.price)}</span>
            )}
          </div>
          <button
            onClick={() => addItem(product)}
            className="flex items-center gap-1.5 bg-primary text-white text-xs font-medium px-3 py-2 rounded-full hover:bg-primary-dark transition-colors"
            aria-label={`Adicionar ${product.name} ao carrinho`}
          >
            <ShoppingBag size={13} />
            Adicionar
          </button>
        </div>
      </div>
    </div>
  );
}
