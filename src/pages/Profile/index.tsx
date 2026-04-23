import { useEffect, useState } from 'react';
import { User, Lock, MapPin, ShoppingBag, Plus, Trash2, Star, X, ChevronDown, Eye, EyeOff } from 'lucide-react';
import { useAuthContext } from '../../hooks/useAuthContext';
import { api } from '../../services/api';
import { addressesService, type Address, type AddressForm } from '../../services/addresses';
import { ordersService, type Order } from '../../services/orders';
import { formatBRL } from '../../hooks/useCurrency';

type Tab = 'profile' | 'password' | 'addresses' | 'orders';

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

const emptyAddress: AddressForm = {
  zip_code: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '',
};

export default function Profile() {
  const { user, login, getToken } = useAuthContext();
  const [tab, setTab] = useState<Tab>('profile');

  // --- Dados pessoais ---
  const [profileForm, setProfileForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');

  // --- Senha ---
  const [pwForm, setPwForm] = useState({ new_password: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');
  const [showPw, setShowPw] = useState(false);

  // --- Endereços ---
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addrModal, setAddrModal] = useState(false);
  const [addrForm, setAddrForm] = useState<AddressForm>(emptyAddress);
  const [addrLoading, setAddrLoading] = useState(false);
  const [addrError, setAddrError] = useState('');
  const [zipLoading, setZipLoading] = useState(false);

  // --- Pedidos ---
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // --- Avaliação ---
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewedOrders, setReviewedOrders] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (tab === 'addresses') addressesService.list().then(setAddresses).catch(() => {});
    if (tab === 'orders') {
      ordersService.list().then(async (list) => {
        setOrders(list);
        // verificar quais pedidos entregues já foram avaliados
        const delivered = list.filter((o) => o.status === 'delivered');
        const reviewed = new Set<string>();
        await Promise.all(delivered.map(async (o) => {
          try {
            await api.get(`/api/v1/reviews/order/${o.id}`);
            reviewed.add(o.id);
          } catch {}
        }));
        setReviewedOrders(reviewed);
      }).catch(() => {});
    }
  }, [tab]);

  // Dados pessoais
  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(''); setProfileMsg('');
    setProfileLoading(true);
    try {
      const updated = await api.put<any>('/api/v1/users/profile', profileForm);
      login(getToken()!, { ...user!, ...updated });
      setProfileMsg('Dados atualizados com sucesso.');
    } catch (err: any) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  // Senha
  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(''); setPwMsg('');
    if (pwForm.new_password !== pwForm.confirm) return setPwError('As senhas não coincidem.');
    if (pwForm.new_password.length < 6) return setPwError('Mínimo de 6 caracteres.');
    setPwLoading(true);
    try {
      await api.patch('/api/v1/users/change-password', { new_password: pwForm.new_password });
      setPwMsg('Senha alterada com sucesso.');
      setPwForm({ new_password: '', confirm: '' });
    } catch (err: any) {
      setPwError(err.message);
    } finally {
      setPwLoading(false);
    }
  };

  // CEP autofill
  const fetchZip = async (zip: string) => {
    const clean = zip.replace(/\D/g, '');
    if (clean.length !== 8) return;
    setZipLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setAddrForm((f) => ({
          ...f,
          street: data.logradouro || f.street,
          neighborhood: data.bairro || f.neighborhood,
          city: data.localidade || f.city,
          state: data.uf || f.state,
        }));
      }
    } catch {}
    finally { setZipLoading(false); }
  };

  // Endereços
  const handleAddrSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError('');
    setAddrLoading(true);
    try {
      await addressesService.create(addrForm);
      const list = await addressesService.list();
      setAddresses(list);
      setAddrModal(false);
      setAddrForm(emptyAddress);
    } catch (err: any) {
      setAddrError(err.message);
    } finally {
      setAddrLoading(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    await addressesService.setDefault(id).catch(() => {});
    addressesService.list().then(setAddresses).catch(() => {});
  };

  const handleDeleteAddr = async (id: string) => {
    await addressesService.delete(id).catch(() => {});
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

  const openReview = (order: Order) => {
    setReviewOrder(order);
    setReviewRating(5);
    setReviewComment('');
    setReviewError('');
    setReviewModal(true);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrder) return;
    setReviewError('');
    setReviewLoading(true);
    try {
      await api.post('/api/v1/reviews', {
        order_id: reviewOrder.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewedOrders((prev) => new Set([...prev, reviewOrder.id]));
      setReviewModal(false);
    } catch (err: any) {
      setReviewError(err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'profile',   label: 'Dados pessoais', icon: <User size={16} /> },
    { key: 'password',  label: 'Senha',           icon: <Lock size={16} /> },
    { key: 'addresses', label: 'Endereços',        icon: <MapPin size={16} /> },
    { key: 'orders',    label: 'Meus pedidos',     icon: <ShoppingBag size={16} /> },
  ];


  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold shrink-0">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="font-serif text-2xl text-gray-900">{user?.name}</h1>
          <p className="text-sm text-gray-400">{user?.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-2xl p-1 mb-8 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors flex-1 justify-center ${
              tab === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* Dados pessoais */}
      {tab === 'profile' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-serif text-lg text-gray-900 mb-5">Dados pessoais</h2>
          {profileMsg && <div className="bg-green-50 text-green-700 text-sm rounded-xl px-4 py-3 mb-4">{profileMsg}</div>}
          {profileError && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{profileError}</div>}
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nome completo</label>
              <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">E-mail</label>
              <input type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Telefone / WhatsApp</label>
              <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="(48) 99999-9999"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
            </div>
            <button type="submit" disabled={profileLoading}
              className="w-full py-2.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-60">
              {profileLoading ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </form>
        </div>
      )}

      {/* Senha */}
      {tab === 'password' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-serif text-lg text-gray-900 mb-5">Alterar senha</h2>
          {pwMsg && <div className="bg-green-50 text-green-700 text-sm rounded-xl px-4 py-3 mb-4">{pwMsg}</div>}
          {pwError && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{pwError}</div>}
          <form onSubmit={handlePasswordSave} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nova senha</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} value={pwForm.new_password}
                  onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                  required placeholder="Mínimo 6 caracteres"
                  className="w-full px-3 py-2.5 pr-10 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Confirmar nova senha</label>
              <input type={showPw ? 'text' : 'password'} value={pwForm.confirm}
                onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
                required placeholder="Repita a senha"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
            </div>
            <button type="submit" disabled={pwLoading}
              className="w-full py-2.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-60">
              {pwLoading ? 'Salvando...' : 'Alterar senha'}
            </button>
          </form>
        </div>
      )}

      {/* Endereços */}
      {tab === 'addresses' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg text-gray-900">Endereços</h2>
            <button onClick={() => { setAddrForm(emptyAddress); setAddrError(''); setAddrModal(true); }}
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors">
              <Plus size={15} /> Novo endereço
            </button>
          </div>

          {addresses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 py-14 text-center text-gray-400 text-sm">
              Nenhum endereço cadastrado
            </div>
          ) : (
            addresses.map((a) => (
              <div key={a.id} className={`bg-white rounded-2xl border p-4 flex items-start justify-between gap-3 ${a.is_default ? 'border-primary/40' : 'border-gray-100'}`}>
                <div className="flex items-start gap-3">
                  <MapPin size={16} className={`mt-0.5 shrink-0 ${a.is_default ? 'text-primary' : 'text-gray-400'}`} />
                  <div className="text-sm">
                    <p className="font-medium text-gray-800">{a.street}, {a.number}{a.complement ? ` — ${a.complement}` : ''}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{a.neighborhood} · {a.city}/{a.state} · {a.zip_code}</p>
                    {a.is_default && (
                      <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                        <Star size={9} /> Padrão
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!a.is_default && (
                    <button onClick={() => handleSetDefault(a.id)}
                      className="text-xs text-gray-400 hover:text-primary transition-colors">
                      Definir padrão
                    </button>
                  )}
                  <button onClick={() => handleDeleteAddr(a.id)} className="text-gray-300 hover:text-red-400 transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Pedidos */}
      {tab === 'orders' && (
        <div className="space-y-3">
          <h2 className="font-serif text-lg text-gray-900">Meus pedidos</h2>
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 py-14 text-center text-gray-400 text-sm">
              Nenhum pedido encontrado
            </div>
          ) : (
            orders.map((o) => {
              const s = STATUS_LABELS[o.status] ?? { label: o.status, color: 'bg-gray-100 text-gray-500' };
              const isDelivered = o.status === 'delivered';
              const alreadyReviewed = reviewedOrders.has(o.id);
              return (
                <div key={o.id} className="bg-white rounded-2xl border border-gray-100 p-4">
                  <button onClick={() => setSelectedOrder(o)} className="w-full text-left">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs text-gray-400">#{o.id.slice(0, 8).toUpperCase()}</span>
                      <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${s.color}`}>{s.label}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">{formatDate(o.created_at)} · {o.items?.length ?? 0} {o.items?.length === 1 ? 'item' : 'itens'}</span>
                      <span className="font-semibold text-gray-900">{formatBRL(o.total)}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{PAYMENT_LABELS[o.payment_method] ?? o.payment_method}</p>
                  </button>
                  {isDelivered && (
                    <div className="mt-3 pt-3 border-t border-gray-50">
                      {alreadyReviewed ? (
                        <p className="text-xs text-green-600 flex items-center gap-1">
                          <Star size={12} className="fill-green-500 text-green-500" /> Avaliação enviada
                        </p>
                      ) : (
                        <button onClick={() => openReview(o)}
                          className="flex items-center gap-1.5 text-xs text-primary font-medium hover:underline">
                          <Star size={13} /> Avaliar pedido
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Modal novo endereço */}
      {addrModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-lg text-gray-900">Novo endereço</h2>
              <button onClick={() => setAddrModal(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>
            {addrError && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{addrError}</div>}
            <form onSubmit={handleAddrSave} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">CEP</label>
                <input value={addrForm.zip_code}
                  onChange={(e) => { setAddrForm({ ...addrForm, zip_code: e.target.value }); fetchZip(e.target.value); }}
                  placeholder="00000-000" required
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                {zipLoading && <p className="text-xs text-gray-400 mt-1">Buscando CEP...</p>}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Rua</label>
                  <input value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                    required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Número</label>
                  <input value={addrForm.number} onChange={(e) => setAddrForm({ ...addrForm, number: e.target.value })}
                    required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Complemento</label>
                <input value={addrForm.complement} onChange={(e) => setAddrForm({ ...addrForm, complement: e.target.value })}
                  placeholder="Apto, bloco..."
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Bairro</label>
                <input value={addrForm.neighborhood} onChange={(e) => setAddrForm({ ...addrForm, neighborhood: e.target.value })}
                  required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Cidade</label>
                  <input value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Estado</label>
                  <div className="relative">
                    <select value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                      required className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 bg-white appearance-none">
                      <option value="">UF</option>
                      {['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map((uf) => (
                        <option key={uf} value={uf}>{uf}</option>
                      ))}
                    </select>
                    <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setAddrModal(false)}
                  className="flex-1 py-2.5 rounded-full border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={addrLoading}
                  className="flex-1 py-2.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-60">
                  {addrLoading ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal avaliação */}
      {reviewModal && reviewOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-lg text-gray-900">Avaliar pedido</h2>
              <button onClick={() => setReviewModal(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>
            <p className="text-sm text-gray-500 mb-5">Pedido #{reviewOrder.id.slice(0, 8).toUpperCase()}</p>

            {reviewError && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{reviewError}</div>}

            <form onSubmit={handleReviewSubmit} className="space-y-5">
              {/* Estrelas */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">Sua nota</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button" onClick={() => setReviewRating(star)}
                      className="transition-transform hover:scale-110">
                      <Star size={28}
                        className={star <= reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200 fill-gray-200'} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Comentário (opcional)</label>
                <textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)}
                  rows={4} placeholder="Conte como foi sua experiência..."
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none" />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setReviewModal(false)}
                  className="flex-1 py-2.5 rounded-full border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={reviewLoading}
                  className="flex-1 py-2.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-60">
                  {reviewLoading ? 'Enviando...' : 'Enviar avaliação'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal detalhes do pedido */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-serif text-lg text-gray-900">Pedido #{selectedOrder.id.slice(0, 8).toUpperCase()}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{formatDate(selectedOrder.created_at)}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>

            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Produtos</p>
              <div className="space-y-2">
                {selectedOrder.items?.map((item) => (
                  <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-50 text-sm">
                    <div>
                      <p className="text-gray-800">{(item as any).product_name || item.product_id}</p>
                      <p className="text-xs text-gray-400">{item.quantity}x · {formatBRL(item.unit_price)}</p>
                    </div>
                    <span className="font-semibold text-gray-800">{formatBRL(item.total_price)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 text-sm mb-4">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span><span>{formatBRL(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span><span>{formatBRL(selectedOrder.total)}</span>
              </div>
            </div>

            <div className="flex justify-between text-sm py-3 border-y border-gray-50 mb-4">
              <span className="text-gray-400">Pagamento</span>
              <span className="text-gray-700">{PAYMENT_LABELS[selectedOrder.payment_method] ?? selectedOrder.payment_method}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-400">Status</span>
              <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${(STATUS_LABELS[selectedOrder.status] ?? { color: 'bg-gray-100 text-gray-500' }).color}`}>
                {STATUS_LABELS[selectedOrder.status]?.label ?? selectedOrder.status}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
