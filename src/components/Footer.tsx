import React from 'react';
import {CHECKOUT_URL} from '../constants';

interface FooterProps {
  onOpenOwnerUpload: () => void;
  onOpenMembersArea: () => void;
}

export const Footer: React.FC<FooterProps> = ({onOpenOwnerUpload, onOpenMembersArea}) => {
  return (
    <footer className="border-t border-[#D4E3F7] bg-[#0F2942] text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-3">
            <a href="#inicio" className="font-display text-xl font-extrabold tracking-tight text-white">
              FalaFácil <span className="text-[#60A5FA]">Kids</span>
            </a>
            <p className="text-sm text-[#BBD1EA] leading-relaxed max-w-sm">
              Área de membros digital com desenhos animados educativos, músicas e atividades lúdicas que estimulam a consciência fonológica e a fala de crianças de 2 a 4 anos.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">Navegação</h3>
            <ul className="space-y-2 text-sm text-[#BBD1EA]">
              <li>
                <a href="#videos" className="hover:text-white transition-colors">
                  Demonstração em vídeo
                </a>
              </li>
              <li>
                <a href="#conteudo" className="hover:text-white transition-colors">
                  O que a criança encontrará
                </a>
              </li>
              <li>
                <a href="#beneficios" className="hover:text-white transition-colors">
                  Benefícios do programa
                </a>
              </li>
              <li>
                <a href="#orientacoes" className="hover:text-white transition-colors">
                  Orientações da professora
                </a>
              </li>
              <li>
                <a href="#oferta" className="hover:text-white transition-colors">
                  Oferta e acesso digital
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">Acesso e Gerenciamento</h3>
            <ul className="space-y-2.5 text-sm text-[#BBD1EA]">
              <li>
                <a
                  href={CHECKOUT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#93C5FD] hover:text-white transition-colors"
                >
                  Adquirir acesso pela Kiwify (R$ 37,00)
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenMembersArea}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Entrar na Área de Membros
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenOwnerUpload}
                  className="text-xs text-[#8AAAD0] hover:text-white transition-colors cursor-pointer text-left"
                >
                  Área do proprietário · Enviar vídeos originais
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9BB7D6]">
          <p>
            © {new Date().getFullYear()} FalaFácil Kids. Produto digital educativo. Não substitui avaliação ou acompanhamento clínico especializado.
          </p>
          <p className="whitespace-nowrap">Pagamento processado pela Kiwify</p>
        </div>
      </div>
    </footer>
  );
};
