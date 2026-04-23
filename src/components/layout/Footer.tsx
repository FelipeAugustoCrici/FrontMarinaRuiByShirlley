import { Link } from 'react-router-dom';
import { Instagram, MessageCircle, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="mb-4">
              <span className="font-serif text-xl font-semibold text-white block">Mariana Rui</span>
              <span className="text-xs text-primary font-medium tracking-widest uppercase">By Shirlley</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-5">
              Joias sofisticadas e delicadas, banhadas a ouro 18k e ródio, para realçar sua beleza em cada momento especial.
            </p>
            <div className="flex gap-3">
              <a href="https://instagram.com/by_shirlleyaugusto" target="_blank" rel="noreferrer"
                className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors text-gray-400">
                <Instagram size={16} />
              </a>
              <a href="https://wa.me/5548991243762" target="_blank" rel="noreferrer"
                className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors text-gray-400">
                <MessageCircle size={16} />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Navegação</h4>
            <ul className="space-y-2 text-sm">
              {[['/', 'Home'], ['/produtos', 'Produtos'], ['/colecoes', 'Coleções'], ['/sobre', 'Sobre'], ['/contato', 'Contato']].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-gray-400 hover:text-primary transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Políticas */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Políticas</h4>
            <ul className="space-y-2 text-sm">
              {['Política de Privacidade', 'Termos de Uso', 'Trocas e Devoluções', 'Frete e Entrega'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-gray-400 hover:text-primary transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Contato</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-gray-400">
                <Phone size={14} className="text-primary shrink-0" />
                <span>(48) 99124-3762</span>
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <Mail size={14} className="text-primary shrink-0" />
                <span>shirlleymaciel85@gmail.com</span>
              </li>
              <li className="flex items-start gap-2 text-gray-400">
                <MapPin size={14} className="text-primary shrink-0 mt-0.5" />
                <span>Brasil</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Mariana Rui By Shirlley. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}
