import React, {useState} from 'react';
import {Menu, X} from 'lucide-react';
import {CHECKOUT_URL} from '../constants';

const NAV_LINKS = [
  {label: 'O Programa', href: '#conhecer'},
  {label: 'Vídeos', href: '#videos'},
  {label: 'Benefícios', href: '#beneficios'},
  {label: 'Área de Membros', href: '#membros'},
  {label: 'Dúvidas', href: '#duvidas'},
] as const;

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#D4E3F7]/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#inicio"
          className="font-display text-xl font-extrabold tracking-tight text-[#0F2942] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D6FE9] rounded-md"
        >
          FalaFácil <span className="text-[#1D6FE9]">Kids</span>
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#3B5570] hover:text-[#1D6FE9] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[#1D6FE9] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(29,111,233,0.28)] hover:bg-[#155BC4] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D6FE9] focus-visible:ring-offset-2"
          >
            Garantir Acesso
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-xl border border-[#D4E3F7] text-[#0F2942] hover:bg-[#E6F0FC] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-menu"
          className="md:hidden border-t border-[#E6F0FC] bg-white px-4 py-4 space-y-2"
        >
          <nav aria-label="Menu móvel" className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#0F2942] hover:bg-[#F4F8FE]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-2">
            <a
              href={CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center rounded-xl bg-[#1D6FE9] px-5 py-3 text-sm font-semibold text-white hover:bg-[#155BC4] transition-colors"
            >
              Garantir Acesso · R$ 37,00
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
