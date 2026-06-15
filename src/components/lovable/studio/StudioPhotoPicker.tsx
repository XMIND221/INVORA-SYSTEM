import { useId, useRef } from 'react';
import { Camera, ImagePlus, X } from 'lucide-react';

type StudioPhotoPickerProps = {
  previewUrl?: string;
  onPick: (file: File, previewUrl: string) => void;
  onClear: () => void;
};

export function StudioPhotoPicker({ previewUrl, onPick, onClear }: StudioPhotoPickerProps) {
  const galleryId = useId();
  const cameraId = useId();
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const handleFiles = (list: FileList | null) => {
    const file = list?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    onPick(file, url);
  };

  return (
    <div className="mb-5">
      <input
        ref={galleryRef}
        id={galleryId}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={cameraRef}
        id={cameraId}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {previewUrl ? (
        <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-border bg-surface">
          <img
            src={previewUrl}
            alt="Aperçu de la couverture"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
          <button
            type="button"
            onClick={onClear}
            className="absolute top-3 right-3 size-10 rounded-full bg-background/90 border border-border flex items-center justify-center touch-manipulation"
            aria-label="Retirer la photo"
          >
            <X className="size-4" />
          </button>
          <div className="absolute bottom-3 inset-x-3 flex gap-2">
            <label
              htmlFor={galleryId}
              className="flex-1 py-3 rounded-xl bg-background/90 border border-border text-xs font-medium text-center touch-manipulation"
            >
              Changer
            </label>
            <label
              htmlFor={cameraId}
              className="flex-1 py-3 rounded-xl bg-background/90 border border-border text-xs font-medium text-center touch-manipulation"
            >
              Reprendre
            </label>
          </div>
        </div>
      ) : (
        <div className="w-full aspect-[16/9] rounded-2xl border border-dashed border-border-strong bg-surface flex flex-col items-center justify-center gap-4 p-4">
          <p className="text-xs text-muted-foreground text-center max-w-[240px]">
            Photo de couverture (optionnel) — affichée sur la carte expérience
          </p>
          <div className="flex w-full max-w-sm gap-2">
            <label
              htmlFor={galleryId}
              className="flex-1 min-h-[48px] py-3 px-3 rounded-xl bg-primary text-primary-foreground text-xs font-medium flex items-center justify-center gap-2 touch-manipulation cursor-pointer"
            >
              <ImagePlus className="size-4 shrink-0" strokeWidth={1.5} />
              Galerie
            </label>
            <label
              htmlFor={cameraId}
              className="flex-1 min-h-[48px] py-3 px-3 rounded-xl border border-border bg-surface-2 text-xs font-medium flex items-center justify-center gap-2 touch-manipulation cursor-pointer"
            >
              <Camera className="size-4 shrink-0" strokeWidth={1.5} />
              Appareil photo
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
