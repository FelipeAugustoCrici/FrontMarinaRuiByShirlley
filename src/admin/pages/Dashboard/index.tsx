import { useAuthContext } from '../../../hooks/useAuthContext';

export default function AdminDashboard() {
  const { user } = useAuthContext();

  return (
    <div>
      <h1 className="font-serif text-2xl text-gray-900 mb-1">
        Olá, {user?.name?.split(' ')[0]} 👋
      </h1>
      <p className="text-sm text-gray-400 mb-8">Bem-vindo ao painel administrativo</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Pedidos hoje', value: '—' },
          { label: 'Produtos ativos', value: '—' },
          { label: 'Clientes', value: '—' },
          { label: 'Receita do mês', value: '—' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-gray-100 p-5">
            <p className="text-xs text-gray-400 mb-2">{card.label}</p>
            <p className="text-2xl font-semibold text-gray-800">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
