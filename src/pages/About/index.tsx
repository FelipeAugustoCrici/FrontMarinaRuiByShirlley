import { Sparkles, Heart, Award, Instagram, MessageCircle } from 'lucide-react';
import shirlleyPhoto from '../../assets/shirlley.jpeg';

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">

      {/* Header */}
      <div className="text-center mb-16">
        <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">Nossa História</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-gray-900 mb-6">Sobre a Mariana Rui</h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto leading-relaxed">
          Nascida da paixão por joias delicadas e sofisticadas, a Mariana Rui By Shirlley foi criada para celebrar a beleza feminina em cada detalhe.
        </p>
      </div>

      {/* Quem sou eu */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
        <div className="relative">
          <div className="rounded-3xl overflow-hidden shadow-xl aspect-square">
            <img
              src={shirlleyPhoto}
              alt="Shirlley Augusto — Mariana Rui By Shirlley"
              className="w-full h-full object-cover object-top"
            />
          </div>
          {/* Badge flutuante */}
          <div className="absolute -bottom-4 -right-4 bg-white rounded-2xl shadow-xl px-5 py-3 border border-gray-100">
            <p className="text-xs text-gray-400 font-medium">Revendedora</p>
            <p className="font-serif text-gray-900 font-semibold">Shirlley Augusto</p>
          </div>
        </div>

        <div>
          <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-3">Quem sou eu</p>
          <h2 className="font-serif text-3xl text-gray-900 mb-5">Olá, eu sou a Shirlley</h2>
          <p className="text-gray-500 leading-relaxed mb-4">
            Sou apaixonada por joias desde sempre. O que começou como um amor pessoal por peças delicadas e sofisticadas se transformou na <span className="text-gray-700 font-medium">Mariana Rui By Shirlley</span> — uma revendedora dedicada a levar beleza e elegância para o dia a dia de cada mulher.
          </p>
          <p className="text-gray-500 leading-relaxed mb-4">
            Cada peça que escolho para a nossa coleção passa pelo meu olhar cuidadoso. Trabalho apenas com joias banhadas a ouro 18k e ródio de alta qualidade, porque acredito que toda mulher merece o melhor — sem abrir mão do estilo.
          </p>
          <p className="text-gray-500 leading-relaxed mb-8">
            Minha missão é simples: fazer você se sentir especial, única e radiante em cada momento da sua vida.
          </p>

          {/* Redes sociais */}
          <div className="flex gap-3">
            <a
              href="https://instagram.com/by_shirlleyaugusto"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-gray-50 hover:bg-primary hover:text-white text-gray-600 text-sm font-medium px-4 py-2.5 rounded-full transition-all duration-200 border border-gray-100"
            >
              <Instagram size={15} />
              Instagram
            </a>
            <a
              href="https://wa.me/5548991243762"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-gray-50 hover:bg-primary hover:text-white text-gray-600 text-sm font-medium px-4 py-2.5 rounded-full transition-all duration-200 border border-gray-100"
            >
              <MessageCircle size={15} />
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Sobre a marca */}
      <div className="bg-gray-50 rounded-3xl p-8 sm:p-12 mb-16">
        <div className="text-center mb-10">
          <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">A Marca</p>
          <h2 className="font-serif text-3xl text-gray-900">Feito com amor e dedicação</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-gray-500 leading-relaxed mb-4">
              Cada peça da nossa coleção é cuidadosamente selecionada para garantir qualidade, elegância e durabilidade. Trabalhamos com banho a ouro 18k e ródio de alta qualidade.
            </p>
            <p className="text-gray-500 leading-relaxed">
              Nossa missão é fazer com que cada mulher se sinta especial e única, com joias que combinam com todos os momentos da vida — do casual ao mais sofisticado.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: Sparkles, label: 'Qualidade Premium' },
              { icon: Heart, label: 'Feito com Amor' },
              { icon: Award, label: 'Garantia Total' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="text-center p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
                <Icon size={22} className="text-primary mx-auto mb-2" />
                <p className="text-xs text-gray-600 font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
