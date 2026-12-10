import { useCallback, useEffect, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Check, CropIcon, ImageOff, Move, UploadCloud, X, ZoomIn, ZoomOut } from 'lucide-react';
import { resolveAssetUrl } from '../config/constants';

// ─── Canvas-based image position & zoom editor ───────────────────────────────
// Uses native Image() + Canvas API to preview, pan, zoom, and export cleanly.

function ImageEditor({ src, aspect = 'video', onConfirm, onCancel }) {
  const canvasRef = useRef(null);
  const loadedImgRef = useRef(null);
  const dragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [imageReady, setImageReady] = useState(false);
  const [loadError, setLoadError] = useState('');

  const isSquare = aspect === 'square';
  const OUTPUT_W = isSquare ? 800 : 1280;
  const OUTPUT_H = isSquare ? 800 : 720;
  const PREVIEW_W = isSquare ? 360 : 560;
  const PREVIEW_H = isSquare ? 360 : 315;

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = loadedImgRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, PREVIEW_W, PREVIEW_H);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, PREVIEW_W, PREVIEW_H);

    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = PREVIEW_W / PREVIEW_H;
    let baseW;
    let baseH;
    if (imgAspect > canvasAspect) {
      baseH = PREVIEW_H;
      baseW = baseH * imgAspect;
    } else {
      baseW = PREVIEW_W;
      baseH = baseW / imgAspect;
    }

    const drawW = baseW * scale;
    const drawH = baseH * scale;
    const drawX = (PREVIEW_W - drawW) / 2 + offset.x;
    const drawY = (PREVIEW_H - drawH) / 2 + offset.y;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    // Subtle rule-of-thirds overlay
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo((PREVIEW_W / 3) * i, 0);
      ctx.lineTo((PREVIEW_W / 3) * i, PREVIEW_H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, (PREVIEW_H / 3) * i);
      ctx.lineTo(PREVIEW_W, (PREVIEW_H / 3) * i);
      ctx.stroke();
    }
  }, [PREVIEW_H, PREVIEW_W, offset.x, offset.y, scale]);

  useEffect(() => {
    let active = true;
    loadedImgRef.current = null;
    setImageReady(false);
    setLoadError('');
    setScale(1);
    setOffset({ x: 0, y: 0 });

    if (!src) return undefined;

    const img = new Image();
    img.onload = () => {
      if (!active) return;
      loadedImgRef.current = img;
      setImageReady(true);
    };
    img.onerror = () => {
      if (!active) return;
      setLoadError('Unable to decode selected image preview. Please choose a JPG, PNG, or WebP image.');
    };
    img.src = src;

    return () => {
      active = false;
    };
  }, [src]);

  useEffect(() => {
    if (!imageReady) return undefined;
    const frameId = requestAnimationFrame(drawCanvas);
    return () => cancelAnimationFrame(frameId);
  }, [imageReady, drawCanvas]);

  const handleMouseDown = (e) => {
    dragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    setOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
  };

  const handleMouseUp = () => {
    dragging.current = false;
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      dragging.current = true;
      lastPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = (e) => {
    if (!dragging.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - lastPos.current.x;
    const dy = e.touches[0].clientY - lastPos.current.y;
    lastPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    setOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
  };

  const handleTouchEnd = () => {
    dragging.current = false;
  };

  const handleConfirm = () => {
    const img = loadedImgRef.current;
    if (!img || !img.naturalWidth) return;

    const offscreen = document.createElement('canvas');
    offscreen.width = OUTPUT_W;
    offscreen.height = OUTPUT_H;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, OUTPUT_W, OUTPUT_H);

    const scaleRatio = OUTPUT_W / PREVIEW_W;
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = PREVIEW_W / PREVIEW_H;
    let baseW;
    let baseH;
    if (imgAspect > canvasAspect) {
      baseH = PREVIEW_H;
      baseW = baseH * imgAspect;
    } else {
      baseW = PREVIEW_W;
      baseH = baseW / imgAspect;
    }

    const drawW = baseW * scale * scaleRatio;
    const drawH = baseH * scale * scaleRatio;
    const drawX = (OUTPUT_W - drawW) / 2 + offset.x * scaleRatio;
    const drawY = (OUTPUT_H - drawH) / 2 + offset.y * scaleRatio;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    offscreen.toBlob(
      (blob) => {
        if (blob) onConfirm(blob);
      },
      'image/jpeg',
      0.92
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 p-4">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div className="flex items-center gap-2">
            <CropIcon size={16} className="text-brand-600" />
            <span className="text-sm font-semibold text-slate-800">Adjust Image Position &amp; Zoom</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close image cropper"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex justify-center bg-slate-900 p-4">
          {loadError ? (
            <div className="grid place-items-center gap-2 py-12 text-center text-rose-300">
              <ImageOff size={28} />
              <p className="text-sm">{loadError}</p>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              width={PREVIEW_W}
              height={PREVIEW_H}
              className="cursor-grab select-none rounded-lg active:cursor-grabbing"
              style={{ maxWidth: '100%', maxHeight: '340px', width: 'auto', height: 'auto', touchAction: 'none' }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            />
          )}
        </div>

        <div className="border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <ZoomOut size={16} className="flex-shrink-0 text-slate-400" />
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.05"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="flex-1 accent-brand-600"
            />
            <ZoomIn size={16} className="flex-shrink-0 text-slate-400" />
            <span className="w-10 text-right font-mono text-xs text-slate-500">{Math.round(scale * 100)}%</span>
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
            <Move size={12} />
            Drag to reposition · Slider to zoom
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3">
          <button
            type="button"
            onClick={() => {
              setScale(1);
              setOffset({ x: 0, y: 0 });
            }}
            className="text-xs font-medium text-slate-500 hover:text-slate-700"
          >
            Reset
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!imageReady || Boolean(loadError)}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              <Check size={14} />
              Use This Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main ImageDropzone component ────────────────────────────────────────────

export default function ImageDropzone({
  previewUrl,
  progress = 0,
  uploading = false,
  onFileSelect,
  aspect = 'video',
  label = 'image',
}) {
  const [editorSrc, setEditorSrc] = useState(null);
  const [pendingFile, setPendingFile] = useState(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  const resolvedPreview = resolveAssetUrl(previewUrl);
  const isSquare = aspect === 'square';

  useEffect(() => {
    setPreviewFailed(false);
  }, [resolvedPreview]);

  useEffect(() => {
    return () => {
      if (editorSrc) URL.revokeObjectURL(editorSrc);
    };
  }, [editorSrc]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    multiple: false,
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles?.[0];
      if (!file) return;
      const objectUrl = URL.createObjectURL(file);
      setEditorSrc(objectUrl);
      setPendingFile(file);
    },
  });

  const handleEditorConfirm = (croppedBlob) => {
    if (editorSrc) URL.revokeObjectURL(editorSrc);
    const croppedFile = new File([croppedBlob], pendingFile?.name || `${label.replace(/\s+/g, '-')}.jpg`, {
      type: 'image/jpeg',
    });
    setEditorSrc(null);
    setPendingFile(null);
    onFileSelect?.(croppedFile);
  };

  const handleEditorCancel = () => {
    if (editorSrc) URL.revokeObjectURL(editorSrc);
    setEditorSrc(null);
    setPendingFile(null);
  };

  return (
    <>
      {editorSrc && (
        <ImageEditor
          src={editorSrc}
          aspect={aspect}
          onConfirm={handleEditorConfirm}
          onCancel={handleEditorCancel}
        />
      )}

      <div
        {...getRootProps()}
        className={`group relative cursor-pointer overflow-hidden rounded-xl border border-dashed bg-slate-50 transition ${
          isDragActive
            ? 'border-brand-500 bg-brand-50'
            : 'border-slate-200 hover:border-brand-400 hover:bg-slate-100'
        }`}
      >
        <input {...getInputProps()} />

        {resolvedPreview && !previewFailed ? (
          <div
            className={`relative mx-auto overflow-hidden ${isSquare ? 'max-w-[240px]' : 'w-full'}`}
            style={{ aspectRatio: isSquare ? '1 / 1' : '16 / 9' }}
          >
            <img
              src={resolvedPreview}
              alt="Preview"
              className="h-full w-full object-cover"
              onError={() => setPreviewFailed(true)}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/0 transition-all duration-200 group-hover:bg-slate-900/40">
              <div className="flex flex-col items-center gap-1 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <UploadCloud size={24} />
                <span className="text-xs font-semibold">Click or drop to replace</span>
              </div>
            </div>
            {uploading && (
              <div className="absolute inset-x-0 bottom-0">
                <div className="h-1 bg-slate-200">
                  <div
                    className="h-full bg-brand-600 transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-white">
                  Uploading... {progress}%
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid place-items-center p-8 text-center" style={{ minHeight: '180px' }}>
            <div className="grid gap-3">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                {previewFailed ? <ImageOff size={24} /> : <UploadCloud size={24} />}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {previewFailed
                    ? 'Image preview could not be loaded'
                    : isDragActive
                      ? 'Drop image here'
                      : `Drag & drop a ${label}`}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {previewFailed
                    ? 'Click or drop a new JPG, PNG, or WebP photo to replace it'
                    : `or click to browse · JPG, PNG, WebP · Auto-cropped to ${isSquare ? '1:1 square' : '16:9'}`}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
