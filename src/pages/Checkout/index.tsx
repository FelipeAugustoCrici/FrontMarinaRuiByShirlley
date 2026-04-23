import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronRight, MapPin, CreditCard, CheckCircle, Plus, Loader2, ArrowLeft } from 'lucide-react';
import { useCartContext } from '../../hooks/useCartContext';
import { useAuthContext } from '../../hooks/useAuthContext';
import { addressesService, type Address, type AddressForm } from '../../services/addresses';
import { ordersService, type PaymentMethod } from '../../services/orders';
import { formatBRL } from '../../hooks/useCurrency';

type Step = 'address' | 'payment' | 'confirm';

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; desc: string }[] = [
  { value: 'pix', label: 'Pix', desc: 'Aprovação imediata' },
  { value: 'credit_card', label: 'Cartão de crédito', desc: 'Em até 12x' },
  { value: 'boleto', label: 'Boleto bancário', desc: 'Vencimento em 3 dias úteis' },
];

const emptyForm: AddressForm = {
  zip_code: '', street: '', number: '', complement: '',
  neighborhood: '', city: '', state: '',
};

export default function Checkout() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthContext();
  const { items, total, clearCart } = useCartContext();

  const [step, setStep] = useState<Step>('address');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AddressForm>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (items.length === 0 && step !== 'confirm') { navigate('/'); return; }
    setLoading(true);
    addressesService.list()
      .then((list) => {
        setAddresses(list);
        const def = list.find((a) => a.is_default) ?? list[0];
        if (def) setSelectedAddress(def.id);
        if (list.length === 0) setShowForm(true);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const created = await addressesService.create(form);
      setAddresses((prev) => [...prev, created]);
      setSelectedAddress(created.id);
      setForm(emptyForm);
      setShowForm(false);
    } catch { }
    finally { setLoading(false); }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) return;
    setSubmitting(true);
    try {
      const order = await ordersService.create(selectedAddress, paymentMethod);
      await clearCart();
      setOrderId(order.id);
      setStep('confirm');
    } catch { }
    finally { setSubmitting(false); }
  };

  const stepIndex = { address: 0, payment: 1, confirm: 2 }[step];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb steps */}
      {step !== 'confirm' && (
        <div className="flex items-center gap-2 mb-8 text-sm">
          {(['address', 'payment'] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <button
                onClick={() => i < stepIndex && setStep(s)}
                className={`flex items-center gap-1.5 font-medium transition-colors ${
                  step === s ? 'text-primary' : i < stepIndex ? 'text-gray-500 hover:text-primary cursor-pointer' : 'text-gray-300 cursor-default'
                }`}
              >
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === s ? 'bg-primary text-white' : i < stepIndex ? 'bg-gray-200 text-gray-600' : 'bg-gray-100 text-gray-300'
                }`}>{i + 1}</span>
                {s === 'address' ? 'Endereço' : 'Pagamento'}
              </button>
              {i < 1 && <ChevronRight size={14} className="text-gray-300" />}
            </div>
          ))}
        </div>
      )}

      {step === 'confirm' ? (
        // Confirmação
        <div className="text-center py-16 flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle size={32} className="text-green-500" />
          </div>
          <h1 className="font-serif text-3xl text-gray-900">Pedido realizado!</h1>
          <p className="text-gray-500 max-w-sm">Seu pedido foi confirmado. Você receberá atualizações por e-mail.</p>
          <p className="text-xs text-gray-400 font-mono bg-gray-50 px-3 py-1.5 rounded-lg">#{orderId}</p>
          <div className="flex gap-3 mt-4">
            <Link to="/" className="px-6 py-2.5 rounded-full border border-gray-200 text-sm text-gray-600 hover:border-primary hover:text-primary transition-colors">
              Voltar à loja
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Coluna principal */}
          <div className="lg:col-span-2 space-y-6">

            {/* STEP: Endereço */}
            {step === 'address' && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center gap-2 mb-5">
                  <MapPin size={18} className="text-primary" />
                  <h2 className="font-serif text-xl text-gray-900">Endereço de entrega</h2>
                </div>

                {loading ? (
                  <div className="flex justify-center py-8"><Loader2 size={24} className="animate-spin text-primary" /></div>
                ) : (
                  <>
                    <div className="space-y-3 mb-4">
                      {addresses.map((addr) => (
                        <label key={addr.id} className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                          selectedAddress === addr.id ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
                        }`}>
                          <input type="radio" name="address" value={addr.id} checked={selectedAddress === addr.id}
                            onChange={() => setSelectedAddress(addr.id)} className="mt-0.5 accent-primary" />
                          <div className="text-sm">
                            <p className="font-medium text-gray-900">{addr.street}, {addr.number}{addr.complement ? ` - ${addr.complement}` : ''}</p>
                            <p className="text-gray-500">{addr.neighborhood} — {addr.city}/{addr.state}</p>
                            <p className="text-gray-400">{addr.zip_code}</p>
                          </div>
                        </label>
                      ))}
                    </div>

                    {!showForm ? (
                      <button onClick={() => setShowForm(true)}
                        className="flex items-center gap-1.5 text-sm text-primary font-medium hover:underline">
                        <Plus size={15} /> Adicionar novo endereço
                      </button>
                    ) : (
                      <form onSubmit={handleAddAddress} className="space-y-3 mt-4 border-t border-gray-100 pt-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Novo endereço</p>
                        <div className="grid grid-cols-2 gap-3">
                          <input required placeholder="CEP" value={form.zip_code} onChange={(e) => setForm({ ...form, zip_code: e.target.value })}
                            className="col-span-1 px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                          <input required placeholder="Estado (UF)" maxLength={2} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase() })}
                            className="col-span-1 px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                        </div>
                        <input required placeholder="Cidade" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                        <input required placeholder="Bairro" value={form.neighborhood} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                        <div className="grid grid-cols-3 gap-3">
                          <input required placeholder="Rua / Av." value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })}
                            className="col-span-2 px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                          <input required placeholder="Número" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })}
                            className="col-span-1 px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                        </div>
                        <input placeholder="Complemento (opcional)" value={form.complement} onChange={(e) => setForm({ ...form, complement: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                        <div className="flex gap-2 pt-1">
                          <button type="submit" disabled={loading}
                            className="px-5 py-2.5 bg-primary text-white text-sm font-medium rounded-full hover:bg-primary-dark transition-colors disabled:opacity-60">
                            Salvar endereço
                          </button>
                          {addresses.length > 0 && (
                            <button type="button" onClick={() => setShowForm(false)}
                              className="px-5 py-2.5 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                              Cancelar
                            </button>
                          )}
                        </div>
                      </form>
                    )}
                  </>
                )}

                {selectedAddress && !showForm && (
                  <button onClick={() => setStep('payment')}
                    className="mt-6 w-full py-3 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary-dark transition-colors flex items-center justify-center gap-2">
                    Continuar para pagamento <ChevronRight size={16} />
                  </button>
                )}
              </div>
            )}

            {/* STEP: Pagamento */}
            {step === 'payment' && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center gap-2 mb-5">
                  <CreditCard size={18} className="text-primary" />
                  <h2 className="font-serif text-xl text-gray-900">Forma de pagamento</h2>
                </div>

                <div className="space-y-3">
                  {PAYMENT_OPTIONS.map((opt) => (
                    <label key={opt.value} className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === opt.value ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                      <input type="radio" name="payment" value={opt.value} checked={paymentMethod === opt.value}
                        onChange={() => setPaymentMethod(opt.value)} className="accent-primary" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                        <p className="text-xs text-gray-400">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep('address')}
                    className="flex items-center gap-1.5 px-5 py-3 rounded-full border border-gray-200 text-sm text-gray-600 hover:border-primary hover:text-primary transition-colors">
                    <ArrowLeft size={15} /> Voltar
                  </button>
                  <button onClick={handlePlaceOrder} disabled={submitting}
                    className="flex-1 py-3 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                    {submitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                    Confirmar pedido
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Resumo */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-24">
              <h3 className="font-serif text-lg text-gray-900 mb-4">Resumo</h3>
              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100">
                      {item.image
                        ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full bg-gray-100" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">{item.name}</p>
                      <p className="text-xs text-gray-400">x{item.quantity}</p>
                    </div>
                    <p className="text-xs font-semibold text-gray-900 flex-shrink-0">{formatBRL(item.unit_price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-3 space-y-1.5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span><span>{formatBRL(total)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Frete</span><span className="text-green-600 font-medium">A calcular</span>
                </div>
                <div className="flex justify-between text-base font-semibold text-gray-900 pt-1">
                  <span>Total</span><span>{formatBRL(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
