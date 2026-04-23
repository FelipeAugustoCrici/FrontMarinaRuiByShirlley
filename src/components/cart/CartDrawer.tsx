import { X, ShoppingBag, Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartContext } from '../../hooks/useCartContext';
import { formatBRL } from '../../hooks/useCurrency';

export default function CartDrawer() {
  const { items, count, total, isOpen, closeCart, removeItem, updateQuantity } = useCartContext();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-50 transition-opacity"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} className="text-primary" />
            <span className="font-serif text-lg text-gray-900">Sacola</span>
            {count > 0 && (
              <span className="bg-primary text-white text-xs font-semibold px-2 py-0.5 rounded-full">{count}</span>
            )}
          </div>
          <button onClick={closeCart} className="p-1.5 text-gray-400 hover:text-gray-700 transition-colors rounded-lg hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                <ShoppingBag size={28} className="text-gray-300" />
              </div>
              <div>
                <p className="text-gray-500 font-medium">Sua sacola está vazia</p>
                <p className="text-gray-400 text-sm mt-1">Adicione produtos para continuar</p>
              </div>
              <button
                onClick={closeCart}
                className="mt-2 text-sm text-primary font-medium hover:underline"
              >
                Continuar comprando
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-3">
                {/* Imagem */}
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag size={20} className="text-gray-200" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                  <p className="text-sm text-primary font-semibold mt-0.5">{formatBRL(item.unit_price)}</p>

                  {/* Quantidade */}
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-6 h-6 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-primary hover:text-primary transition-colors"
                    >
                      <Minus size={11} />
                    </button>
                    <span className="text-sm font-medium w-5 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-6 h-6 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-primary hover:text-primary transition-colors"
                    >
                      <Plus size={11} />
                    </button>
                  </div>
                </div>

                {/* Remover */}
                <button
                  onClick={() => removeItem(item.id)}
                  className="p-1.5 text-gray-300 hover:text-red-400 transition-colors self-start"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-5 py-4 border-t border-gray-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Subtotal</span>
              <span className="font-semibold text-gray-900">{formatBRL(total)}</span>
            </div>
            <p className="text-xs text-gray-400">Frete calculado no checkout</p>
            <Link
              to="/checkout"
              onClick={closeCart}
              className="block w-full py-3 bg-primary text-white text-sm font-semibold text-center rounded-full hover:bg-primary-dark transition-colors"
            >
              Finalizar compra
            </Link>
            <button
              onClick={closeCart}
              className="block w-full py-2.5 text-sm text-gray-500 text-center hover:text-gray-700 transition-colors"
            >
              Continuar comprando
            </button>
          </div>
        )}
      </div>
    </>
  );
}
