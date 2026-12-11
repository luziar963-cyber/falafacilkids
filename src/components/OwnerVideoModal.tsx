import React, {useState} from 'react';
import {CheckCircle2, Trash2, Upload, X} from 'lucide-react';
import type {VideoManifestItem} from '../constants';

interface OwnerVideoModalProps {
  isOpen: boolean;
  initialSlot?: '1' | '2';
  videos: VideoManifestItem[];
  onClose: () => void;
  onUpdated: () => Promise<void>;
}

const CHUNK_SIZE = 2 * 1024 * 1024; // 2 MB chunks to stay safely below proxy/Cloud Run body limits

export const OwnerVideoModal: React.FC<OwnerVideoModalProps> = ({
  isOpen,
  initialSlot = '1',
  videos,
  onClose,
  onUpdated,
}) => {
  const [uploadingSlot, setUploadingSlot] = useState<'1' | '2' | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const handleFileUpload = async (slot: '1' | '2', file: File | undefined) => {
    if (!file) {
      return;
    }
    setUploadingSlot(slot);
    setUploadProgress(0);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      // 1. Initialize chunked upload session
      const initRes = await fetch(`/api/owner/upload/${slot}/init`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          fileSize: file.size,
        }),
      });
      const initData = (await initRes.json().catch(() => ({}))) as {
        uploadId?: string;
        error?: string;
      };
      if (!initRes.ok || !initData.uploadId) {
        throw new Error(initData.error || `Falha ao iniciar o envio (HTTP ${initRes.status}).`);
      }

      const uploadId = initData.uploadId;
      const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));

      // 2. Upload file in sequential 2 MB chunks
      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const blob = file.slice(start, end);

        const chunkRes = await fetch(
          `/api/owner/upload/${slot}/chunk?uploadId=${encodeURIComponent(uploadId)}&index=${i}`,
          {
            method: 'POST',
            headers: {'Content-Type': 'application/octet-stream'},
            body: blob,
          },
        );
        if (!chunkRes.ok) {
          const chunkData = (await chunkRes.json().catch(() => ({}))) as {error?: string};
          throw new Error(
            chunkData.error || `Falha ao enviar parte ${i + 1}/${totalChunks} (HTTP ${chunkRes.status}).`,
          );
        }

        setUploadProgress(Math.round(((i + 1) / totalChunks) * 100));
      }

      // 3. Finalize and activate the uploaded owner video
      const completeRes = await fetch(`/api/owner/upload/${slot}/complete`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({uploadId}),
      });
      const completeData = (await completeRes.json().catch(() => ({}))) as {error?: string};
      if (!completeRes.ok) {
        throw new Error(
          completeData.error || `Falha ao concluir o envio (HTTP ${completeRes.status}).`,
        );
      }

      await onUpdated();
      setStatusMessage(`Vídeo ${slot} enviado com sucesso e já protegido para streaming na página.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao enviar o vídeo.');
    } finally {
      setUploadingSlot(null);
      setUploadProgress(0);
    }
  };

  const handleReset = async (slot: '1' | '2') => {
    setUploadingSlot(slot);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      await fetch(`/api/owner/video/${slot}`, {method: 'DELETE'});
      await onUpdated();
      setStatusMessage(`Vídeo ${slot} restaurado para a prévia temporária.`);
    } catch {
      setErrorMessage('Não foi possível remover o vídeo.');
    } finally {
      setUploadingSlot(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09192C]/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-video-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-[#D4E3F7] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E6F0FC]">
          <h2 id="owner-video-modal-title" className="text-lg font-bold text-[#0F2942]">
            Enviar Vídeos Originais do Proprietário
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de envio"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#3B5570] hover:bg-[#E6F0FC] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[#3B5570] leading-relaxed">
            Selecione os arquivos de vídeo originais (MP4, WebM ou MOV) enviados pelo proprietário. Eles ficam armazenados fora da pasta pública e são reproduzidos exclusivamente via streaming protegido com URLs assinadas.
          </p>

          {(['1', '2'] as const).map((slot) => {
            const current = videos.find((v) => v.slot === slot);
            const isHighlighted = initialSlot === slot;
            const isUploadingThis = uploadingSlot === slot;
            return (
              <div
                key={slot}
                className={`rounded-xl border p-4 transition-colors ${
                  isHighlighted
                    ? 'border-[#1D6FE9] bg-[#F4F8FE]'
                    : 'border-[#D4E3F7] bg-[#F8FBFF]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#0F2942]">
                      Vídeo {slot} {slot === '1' ? '· Demonstração 1' : '· Demonstração 2'}
                    </div>
                    <div className="mt-0.5 text-xs text-[#3B5570]">
                      {current?.isOwnerVideo ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#047857]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Vídeo original do proprietário ativo
                        </span>
                      ) : (
                        'Usando prévia temporária até o envio do arquivo original'
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-colors whitespace-nowrap ${
                        uploadingSlot !== null
                          ? 'bg-[#6BA3F3] cursor-not-allowed'
                          : 'bg-[#1D6FE9] hover:bg-[#155BC4] cursor-pointer'
                      }`}
                    >
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      {isUploadingThis
                        ? `Enviando (${uploadProgress}%)...`
                        : current?.isOwnerVideo
                          ? `Substituir Vídeo ${slot}`
                          : `Selecionar Vídeo ${slot}`}
                      <input
                        type="file"
                        accept=".mp4,.webm,.mov,.m4v,video/*"
                        disabled={uploadingSlot !== null}
                        onChange={(e) => {
                          const selected = e.target.files?.[0];
                          e.target.value = '';
                          handleFileUpload(slot, selected);
                        }}
                        className="sr-only"
                      />
                    </label>

                    {current?.isOwnerVideo && (
                      <button
                        type="button"
                        onClick={() => handleReset(slot)}
                        disabled={uploadingSlot !== null}
                        aria-label={`Remover Vídeo ${slot} do proprietário`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4E3F7] text-[#3B5570] hover:bg-white hover:text-[#B91C1C] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {isUploadingThis && (
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#DCEBFC]">
                    <div
                      className="h-full bg-[#1D6FE9] transition-all duration-150"
                      style={{width: `${uploadProgress}%`}}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {statusMessage && (
            <p className="text-xs font-medium text-[#047857]" role="status">
              {statusMessage}
            </p>
          )}
          {errorMessage && (
            <p className="text-xs font-medium text-[#B91C1C]" role="alert">
              {errorMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
