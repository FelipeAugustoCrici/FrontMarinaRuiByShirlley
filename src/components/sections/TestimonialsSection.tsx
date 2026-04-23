import { useEffect, useState } from 'react';
import { testimonials } from '../../data/products';
import StarRating from '../ui/StarRating';
import { api } from '../../services/api';

interface RealReview {
  id: string;
  rating: number;
  comment: string;
  user_name: string;
  created_at: string;
}

interface DisplayTestimonial {
  id: string | number;
  name: string;
  comment: string;
  rating: number;
  isReal?: boolean;
}

function TestimonialCard({ t }: { t: DisplayTestimonial }) {
  return (
    <div className={`shrink-0 w-80 rounded-2xl p-6 border mx-3 ${
      t.isReal
        ? 'bg-primary/5 border-primary/20'
        : 'bg-gray-50 border-gray-100'
    }`}>
      <div className="flex items-center justify-between mb-1">
        <StarRating rating={t.rating} />
        {t.isReal && (
          <span className="text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
            Compra verificada
          </span>
        )}
      </div>
      <p className="text-gray-600 text-sm leading-relaxed mt-4 mb-5 italic line-clamp-4">"{t.comment}"</p>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
          {t.name?.charAt(0)?.toUpperCase()}
        </div>
        <span className="font-medium text-gray-900 text-sm truncate">{t.name}</span>
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  const [items, setItems] = useState<DisplayTestimonial[]>(
    testimonials.map((t) => ({ ...t, isReal: false }))
  );
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    api.get<RealReview[]>('/api/v1/reviews').then((real) => {
      if (!real || real.length === 0) return;
      const realMapped: DisplayTestimonial[] = real
        .filter((r) => r.comment?.trim())
        .map((r) => ({
          id: r.id,
          name: r.user_name,
          comment: r.comment,
          rating: r.rating,
          isReal: true,
        }));
      const fakes = testimonials.map((t) => ({ ...t, isReal: false }));
      const merged: DisplayTestimonial[] = [];
      const maxLen = Math.max(fakes.length, realMapped.length);
      for (let i = 0; i < maxLen; i++) {
        if (realMapped[i]) merged.push(realMapped[i]);
        if (fakes[i]) merged.push(fakes[i]);
      }
      setItems(merged);
    }).catch(() => {});
  }, []);

  // duplica para o loop infinito parecer contínuo
  const track = [...items, ...items];

  return (
    <section className="py-20 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="text-center">
          <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">Depoimentos</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-gray-900">O que nossas clientes dizem</h2>
        </div>
      </div>

      {/* faixa de fade nas bordas */}
      <div className="relative">
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-l from-white to-transparent" />

        <div
          className="flex"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          style={{
            animation: `marquee ${items.length * 3}s linear infinite`,
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          {track.map((t, i) => (
            <TestimonialCard key={`${t.id}-${i}`} t={t} />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}
