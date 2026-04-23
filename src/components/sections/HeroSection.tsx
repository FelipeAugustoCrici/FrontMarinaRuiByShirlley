import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import { Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { useBanners } from '../../hooks/useBanners';

export default function HeroSection() {
  const { data } = useBanners();
  const banners = data ?? [];
  const [current, setCurrent] = useState(0);

  const banner = banners[current];
  const hasBanners = banners.length > 0;

  const prev = () => setCurrent((c) => (c - 1 + banners.length) % banners.length);
  const next = () => setCurrent((c) => (c + 1) % banners.length);

  return (
    <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-gray-50 via-white to-teal-50/30 overflow-hidden">
      <div className="absolute top-20 right-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-48 h-48 bg-primary/8 rounded-full blur-2xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left */}
          <div className="order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-widest px-4 py-2 rounded-full mb-6">
              <Sparkles size={12} />
              {hasBanners && banner ? banner.title : 'Coleção Exclusiva 2025'}
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-gray-900 leading-tight mb-6">
              {hasBanners && banner ? (
                banner.subtitle || <>Joias que <span className="text-gradient">realçam</span><br />sua beleza</>
              ) : (
                <>Joias que <span className="text-gradient">realçam</span><br />sua beleza</>
              )}
            </h1>
            <p className="text-gray-500 text-lg leading-relaxed mb-8 max-w-md">
              {hasBanners && banner?.description
                ? banner.description
                : 'Peças sofisticadas, delicadas, banhadas a ouro 18k e ródio. Cada joia é criada para celebrar a mulher que você é.'}
            </p>
            <div className="flex flex-wrap gap-4">
              {hasBanners && banner?.button_text ? (
                <Link to={banner.button_link || '/produtos'}>
                  <Button size="lg">{banner.button_text}</Button>
                </Link>
              ) : (
                <Link to="/produtos"><Button size="lg">Comprar Agora</Button></Link>
              )}
              <Link to="/colecoes">
                <Button variant="outline" size="lg">Ver Coleções</Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="flex gap-8 mt-12 pt-8 border-t border-gray-100">
              {[['500+', 'Peças Vendidas'], ['Ouro 18k', 'e Ródio'], ['5★', 'Avaliação']].map(([num, label]) => (
                <div key={label}>
                  <p className="font-serif text-2xl font-semibold text-gray-900">{num}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — imagem do banner */}
          <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
            <div className="relative">
              <div className="w-72 h-72 sm:w-96 sm:h-96 lg:w-[480px] lg:h-[520px] rounded-[2.5rem] overflow-hidden shadow-2xl">
                {hasBanners && banner?.image_url ? (
                  <img
                    src={banner.image_url}
                    alt={banner.title ?? 'Mariana Rui By Shirlley'}
                    className="w-full h-full object-cover transition-opacity duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-amber-100 via-yellow-50 to-teal-100 flex items-center justify-center">
                    <span className="font-serif text-7xl text-primary/20 select-none">M</span>
                  </div>
                )}
              </div>

              {/* Navegação entre banners */}
              {banners.length > 1 && (
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white rounded-full shadow-lg px-3 py-2 border border-gray-100">
                  <button onClick={prev} className="text-gray-400 hover:text-primary transition-colors">
                    <ChevronLeft size={16} />
                  </button>
                  <div className="flex gap-1.5">
                    {banners.map((_, i) => (
                      <button key={i} onClick={() => setCurrent(i)}
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${i === current ? 'bg-primary' : 'bg-gray-200'}`} />
                    ))}
                  </div>
                  <button onClick={next} className="text-gray-400 hover:text-primary transition-colors">
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}

              {/* Floating card */}
              <div className="absolute -bottom-4 -left-6 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 border border-gray-100">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Sparkles size={18} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Ouro 18k &</p>
                  <p className="text-sm font-semibold text-gray-900">Ródio</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
