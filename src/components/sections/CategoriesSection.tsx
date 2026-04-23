import { Link } from 'react-router-dom';
import { useCategories } from '../../hooks/useCategories';

const GRADIENTS = [
  'from-amber-100 to-yellow-200',
  'from-rose-100 to-pink-200',
  'from-teal-100 to-emerald-200',
  'from-violet-100 to-purple-200',
  'from-sky-100 to-blue-200',
];

export default function CategoriesSection() {
  const { data } = useCategories();
  const categories = data ?? [];

  if (categories.length === 0) return null;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">Explore</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-gray-900">Nossas Categorias</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat, i) => (
            <Link
              key={cat.id}
              to={`/produtos?categoria=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl aspect-square shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              {cat.preview_image ? (
                <img
                  src={cat.preview_image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]} flex items-center justify-center transition-transform duration-500 group-hover:scale-110`}>
                  <span className="font-serif text-4xl text-white/40 select-none">{cat.name[0]}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3 text-center">
                <span className="text-white font-serif font-medium text-sm sm:text-base drop-shadow">{cat.name}</span>
              </div>
              <div className="absolute inset-0 border-2 border-primary/0 group-hover:border-primary/60 rounded-2xl transition-all duration-300" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
