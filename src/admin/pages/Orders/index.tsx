import { useEffect, useState } from 'react';
import { X, ChevronDown, MapPin, User, Plus, Trash2, Search, Pencil } from 'lucide-react';
import { api } from '../../../services/api';
import { formatBRL, maskBRL, parseBRL } from '../../../hooks/useCurrency';
import type { Product } from '../../types';

interface OrderItem {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface OrderAddress {
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  zip_code: string;
}

interface Order {
  id: string;
  status: string;
  payment_status: string;
  payment_method: string;
  subtotal: number;
  shipping_cost: number;
  total: number;
  amount_paid: number;
  customer_name: string;
  customer_email: string;
  address: OrderAddress;
  items: OrderItem[];
  created_at: string;
}

interface Customer {
  id: string;
  name: string;
  email: string;
}

interface Address {
  id: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  zip_code: string;
}

interface NewOrderItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending:   { label: 'Pendente',  color: 'bg-yellow-50 text-yellow-600' },
  paid:      { label: 'Pago',      color: 'bg-blue-50 text-blue-600' },
  shipped:   { label: 'Enviado',   color: 'bg-purple-50 text-purple-600' },
  delivered: { label: 'Entregue',  color: 'bg-green-50 text-green-600' },
  canceled:  { label: 'Cancelado', color: 'bg-red-50 text-red-500' },
};

const PAYMENT_LABELS: Record<string, string> = {
  pix: 'Pix', credit_card: 'Cartão de crédito', boleto: 'Boleto',
};

const STATUS_OPTIONS = ['pending', 'paid', 'shipped', 'delivered', 'canceled'];

const StatusBadge = ({ status }: { status: string }) => {
  const s = STATUS_LABELS[status] ?? { label: status, color: 'bg-gray-100 text-gray-500' };
  return <span className={`inline-flex items-center text-xs px-2.5 py-0.5 rounded-full font-medium ${s.color}`}>{s.label}</span>;
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);
  const [editingAmountPaid, setEditingAmountPaid] = useState(false);
  const [amountPaidInput, setAmountPaidInput] = useState('');

  // create order modal
  const [createModal, setCreateModal] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [orderItems, setOrderItems] = useState<NewOrderItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('pix');
  const [shippingCost, setShippingCost] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  const load = () => api.get<Order[]>('/api/v1/admin/orders').then(setOrders).catch(() => {});
  useEffect(() => { load(); }, []);

  const filtered = filter ? orders.filter((o) => o.status === filter) : orders;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const handleStatusUpdate = async (orderId: string, status: string) => {
    setUpdating(true);
    try {
      await api.patch(`/api/v1/admin/orders/${orderId}/status`, { status });
      await load();
      setSelected((prev) => prev?.id === orderId ? { ...prev, status } : prev);
    } catch {}
    finally { setUpdating(false); }
  };

  const openAmountPaidEdit = () => {
    setAmountPaidInput(maskBRL(String(Math.round((selected?.amount_paid ?? 0) * 100))));
    setEditingAmountPaid(true);
  };

  const handleAmountPaidSave = async () => {
    if (!selected) return;
    setUpdating(true);
    try {
      const amount = parseBRL(amountPaidInput);
      await api.patch(`/api/v1/admin/orders/${selected.id}/amount-paid`, { amount_paid: amount });
      await load();
      setSelected((prev) => prev ? { ...prev, amount_paid: amount } : prev);
      setEditingAmountPaid(false);
    } catch {}
    finally { setUpdating(false); }
  };

  const openCreateModal = async () => {
    setCreateError('');
    setOrderItems([]);
    setSelectedCustomer(null);
    setSelectedAddressId('');
    setCustomerSearch('');
    setProductSearch('');
    setPaymentMethod('pix');
    setShippingCost('');
    setCreateModal(true);
    const [c, p] = await Promise.all([
      api.get<Customer[]>('/api/v1/admin/users').catch(() => []),
      api.get<{ data: Product[] }>('/api/v1/products').then((r: any) => r.data ?? r).catch(() => []),
    ]);
    setCustomers(c as Customer[]);
    setProducts(p as Product[]);
  };

  const selectCustomer = async (c: Customer) => {
    setSelectedCustomer(c);
    setSelectedAddressId('');
    const addrs = await api.get<Address[]>(`/api/v1/admin/users/${c.id}/addresses`).catch(() => []);
    setAddresses(addrs as Address[]);
  };

  const addItem = (product: Product) => {
    setOrderItems((prev) => {
      const existing = prev.find((i) => i.product_id === product.id);
      if (existing) {
        return prev.map((i) => i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      const price = (product as any).promotional_price || product.price;
      return [...prev, { product_id: product.id, product_name: product.name, quantity: 1, unit_price: price }];
    });
    setProductSearch('');
  };

  const removeItem = (productId: string) =>
    setOrderItems((prev) => prev.filter((i) => i.product_id !== productId));

  const updateQty = (productId: string, qty: number) => {
    if (qty < 1) return;
    setOrderItems((prev) => prev.map((i) => i.product_id === productId ? { ...i, quantity: qty } : i));
  };

  const subtotal = orderItems.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const total = subtotal + parseBRL(shippingCost);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return setCreateError('Selecione um cliente.');
    if (orderItems.length === 0) return setCreateError('Adicione ao menos um produto.');
    setCreateError('');
    setCreateLoading(true);
    try {
      await api.post('/api/v1/admin/orders', {
        user_id: selectedCustomer.id,
        address_id: selectedAddressId || undefined,
        payment_method: paymentMethod,
        shipping_cost: parseBRL(shippingCost),
        items: orderItems.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
        })),
      });
      setCreateModal(false);
      load();
    } catch (err: any) {
      setCreateError(err.message);
    } finally {
      setCreateLoading(false);
    }
  };

  const filteredCustomers = customers.filter(
    (c) => c.name.toLowerCase().includes(customerSearch.toLowerCase()) || c.email.toLowerCase().includes(customerSearch.toLowerCase())
  ).slice(0, 6);

  const filteredProducts = productSearch
    ? products.filter((p) => p.name.toLowerCase().includes(productSearch.toLowerCase())).slice(0, 6)
    : [];


  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Pedidos</h1>
          <p className="text-sm text-gray-400 mt-0.5">{orders.length} pedidos no total</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setFilter('')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${!filter ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
              Todos
            </button>
            {STATUS_OPTIONS.map((s) => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === s ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                {STATUS_LABELS[s]?.label}
              </button>
            ))}
          </div>
          <button onClick={openCreateModal}
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors">
            <Plus size={15} /> Novo pedido
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">Nenhum pedido encontrado</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Pedido</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Cliente</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Data</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Itens</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Total</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Pagamento</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-500">#{o.id.slice(0, 8).toUpperCase()}</td>
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-medium text-gray-800">{o.customer_name || '—'}</p>
                    <p className="text-xs text-gray-400">{o.customer_email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500 text-xs">{formatDate(o.created_at)}</td>
                  <td className="px-5 py-3.5 text-gray-700">{o.items?.length ?? 0} {o.items?.length === 1 ? 'item' : 'itens'}</td>
                  <td className="px-5 py-3.5 font-medium text-gray-800">{formatBRL(o.total)}</td>
                  <td className="px-5 py-3.5 text-gray-500">{PAYMENT_LABELS[o.payment_method] ?? o.payment_method}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={o.status} /></td>
                  <td className="px-5 py-3.5">
                    <button onClick={() => setSelected(o)} className="text-xs text-primary hover:underline">Ver detalhes</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal detalhes */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-serif text-lg text-gray-900">Pedido #{selected.id.slice(0, 8).toUpperCase()}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{formatDate(selected.created_at)}</p>
              </div>
              <button onClick={() => { setSelected(null); setEditingAmountPaid(false); }} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>

            <div className="flex items-start gap-2 mb-4 p-3 bg-gray-50 rounded-xl">
              <User size={15} className="text-primary mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-gray-900">{selected.customer_name || '—'}</p>
                <p className="text-gray-400 text-xs">{selected.customer_email}</p>
              </div>
            </div>

            {selected.address?.street && (
              <div className="flex items-start gap-2 mb-5 p-3 bg-gray-50 rounded-xl">
                <MapPin size={15} className="text-primary mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-gray-900">
                    {selected.address.street}, {selected.address.number}
                    {selected.address.complement ? ` — ${selected.address.complement}` : ''}
                  </p>
                  <p className="text-gray-500 text-xs">{selected.address.neighborhood} · {selected.address.city}/{selected.address.state}</p>
                  <p className="text-gray-400 text-xs">{selected.address.zip_code}</p>
                </div>
              </div>
            )}

            <div className="mb-5">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Produtos</p>
              <div className="space-y-2">
                {selected.items?.map((item) => (
                  <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-50 text-sm">
                    <div>
                      <p className="text-gray-800 font-medium">{item.product_name || '—'}</p>
                      <p className="text-xs text-gray-400">{item.quantity}x · {formatBRL(item.unit_price)} cada</p>
                    </div>
                    <span className="text-gray-800 font-semibold">{formatBRL(item.total_price)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 text-sm mb-5">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span><span>{formatBRL(selected.subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Frete</span><span>{formatBRL(selected.shipping_cost)}</span>
              </div>
              <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span><span>{formatBRL(selected.total)}</span>
              </div>
            </div>

            <div className="flex justify-between text-sm mb-5 py-3 border-y border-gray-50">
              <span className="text-gray-400">Pagamento</span>
              <span className="text-gray-700">{PAYMENT_LABELS[selected.payment_method] ?? selected.payment_method}</span>
            </div>

            {/* Valor pago */}
            {(selected.payment_method === 'pix' || selected.payment_method === 'boleto') && (
            <div className="mb-5 p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Valor pago</span>
                {!editingAmountPaid && (
                  <button onClick={openAmountPaidEdit} className="text-gray-400 hover:text-primary transition-colors">
                    <Pencil size={13} />
                  </button>
                )}
              </div>
              {editingAmountPaid ? (
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={amountPaidInput}
                    onChange={(e) => setAmountPaidInput(maskBRL(e.target.value))}
                    placeholder="R$ 0,00"
                    className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    autoFocus
                  />
                  <button onClick={handleAmountPaidSave} disabled={updating}
                    className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-60">
                    Salvar
                  </button>
                  <button onClick={() => setEditingAmountPaid(false)}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-500 hover:bg-gray-50 transition-colors">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex items-end justify-between mt-1">
                  <span className="text-lg font-semibold text-gray-900">{formatBRL(selected.amount_paid ?? 0)}</span>
                  {selected.total > 0 && (
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      (selected.amount_paid ?? 0) >= selected.total
                        ? 'bg-green-50 text-green-600'
                        : (selected.amount_paid ?? 0) > 0
                          ? 'bg-yellow-50 text-yellow-600'
                          : 'bg-red-50 text-red-500'
                    }`}>
                      {(selected.amount_paid ?? 0) >= selected.total
                        ? 'Quitado'
                        : `Falta ${formatBRL(selected.total - (selected.amount_paid ?? 0))}`}
                    </span>
                  )}
                </div>
              )}
            </div>
            )}

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Atualizar status</p>
              <div className="relative">
                <select value={selected.status} onChange={(e) => handleStatusUpdate(selected.id, e.target.value)}
                  disabled={updating}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 bg-white appearance-none disabled:opacity-60">
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]?.label}</option>
                  ))}
                </select>
                <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal criar pedido */}
      {createModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-lg text-gray-900">Novo pedido</h2>
              <button onClick={() => setCreateModal(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>

            {createError && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{createError}</div>}

            <form onSubmit={handleCreate} className="space-y-5">
              {/* Cliente */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Cliente</label>
                {selectedCustomer ? (
                  <div className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-primary/40 bg-primary/5">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{selectedCustomer.name}</p>
                      <p className="text-xs text-gray-400">{selectedCustomer.email}</p>
                    </div>
                    <button type="button" onClick={() => { setSelectedCustomer(null); setAddresses([]); setSelectedAddressId(''); }}
                      className="text-gray-400 hover:text-gray-600"><X size={14} /></button>
                  </div>
                ) : (
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Buscar cliente por nome ou e-mail..."
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                    {customerSearch && filteredCustomers.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden">
                        {filteredCustomers.map((c) => (
                          <button key={c.id} type="button" onClick={() => selectCustomer(c)}
                            className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors">
                            <p className="text-sm font-medium text-gray-800">{c.name}</p>
                            <p className="text-xs text-gray-400">{c.email}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Endereço */}
              {selectedCustomer && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Endereço de entrega (opcional)</label>
                  {addresses.length === 0 ? (
                    <p className="text-xs text-gray-400 px-3 py-2 bg-gray-50 rounded-xl">Nenhum endereço cadastrado para este cliente.</p>
                  ) : (
                    <div className="relative">
                      <select value={selectedAddressId} onChange={(e) => setSelectedAddressId(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 bg-white appearance-none">
                        <option value="">Sem endereço</option>
                        {addresses.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.street}, {a.number} — {a.city}/{a.state}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  )}
                </div>
              )}

              {/* Produtos */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Produtos</label>
                <div className="relative mb-2">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={productSearch} onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Buscar produto..."
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                  {filteredProducts.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden">
                      {filteredProducts.map((p) => (
                        <button key={p.id} type="button" onClick={() => addItem(p)}
                          className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors flex justify-between items-center">
                          <span className="text-sm text-gray-800">{p.name}</span>
                          <span className="text-xs text-gray-400">{formatBRL((p as any).promotional_price || p.price)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {orderItems.length > 0 && (
                  <div className="space-y-2">
                    {orderItems.map((item) => (
                      <div key={item.product_id} className="flex items-center gap-3 py-2 border-b border-gray-50">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-800 truncate">{item.product_name}</p>
                          <p className="text-xs text-gray-400">{formatBRL(item.unit_price)} cada</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => updateQty(item.product_id, item.quantity - 1)}
                            className="w-6 h-6 rounded-full border border-gray-200 text-gray-500 text-xs hover:bg-gray-50 flex items-center justify-center">−</button>
                          <span className="text-sm w-5 text-center">{item.quantity}</span>
                          <button type="button" onClick={() => updateQty(item.product_id, item.quantity + 1)}
                            className="w-6 h-6 rounded-full border border-gray-200 text-gray-500 text-xs hover:bg-gray-50 flex items-center justify-center">+</button>
                        </div>
                        <span className="text-sm font-medium text-gray-700 w-20 text-right">{formatBRL(item.unit_price * item.quantity)}</span>
                        <button type="button" onClick={() => removeItem(item.product_id)} className="text-gray-300 hover:text-red-400">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Frete e pagamento */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Frete</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={shippingCost}
                    onChange={(e) => setShippingCost(maskBRL(e.target.value))}
                    placeholder="R$ 0,00"
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Pagamento</label>
                  <div className="relative">
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 bg-white appearance-none">
                      <option value="pix">Pix</option>
                      <option value="credit_card">Cartão de crédito</option>
                      <option value="boleto">Boleto</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Resumo */}
              {orderItems.length > 0 && (
                <div className="bg-gray-50 rounded-xl px-4 py-3 space-y-1 text-sm">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span><span>{formatBRL(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Frete</span><span>{formatBRL(parseBRL(shippingCost))}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-gray-900 pt-1 border-t border-gray-200">
                    <span>Total</span><span>{formatBRL(total)}</span>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setCreateModal(false)}
                  className="flex-1 py-2.5 rounded-full border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={createLoading}
                  className="flex-1 py-2.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-60">
                  {createLoading ? 'Criando...' : 'Criar pedido'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
