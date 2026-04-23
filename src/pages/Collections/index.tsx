import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCategories } from '../../hooks/useCategories';

const GRADIENTS = [
  'from-amber-100 to-yellow-200',
  'from-rose-100 to-pink-200',
  'from-teal-100 to-emerald-200',
  'from-violet-100 to-purple-200',
  'from-sky-100 to-blue-200',
];

export default function Collections() {
  const { data } = useCategories();
  const categories = data ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-14">
        <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">Explore</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-gray-900 mb-4">Nossas Coleções</h1>
        <p className="text-gray-500 max-w-xl mx-auto">Escolha uma categoria e descubra peças únicas, banhadas a ouro 18k e ródio.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat, i) => (
          <Link
            key={cat.id}
            to={`/produtos?categoria=${cat.slug}`}
            className="group relative overflow-hidden rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className={`aspect-[4/3] overflow-hidden bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]}`}>
              {cat.preview_image ? (
                <img
                  src={cat.preview_image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="font-serif text-5xl text-white/40 select-none">{cat.name[0]}</span>
                </div>
              )}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
              <div>
                <p className="text-white/70 text-xs uppercase tracking-widest mb-1">Coleção</p>
                <h2 className="font-serif text-white text-2xl font-semibold">{cat.name}</h2>
              </div>
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-primary transition-colors duration-300">
                <ArrowRight size={18} className="text-white" />
              </div>
            </div>
            <div className="absolute inset-0 border-2 border-primary/0 group-hover:border-primary/40 rounded-3xl transition-all duration-300" />
          </Link>
        ))}
      </div>
    </div>
  );
}
