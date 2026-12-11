import React, {useCallback, useEffect, useState} from 'react';
import {motion} from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Lock,
  Music,
  PlayCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  ASSETS,
  CHECKOUT_URL,
  DISCOVERY_ITEMS,
  FAQ_ITEMS,
  PROGRAM_BENEFITS,
  type VideoManifestItem,
} from './constants';
import {Footer} from './components/Footer';
import {MembersAreaModal} from './components/MembersAreaModal';
import {Navbar} from './components/Navbar';
import {OwnerVideoModal} from './components/OwnerVideoModal';
import {ProtectedVideoPlayer} from './components/ProtectedVideoPlayer';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
}

const ResilientImage: React.FC<ResilientImageProps> = ({src, alt, className = ''}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#DCEBFC] to-[#EEF5FD] text-[#1D6FE9] p-6 text-center ${className}`}
      >
        <Music className="h-10 w-10 mb-2 opacity-80" aria-hidden="true" />
        <span className="text-xs font-semibold text-[#0F2942] max-w-xs">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

const DEFAULT_MANIFEST: VideoManifestItem[] = [
  {
    slot: '1',
    title: 'Demonstração 1 · Música e Consciência Fonológica',
    subtitle: 'Trecho demonstrativo com personagens animados e estímulos sonoros para 2 a 4 anos.',
    category: 'Vídeo 1 · Desenho & Música',
    available: true,
    isOwnerVideo: false,
  },
  {
    slot: '2',
    title: 'Demonstração 2 · Brincadeiras com Sons e Vogais',
    subtitle: 'Atividade guiada com ritmo, repetição lúdica e apoio visual para a fala infantil.',
    category: 'Vídeo 2 · Atividade Fonológica',
    available: true,
    isOwnerVideo: false,
  },
];

export default function App() {
  const [videos, setVideos] = useState<VideoManifestItem[]>(DEFAULT_MANIFEST);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [membersModalOpen, setMembersModalOpen] = useState(false);
  const [ownerModalState, setOwnerModalState] = useState<{open: boolean; slot: '1' | '2'}>({
    open: false,
    slot: '1',
  });

  const loadManifest = useCallback(async () => {
    try {
      const res = await fetch('/api/media/manifest');
      if (!res.ok) {
        return;
      }
      const data = (await res.json()) as {videos?: VideoManifestItem[]};
      if (Array.isArray(data.videos) && data.videos.length > 0) {
        setVideos(data.videos);
      }
    } catch {
      // Keep default manifest if offline
    }
  }, []);

  useEffect(() => {
    loadManifest();
    const params = new URLSearchParams(window.location.search);
    if (params.get('owner') === '1') {
      setOwnerModalState({open: true, slot: '1'});
    }
  }, [loadManifest]);

  const handleOpenOwnerUpload = (slot: '1' | '2' = '1') => {
    setOwnerModalState({open: true, slot});
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FE] text-[#0F2942]">
      <Navbar />

      <main className="flex-1">
        {/* 1. APRESENTAÇÃO PRINCIPAL DO FALAFÁCIL KIDS */}
        <section
          id="inicio"
          className="relative overflow-hidden bg-gradient-to-b from-[#E6F0FC] via-[#F4F8FE] to-[#FFFFFF] pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <motion.div
                initial={{opacity: 0, y: 14}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
                className="lg:col-span-6 flex flex-col justify-center"
              >
                <p className="text-xs sm:text-sm font-semibold text-[#1D6FE9] tracking-wide">
                  Crianças de 2 a 4 anos · Pais, responsáveis e professores
                </p>

                <h1 className="mt-3 font-display text-[clamp(2.2rem,4.2vw,3.5rem)] font-extrabold tracking-tight text-[#0F2942] leading-[1.08] [text-wrap:balance]">
                  Desenhos, músicas e atividades para estimular a fala infantil com alegria
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#3B5570] leading-relaxed max-w-xl">
                  O <strong className="text-[#0F2942]">FalaFácil Kids</strong> é uma área de membros exclusiva com desenhos animados educativos, canções cativantes, atividades de consciência fonológica e orientações da professora para acompanhar cada descoberta.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <a
                    href={CHECKOUT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D6FE9] px-7 py-4 text-base font-bold text-white shadow-[0_12px_28px_rgba(29,111,233,0.32)] hover:bg-[#155BC4] transition-all duration-200 whitespace-nowrap"
                  >
                    Quero garantir por R$ 37,00
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </a>

                  <a
                    href="#videos"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#B9D2F2] bg-white px-6 py-4 text-base font-semibold text-[#0F2942] hover:bg-[#E6F0FC] transition-colors whitespace-nowrap"
                  >
                    <PlayCircle className="h-5 w-5 text-[#1D6FE9]" aria-hidden="true" />
                    Assistir demonstração
                  </a>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#3B5570]">
                  <span>Acesso digital imediato</span>
                  <span aria-hidden="true">·</span>
                  <span>Área de membros protegida</span>
                  <span aria-hidden="true">·</span>
                  <span>Para celular, tablet e computador</span>
                </div>
              </motion.div>

              <motion.div
                initial={{opacity: 0, scale: 0.98}}
                animate={{opacity: 1, scale: 1}}
                transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
                className="lg:col-span-6 flex"
              >
                <div className="relative w-full rounded-3xl overflow-hidden border border-[#C6DCF7] bg-white shadow-[0_20px_48px_rgba(15,41,66,0.10)] min-h-[280px] sm:min-h-[360px]">
                  <ResilientImage
                    src={ASSETS.hero}
                    alt="Personagens infantis 3D do FalaFácil Kids cantando com passarinho azul, urso e notas musicais"
                    className="h-full w-full object-cover"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. CHAMADA PARA CONHECER O PRODUTO */}
        <section id="conhecer" className="bg-white border-y border-[#E2EEFC] py-12 sm:py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2942] [text-wrap:balance]">
              Uma experiência educativa e divertida pensada para os primeiros sons e palavras
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#3B5570] leading-relaxed max-w-3xl mx-auto">
              Criado especialmente para crianças de 2 a 4 anos, o FalaFácil Kids transforma o momento diante da tela em brincadeira sonora, musicalidade e conexão entre a criança, seus pais, responsáveis e professores.
            </p>
          </div>
        </section>

        {/* 3. DEMONSTRAÇÃO DOS DOIS VÍDEOS */}
        <section id="videos" className="bg-[#F4F8FE] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <p className="text-xs sm:text-sm font-semibold text-[#1D6FE9]">
                Demonstração oficial dentro da página
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2942] [text-wrap:balance]">
                VEJA O FALAFÁCIL KIDS EM AÇÃO!
              </h2>
              <p className="mt-3 text-base text-[#3B5570] leading-relaxed">
                Dê o play nos dois players abaixo para conferir como os desenhos animados, as músicas e os estímulos sonoros envolvem a criança sem sair da página.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
              {videos.map((video) => (
                <ProtectedVideoPlayer
                  key={video.slot}
                  video={video}
                  posterUrl={video.slot === '1' ? ASSETS.cartoonsMusic : ASSETS.phonologicalPlay}
                  scope="showcase"
                  onOpenOwnerUpload={handleOpenOwnerUpload}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 4. O QUE A CRIANÇA ENCONTRARÁ */}
        <section id="conteudo" className="bg-white py-16 sm:py-20 border-t border-[#E2EEFC]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-semibold text-[#1D6FE9]">
                Experiência digital completa
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2942] [text-wrap:balance]">
                O que a criança encontrará no FalaFácil Kids
              </h2>
              <p className="mt-3 text-base text-[#3B5570] leading-relaxed">
                Cada conteúdo combina animação acolhedora, música e estímulos lúdicos voltados para o universo da primeira infância.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
              {DISCOVERY_ITEMS.map((item) => (
                <article
                  key={item.number}
                  className="flex flex-col rounded-2xl border border-[#D4E3F7] bg-[#F8FBFF] overflow-hidden"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#E6F0FC]">
                    <ResilientImage
                      src={item.image}
                      alt={item.imageAlt}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-6 sm:p-7 flex-1 flex flex-col">
                    <span className="text-xs font-bold text-[#1D6FE9] tabular-nums">
                      {item.number}.
                    </span>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#0F2942]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base text-[#3B5570] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. BENEFÍCIOS DO PROGRAMA */}
        <section id="beneficios" className="bg-[#F4F8FE] py-16 sm:py-20 border-t border-[#E2EEFC]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs sm:text-sm font-semibold text-[#1D6FE9]">
                Estímulo lúdico com propósito educativo
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2942] [text-wrap:balance]">
                Benefícios do programa para a rotina infantil
              </h2>
              <p className="mt-3 text-base text-[#3B5570] leading-relaxed">
                Um apoio educativo respeitoso ao tempo de cada criança, fortalecendo a escuta, o ritmo e o interesse pelos sons das palavras.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {PROGRAM_BENEFITS.map((benefit, index) => (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-[#D4E3F7] bg-white p-6 sm:p-7 shadow-[0_8px_24px_rgba(15,41,66,0.04)]"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#1D6FE9] tabular-nums">
                    <span>0{index + 1}</span>
                    <Check className="h-4 w-4 text-[#1D6FE9]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-[#0F2942]">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#3B5570] leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. COMO FUNCIONA A ÁREA DE MEMBROS */}
        <section id="membros" className="bg-white py-16 sm:py-20 border-t border-[#E2EEFC]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex">
                <div className="w-full rounded-2xl border border-[#D4E3F7] bg-[#F4F8FE] overflow-hidden shadow-[0_14px_34px_rgba(15,41,66,0.06)]">
                  <ResilientImage
                    src={ASSETS.membersArea}
                    alt="Tablet e notebook exibindo a área de membros digital do FalaFácil Kids"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs sm:text-sm font-semibold text-[#1D6FE9]">
                  Acesso digital organizado e protegido
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2942] [text-wrap:balance]">
                  Como funciona a área de membros exclusiva
                </h2>
                <p className="mt-4 text-base text-[#3B5570] leading-relaxed">
                  Ao concluir sua inscrição, você recebe acesso ao conteúdo digital adquirido diretamente em nossa área de membros exclusiva. Tudo é reproduzido por streaming protegido, em ambiente organizado e livre de anúncios externos.
                </p>

                <ul className="mt-6 space-y-3 text-sm sm:text-base text-[#0F2942]">
                  <li className="flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-[#1D6FE9] mt-0.5" aria-hidden="true" />
                    <span>Acesso restrito aos usuários autorizados após a compra.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Lock className="h-5 w-5 shrink-0 text-[#1D6FE9] mt-0.5" aria-hidden="true" />
                    <span>Players protegidos com transmissão por URLs assinadas e sem links públicos diretos.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 shrink-0 text-[#1D6FE9] mt-0.5" aria-hidden="true" />
                    <span>Compatível com celulares, tablets e computadores para assistir quando quiser.</span>
                  </li>
                </ul>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setMembersModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1D6FE9] bg-[#F4F8FE] px-5 py-3 text-sm font-bold text-[#1D6FE9] hover:bg-[#E6F0FC] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    Abrir Área de Membros
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. ORIENTAÇÕES DA PROFESSORA */}
        <section id="orientacoes" className="bg-[#EBF3FD] py-16 sm:py-20 border-t border-[#D4E3F7]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center order-2 lg:order-1">
                <p className="text-xs sm:text-sm font-semibold text-[#1D6FE9]">
                  Acompanhamento para pais, responsáveis e professores
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2942] [text-wrap:balance]">
                  Orientações da professora para cada etapa da atividade
                </h2>
                <p className="mt-4 text-base text-[#3B5570] leading-relaxed">
                  Você não precisa adivinhar como conduzir os momentos com a criança. O FalaFácil Kids traz orientações da professora para ajudar os adultos a estimular a escuta, convidar a criança a repetir sons de forma leve e celebrar cada pequena conquista.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-white border border-[#D4E3F7] p-4">
                    <h3 className="font-display text-base font-bold text-[#0F2942]">
                      Para pais e responsáveis
                    </h3>
                    <p className="mt-1 text-sm text-[#3B5570] leading-relaxed">
                      Dicas simples para transformar música e desenho em interação afetiva em casa.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-[#D4E3F7] p-4">
                    <h3 className="font-display text-base font-bold text-[#0F2942]">
                      Para professores
                    </h3>
                    <p className="mt-1 text-sm text-[#3B5570] leading-relaxed">
                      Apoio lúdico para rodas de música e atividades de consciência fonológica na escola.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex order-1 lg:order-2">
                <div className="w-full rounded-2xl border border-[#C6DCF7] bg-white overflow-hidden shadow-[0_14px_34px_rgba(15,41,66,0.08)]">
                  <ResilientImage
                    src={ASSETS.teacherGuidance}
                    alt="Professora em 3D sorridente apresentando orientações educativas musicais"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. APRESENTAÇÃO DA OFERTA & 9. BOTÃO DE COMPRA */}
        <section id="oferta" className="bg-white py-16 sm:py-24 border-t border-[#E2EEFC]">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-[#B9D2F2] bg-gradient-to-br from-[#0F2942] via-[#153B61] to-[#1D6FE9] p-8 sm:p-12 text-white shadow-[0_24px_54px_rgba(15,41,66,0.18)]">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-7 space-y-4">
                  <p className="text-xs sm:text-sm font-semibold text-[#93C5FD]">
                    Acesso digital · Área de membros exclusiva
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]">
                    FalaFácil Kids
                  </h2>
                  <p className="text-sm sm:text-base text-[#DCEBFC] leading-relaxed">
                    Garanta acesso à área de membros exclusiva com desenhos animados educativos, músicas, atividades de consciência fonológica e orientações da professora para crianças de 2 a 4 anos.
                  </p>

                  <ul className="pt-2 space-y-2 text-sm text-[#EAF2FD]">
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
                      <span>Desenhos animados educativos e músicas infantis</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
                      <span>Atividades lúdicas de consciência fonológica</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
                      <span>Orientações da professora para acompanhar em casa ou na escola</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
                      <span>Acesso digital imediato pela plataforma Kiwify</span>
                    </li>
                  </ul>
                </div>

                <div className="md:col-span-5 rounded-2xl bg-white p-6 sm:p-7 text-[#0F2942] shadow-lg text-center">
                  <p className="text-xs font-semibold text-[#3B5570]">Investimento único</p>
                  <div className="mt-2 flex items-baseline justify-center gap-1 font-display">
                    <span className="text-lg font-bold text-[#3B5570]">R$</span>
                    <span className="text-5xl font-extrabold tracking-tight tabular-nums text-[#0F2942]">
                      37,00
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#3B5570]">
                    Acesso digital ao conteúdo adquirido na área de membros
                  </p>

                  {/* 9. BOTÃO DE COMPRA */}
                  <a
                    href={CHECKOUT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D6FE9] px-6 py-4 text-base font-extrabold text-white shadow-[0_12px_24px_rgba(29,111,233,0.35)] hover:bg-[#155BC4] transition-all duration-200"
                  >
                    Garantir Meu Acesso Agora
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </a>

                  <p className="mt-3 text-[11px] text-[#4B647D]">
                    Checkout seguro via Kiwify · Acesso enviado por e-mail
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10. DÚVIDAS FREQUENTES */}
        <section id="duvidas" className="bg-[#F4F8FE] py-16 sm:py-20 border-t border-[#E2EEFC]">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs sm:text-sm font-semibold text-[#1D6FE9]">Tire suas dúvidas</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2942]">
                Dúvidas frequentes
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.question}
                    className="rounded-2xl border border-[#D4E3F7] bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left font-display text-base sm:text-lg font-bold text-[#0F2942] hover:bg-[#F8FBFF] transition-colors cursor-pointer"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#1D6FE9] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 pt-1 text-sm sm:text-base text-[#3B5570] leading-relaxed border-t border-[#EEF5FD]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* 11. RODAPÉ PROFISSIONAL */}
      <Footer
        onOpenOwnerUpload={() => handleOpenOwnerUpload('1')}
        onOpenMembersArea={() => setMembersModalOpen(true)}
      />

      <MembersAreaModal
        isOpen={membersModalOpen}
        onClose={() => setMembersModalOpen(false)}
        videos={videos}
        onOpenOwnerUpload={handleOpenOwnerUpload}
      />

      <OwnerVideoModal
        isOpen={ownerModalState.open}
        initialSlot={ownerModalState.slot}
        videos={videos}
        onClose={() => setOwnerModalState((prev) => ({...prev, open: false}))}
        onUpdated={loadManifest}
      />
    </div>
  );
}
