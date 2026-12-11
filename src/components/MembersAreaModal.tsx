import React, {useEffect, useState} from 'react';
import {Lock, LogOut, ShieldCheck, X} from 'lucide-react';
import {ASSETS, CHECKOUT_URL, type VideoManifestItem} from '../constants';
import {ProtectedVideoPlayer} from './ProtectedVideoPlayer';

interface MembersAreaModalProps {
  isOpen: boolean;
  onClose: () => void;
  videos: VideoManifestItem[];
  onOpenOwnerUpload: (slot: '1' | '2') => void;
}

export const MembersAreaModal: React.FC<MembersAreaModalProps> = ({
  isOpen,
  onClose,
  videos,
  onOpenOwnerUpload,
}) => {
  const [authorized, setAuthorized] = useState(false);
  const [memberEmail, setMemberEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    fetch('/api/members/status')
      .then((res) => res.json())
      .then((data: {authorized?: boolean; email?: string | null}) => {
        setAuthorized(Boolean(data.authorized));
        setMemberEmail(data.email || null);
      })
      .catch(() => {});
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/members/unlock', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: emailInput}),
      });
      const data = (await res.json()) as {authorized?: boolean; email?: string; error?: string};
      if (!res.ok) {
        throw new Error(data.error || 'Não foi possível validar o acesso.');
      }
      setAuthorized(true);
      setMemberEmail(data.email || emailInput);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao validar acesso.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/members/logout', {method: 'POST'}).catch(() => {});
    setAuthorized(false);
    setMemberEmail(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09192C]/70 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="members-modal-title"
    >
      <div className="relative w-full max-w-4xl rounded-2xl bg-[#F4F8FE] border border-[#D4E3F7] shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-white border-b border-[#D4E3F7]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#1D6FE9]" aria-hidden="true" />
            <h2 id="members-modal-title" className="text-lg font-bold text-[#0F2942]">
              Área de Membros FalaFácil Kids
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar área de membros"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#3B5570] hover:bg-[#E6F0FC] hover:text-[#0F2942] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {!authorized ? (
            <div className="mx-auto max-w-md rounded-2xl bg-white border border-[#D4E3F7] p-6 sm:p-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6F0FC] text-[#1D6FE9]">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-[#0F2942]">Acesso exclusivo para membros</h3>
              <p className="mt-2 text-sm text-[#3B5570] leading-relaxed">
                O conteúdo completo de desenhos animados, músicas, atividades e orientações da professora fica disponível apenas mediante autenticação.
              </p>

              <form onSubmit={handleUnlock} className="mt-6 space-y-4 text-left">
                <div>
                  <label
                    htmlFor="member-email-input"
                    className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                  >
                    E-mail cadastrado na compra
                  </label>
                  <input
                    id="member-email-input"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full rounded-xl border border-[#C2D6F0] bg-[#F8FBFF] px-4 py-3 text-sm text-[#0F2942] placeholder:text-[#6B84A0] focus:border-[#1D6FE9] focus:outline-none focus:ring-2 focus:ring-[#1D6FE9]/20"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-[#B91C1C]" role="alert">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl bg-[#1D6FE9] px-5 py-3 text-sm font-semibold text-white hover:bg-[#155BC4] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? 'Validando sessão...' : 'Entrar na Área de Membros'}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#E6F0FC] text-xs text-[#3B5570]">
                Ainda não garantiu seu acesso?{' '}
                <a
                  href={CHECKOUT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#1D6FE9] hover:underline"
                >
                  Adquirir FalaFácil Kids por R$ 37,00
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white border border-[#D4E3F7] px-5 py-4">
                <div className="text-sm text-[#3B5570]">
                  Sessão autenticada como <strong className="text-[#0F2942]">{memberEmail}</strong>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>Streaming protegido ativo</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4E3F7] px-3.5 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#E6F0FC] transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sair da sessão
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {videos.map((v) => (
                  <ProtectedVideoPlayer
                    key={v.slot}
                    video={v}
                    posterUrl={v.slot === '1' ? ASSETS.cartoonsMusic : ASSETS.phonologicalPlay}
                    scope="member"
                    onOpenOwnerUpload={onOpenOwnerUpload}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
