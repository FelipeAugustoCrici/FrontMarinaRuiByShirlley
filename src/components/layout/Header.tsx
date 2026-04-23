import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User, Menu, X, Shield, LogOut, Settings } from 'lucide-react';
import { useAuthContext } from '../../hooks/useAuthContext';
import { useCartContext } from '../../hooks/useCartContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/produtos', label: 'Produtos' },
  { to: '/colecoes', label: 'Coleções' },
  { to: '/sobre', label: 'Sobre' },
  { to: '/contato', label: 'Contato' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, isAdmin, isAuthenticated, logout } = useAuthContext();
  const { count, openCart } = useCartContext();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md' : 'bg-white/95 backdrop-blur-sm shadow-sm'}`}>
      {/* Admin bar */}
      {isAdmin && (
        <div className="bg-gray-900 text-white text-xs py-1.5 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield size={11} className="text-primary" />
            <span className="text-gray-300">Painel Administrativo</span>
          </div>
          <Link to="/admin" className="flex items-center gap-1 text-primary hover:text-primary-light transition-colors">
            <Settings size={11} />
            Gerenciar loja
          </Link>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex flex-col leading-tight">
            <span className="font-serif text-lg md:text-xl font-semibold text-gray-900 tracking-wide">Mariana Rui</span>
            <span className="text-xs text-primary font-medium tracking-widest uppercase">By Shirlley</span>
          </Link>

          {/* Nav Desktop */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors duration-200 hover:text-primary ${isActive ? 'text-primary border-b-2 border-primary pb-0.5' : 'text-gray-600'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Icons */}
          <div className="flex items-center gap-2">
            <button className="p-2 text-gray-500 hover:text-primary transition-colors" aria-label="Buscar">
              <Search size={20} />
            </button>
            <button onClick={openCart} className="p-2 text-gray-500 hover:text-primary transition-colors relative" aria-label="Carrinho">
              <ShoppingBag size={20} />
              {count > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white text-[10px] rounded-full flex items-center justify-center font-medium">{count}</span>
              )}
            </button>

            {/* User menu */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-50 transition-colors"
                aria-label="Perfil"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold ${isAdmin ? 'bg-gray-900' : 'bg-primary'}`}>
                  {isAuthenticated ? user!.name.charAt(0).toUpperCase() : <User size={16} />}
                </div>
                {isAdmin && (
                  <span className="hidden lg:flex items-center gap-1 text-xs font-semibold text-gray-700">
                    <Shield size={11} className="text-primary" />
                    Admin
                  </span>
                )}
              </button>

              {/* Dropdown */}
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user!.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user!.email}</p>
                        {isAdmin && (
                          <span className="inline-flex items-center gap-1 mt-1.5 bg-gray-900 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                            <Shield size={9} />
                            Administrador
                          </span>
                        )}
                      </div>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary/5 hover:text-primary transition-colors"
                        >
                          <Settings size={15} />
                          Painel Admin
                        </Link>
                      )}
                      <Link
                        to="/perfil"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary/5 hover:text-primary transition-colors"
                      >
                        <User size={15} />
                        Meu Perfil
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={15} />
                        Sair
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary/5 hover:text-primary transition-colors"
                      >
                        <User size={15} />
                        Entrar
                      </Link>
                      <Link
                        to="/cadastro"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary/5 hover:text-primary transition-colors"
                      >
                        Criar conta
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              className="p-2 text-gray-500 hover:text-primary transition-colors md:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden transition-all duration-300 overflow-hidden ${menuOpen ? 'max-h-96 border-t border-gray-100' : 'max-h-0'}`}>
        <nav className="bg-white px-4 py-4 flex flex-col gap-4">
          {navLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `text-sm font-medium py-1 transition-colors ${isActive ? 'text-primary' : 'text-gray-600'}`
              }
            >
              {label}
            </NavLink>
          ))}
          <div className="border-t border-gray-100 pt-3 flex flex-col gap-3">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold ${isAdmin ? 'bg-gray-900' : 'bg-primary'}`}>
                    {user!.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{user!.name}</p>
                    {isAdmin && (
                      <span className="inline-flex items-center gap-1 bg-gray-900 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                        <Shield size={9} /> Admin
                      </span>
                    )}
                  </div>
                </div>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMenuOpen(false)} className="text-sm text-primary font-medium flex items-center gap-1">
                    <Settings size={14} /> Painel Admin
                  </Link>
                )}
                <button onClick={handleLogout} className="text-sm text-red-500 text-left flex items-center gap-1">
                  <LogOut size={14} /> Sair
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-gray-600">Entrar</Link>
                <Link to="/cadastro" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-primary">Criar conta</Link>
              </>
            )}
          </div>
        </nav>
      </div>

      {/* Overlay para fechar dropdown */}
      {userMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
      )}
    </header>
  );
}
