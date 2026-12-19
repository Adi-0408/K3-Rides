import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Move,
} from 'lucide-react';
import { isValidImageSrc } from '../../services/adminFirestore';

export const BANNER_TARGET_WIDTH = 1024;
export const BANNER_TARGET_HEIGHT = 500;
export const MIN_BANNER_ZOOM = 0.4;
export const MAX_BANNER_ZOOM = 3;
const MAX_BAKED_BANNER_LENGTH = 430000;

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function getBaseScale(natW, natH) {
  const safeW = Math.max(1, Number(natW) || BANNER_TARGET_WIDTH);
  const safeH = Math.max(1, Number(natH) || BANNER_TARGET_HEIGHT);
  return Math.min(BANNER_TARGET_WIDTH / safeW, BANNER_TARGET_HEIGHT / safeH);
}

/**
 * Shared drawing routine used by both the live 1024x500 preview canvas
 * and the saved 1024x500 export image so preview and output stay pixel-identical.
 */
function drawBannerFrame(ctx, img, { zoom = 1, panX = 0, panY = 0, bgColor = '#ffffff' }) {
  const natW = Math.max(1, img.naturalWidth || img.width || BANNER_TARGET_WIDTH);
  const natH = Math.max(1, img.naturalHeight || img.height || BANNER_TARGET_HEIGHT);
  const baseScale = getBaseScale(natW, natH);
  const drawW = natW * baseScale * zoom;
  const drawH = natH * baseScale * zoom;
  const centerX = BANNER_TARGET_WIDTH * (0.5 + panX);
  const centerY = BANNER_TARGET_HEIGHT * (0.5 + panY);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, BANNER_TARGET_WIDTH, BANNER_TARGET_HEIGHT);
  ctx.drawImage(img, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
}

/**
 * Renders the source image with the current zoom, pan, and backdrop onto a 1024x500 canvas
 * and returns a compressed data URI ready for Firestore storage and mobile rendering.
 */
export function renderBannerTo1024x500({
  src,
  zoom = 1,
  panX = 0,
  panY = 0,
  bgColor = '#ffffff',
}) {
  return new Promise((resolve, reject) => {
    const cleanSrc = String(src || '').trim();
    if (!cleanSrc) {
      reject(new Error('Please select a banner image first.'));
      return;
    }

    const img = new window.Image();
    if (/^https?:\/\//i.test(cleanSrc)) {
      img.crossOrigin = 'anonymous';
    }

    img.onerror = () => {
      if (/^https?:\/\//i.test(cleanSrc)) {
        const err = new Error(
          'External URL blocked cross-origin loading. Upload the image file directly to crop & zoom to 1024×500.'
        );
        err.code = 'CORS_BLOCKED';
        reject(err);
        return;
      }
      reject(new Error('Invalid image content. Please pick another image file.'));
    };

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = BANNER_TARGET_WIDTH;
      canvas.height = BANNER_TARGET_HEIGHT;
      const ctx = canvas.getContext('2d');
      drawBannerFrame(ctx, img, { zoom, panX, panY, bgColor });

      try {
        for (const quality of [0.92, 0.84, 0.75, 0.65, 0.55]) {
          const webpUri = canvas.toDataURL('image/webp', quality);
          if (webpUri.startsWith('data:image/webp') && webpUri.length <= MAX_BAKED_BANNER_LENGTH) {
            resolve(webpUri);
            return;
          }
        }
        for (const quality of [0.92, 0.84, 0.75, 0.65, 0.52]) {
          const jpgUri = canvas.toDataURL('image/jpeg', quality);
          if (jpgUri.length <= MAX_BAKED_BANNER_LENGTH) {
            resolve(jpgUri);
            return;
          }
        }
        reject(new Error('Compressed 1024×500 banner exceeds size limit. Try a simpler image.'));
      } catch {
        const err = new Error(
          'This external image URL blocks browser canvas export. Upload the image file directly to save custom zoom.'
        );
        err.code = 'CORS_BLOCKED';
        reject(err);
      }
    };

    img.src = cleanSrc;
  });
}

/**
 * Interactive 1024x500 mobile banner preview with live canvas Zoom In/Out, Fit/Fill presets, and drag-to-pan.
 */
const BannerFrameEditor = ({
  src,
  zoom,
  panX,
  panY,
  bgColor,
  onChangeTransform,
}) => {
  const frameRef = useRef(null);
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const loadedImgRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = loadedImgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawBannerFrame(ctx, img, { zoom, panX, panY, bgColor });
  }, [zoom, panX, panY, bgColor]);

  useEffect(() => {
    const cleanSrc = String(src || '').trim();
    loadedImgRef.current = null;
    setImageReady(false);
    setNaturalSize({ width: 0, height: 0 });

    if (!isValidImageSrc(cleanSrc)) return undefined;

    let cancelled = false;
    const img = new window.Image();
    img.onload = () => {
      if (cancelled) return;
      loadedImgRef.current = img;
      setNaturalSize({
        width: Math.max(1, img.naturalWidth || img.width || BANNER_TARGET_WIDTH),
        height: Math.max(1, img.naturalHeight || img.height || BANNER_TARGET_HEIGHT),
      });
      setImageReady(true);
    };
    img.onerror = () => {
      if (cancelled) return;
      loadedImgRef.current = null;
      setImageReady(false);
    };
    img.src = cleanSrc;

    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    if (imageReady) {
      redrawCanvas();
    }
  }, [imageReady, redrawCanvas]);

  const natW = naturalSize.width || BANNER_TARGET_WIDTH;
  const natH = naturalSize.height || BANNER_TARGET_HEIGHT;
  const baseScale = getBaseScale(natW, natH);
  const coverZoom = clamp(
    Math.max(BANNER_TARGET_WIDTH / (natW * baseScale), BANNER_TARGET_HEIGHT / (natH * baseScale)),
    MIN_BANNER_ZOOM,
    MAX_BANNER_ZOOM
  );
  const zoomPercent = Math.round(zoom * 100);

  const handlePointerDown = (e) => {
    if (!imageReady) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: panX,
      origPanY: panY,
    };
    setDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const dx = (e.clientX - dragRef.current.startX) / rect.width;
    const dy = (e.clientY - dragRef.current.startY) / rect.height;
    onChangeTransform({
      panX: clamp(dragRef.current.origPanX + dx, -1, 1),
      panY: clamp(dragRef.current.origPanY + dy, -1, 1),
    });
  };

  const stopDrag = (e) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  };

  const adjustZoom = (nextZoom) => {
    onChangeTransform({
      zoom: Number(clamp(nextZoom, MIN_BANNER_ZOOM, MAX_BANNER_ZOOM).toFixed(2)),
    });
  };

  return (
    <div className="space-y-2.5">
      {/* Dimension indicator bar */}
      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
        <span className="inline-flex items-center gap-1.5 font-bold text-[#0c182c]">
          <Move className="w-4 h-4 text-[#1D4ED8]" />
          <span>Preview Dimension: 1024 × 500 px (Mobile Only)</span>
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-white border border-blue-200 font-mono text-xs font-bold text-[#1D4ED8]">
          {zoomPercent}%
        </span>
      </div>

      {/* Exact 1024 x 500 Live Canvas Preview Frame */}
      <div
        ref={frameRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        style={{
          backgroundColor: imageReady ? bgColor : '#ffffff',
          touchAction: 'none',
        }}
        className={`relative w-full aspect-[1024/500] rounded-xl border-2 border-blue-200 overflow-hidden select-none ${
          imageReady ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
      >
        <canvas
          ref={canvasRef}
          width={BANNER_TARGET_WIDTH}
          height={BANNER_TARGET_HEIGHT}
          className={`w-full h-full block ${imageReady ? '' : 'hidden'}`}
        />

        {!imageReady && (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 space-y-1.5 p-4 text-center">
            <ImageIcon className="w-9 h-9" />
            <span className="text-xs sm:text-sm font-semibold">
              1024 × 500 mobile banner preview appears here
            </span>
          </div>
        )}
      </div>

      {/* Zoom In / Out & Size Adjustment Bar */}
      {imageReady && (
        <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              title="Zoom Out"
              aria-label="Zoom out"
              onClick={() => adjustZoom(zoom - 0.1)}
              disabled={zoom <= MIN_BANNER_ZOOM}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer disabled:opacity-40 shrink-0"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            <input
              type="range"
              aria-label="Banner zoom size"
              min={MIN_BANNER_ZOOM}
              max={MAX_BANNER_ZOOM}
              step="0.02"
              value={zoom}
              onChange={(e) => adjustZoom(parseFloat(e.target.value))}
              className="flex-1 accent-[#1D4ED8] cursor-pointer"
            />

            <button
              type="button"
              title="Zoom In"
              aria-label="Zoom in"
              onClick={() => adjustZoom(zoom + 0.1)}
              disabled={zoom >= MAX_BANNER_ZOOM}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer disabled:opacity-40 shrink-0"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => onChangeTransform({ zoom: 1, panX: 0, panY: 0 })}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold cursor-pointer inline-flex items-center gap-1"
              >
                <Minimize2 className="w-3.5 h-3.5" /> Fit
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeTransform({
                    zoom: Number(coverZoom.toFixed(2)),
                    panX: 0,
                    panY: 0,
                  })
                }
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold cursor-pointer inline-flex items-center gap-1"
              >
                <Maximize2 className="w-3.5 h-3.5" /> Fill 1024×500
              </button>
              <button
                type="button"
                onClick={() => onChangeTransform({ zoom: 1, panX: 0, panY: 0, bgColor: '#ffffff' })}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold cursor-pointer inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-600 font-semibold">Backdrop:</span>
              {[
                { label: 'White', val: '#ffffff' },
                { label: 'Dark', val: '#0f172a' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => onChangeTransform({ bgColor: opt.val })}
                  className={`px-2.5 py-1.5 rounded-lg font-bold border cursor-pointer ${
                    bgColor === opt.val
                      ? 'bg-[#0c182c] text-white border-[#0c182c]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Drag image inside the 1024 × 500 frame to reposition · Saved image exports at exact
            1024 × 500 px for mobile display.
          </p>
        </div>
      )}
    </div>
  );
};

export default BannerFrameEditor;
