import { useRef, useState } from 'react';
import { Upload, X, Star } from 'lucide-react';

interface Image {
  id: string;
  url: string;
  alt: string;
  is_primary: boolean;
}

interface Props {
  productId?: string;
  existingImages?: Image[];
  onUploaded?: (images: Image[]) => void;
  onDeleted?: (imageId: string) => void;
  onSetPrimary?: (imageId: string) => void;
}

const AUTH_HEADER = () => ({
  Authorization: `Bearer ${localStorage.getItem('mrbs_token')}`,
});
const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export default function ImageUploader({ productId, existingImages = [], onUploaded, onDeleted, onSetPrimary }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<{ file: File; url: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const newPreviews = Array.from(files).map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setPreviews((p) => [...p, ...newPreviews]);
  };

  const removePreview = (index: number) => {
    setPreviews((p) => p.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!productId || previews.length === 0) return;
    setUploading(true);
    setError('');

    const form = new FormData();
    previews.forEach((p) => form.append('images', p.file));

    try {
      const res = await fetch(`${API}/api/v1/admin/products/${productId}/images`, {
        method: 'POST',
        headers: AUTH_HEADER(),
        body: form,
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error ?? 'Erro no upload');
      setPreviews([]);
      onUploaded?.(data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imageId: string) => {
    if (!productId) return;
    await fetch(`${API}/api/v1/admin/products/${productId}/images/${imageId}`, {
      method: 'DELETE',
      headers: AUTH_HEADER(),
    });
    onDeleted?.(imageId);
  };

  const handleSetPrimary = async (imageId: string) => {
    if (!productId) return;
    await fetch(`${API}/api/v1/admin/products/${productId}/images/${imageId}/primary`, {
      method: 'PATCH',
      headers: AUTH_HEADER(),
    });
    onSetPrimary?.(imageId);
  };

  return (
    <div className="space-y-4">
      {/* Imagens existentes */}
      {existingImages.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {existingImages.map((img) => (
            <div key={img.id} className="relative group w-24 h-24">
              <img src={img.url} alt={img.alt} className="w-full h-full object-cover rounded-xl border border-gray-100" />
              {img.is_primary && (
                <span className="absolute top-1 left-1 bg-primary text-white rounded-full p-0.5">
                  <Star size={10} fill="white" />
                </span>
              )}
              <div className="absolute inset-0 bg-black/50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                {!img.is_primary && (
                  <button onClick={() => handleSetPrimary(img.id)} title="Definir como principal"
                    className="p-1 bg-white/20 rounded-lg hover:bg-white/40 transition-colors">
                    <Star size={13} className="text-white" />
                  </button>
                )}
                <button onClick={() => handleDelete(img.id)} title="Remover"
                  className="p-1 bg-white/20 rounded-lg hover:bg-red-500/80 transition-colors">
                  <X size={13} className="text-white" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Previews de novas imagens */}
      {previews.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {previews.map((p, i) => (
            <div key={i} className="relative w-24 h-24">
              <img src={p.url} className="w-full h-full object-cover rounded-xl border-2 border-dashed border-primary/40" />
              <button onClick={() => removePreview(i)}
                className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5">
                <X size={11} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Área de drop */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
        className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
      >
        <Upload size={20} className="text-gray-300 mx-auto mb-2" />
        <p className="text-xs text-gray-400">Arraste imagens ou clique para selecionar</p>
        <p className="text-[10px] text-gray-300 mt-1">JPG, PNG, WEBP — múltiplas imagens permitidas</p>
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden"
          onChange={(e) => handleFiles(e.target.files)} />
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      {previews.length > 0 && productId && (
        <button onClick={handleUpload} disabled={uploading}
          className="w-full py-2.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
          {uploading
            ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            : <><Upload size={14} /> Enviar {previews.length} imagem{previews.length > 1 ? 's' : ''}</>
          }
        </button>
      )}

      {previews.length > 0 && !productId && (
        <p className="text-xs text-gray-400 text-center">Salve o produto primeiro para fazer upload das imagens</p>
      )}
    </div>
  );
}
