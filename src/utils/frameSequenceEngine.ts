export interface FrameManifest {
  count: number;
  pattern?: string;
  startIndex?: number;
  pad?: number;
  basePath?: string;
}

export type DecodedFrame = ImageBitmap | HTMLImageElement;

export interface FrameSequenceController {
  readonly count: number;
  readonly ready: boolean;
  getFrameAt: (idx: number) => DecodedFrame | null;
  getNearestFrame: (floatIndex: number) => DecodedFrame | null;
  dispose: () => void;
}

function formatFrameUrl(manifest: FrameManifest, zeroBasedIdx: number): string {
  const base = (manifest.basePath ?? '/frames').replace(/\/$/, '');
  const start = manifest.startIndex ?? 1;
  const pad = manifest.pad ?? 4;
  const num = String(zeroBasedIdx + start).padStart(pad, '0');
  if (manifest.pattern) {
    return `${base}/${manifest.pattern.replace('%04d', num).replace('{n}', num)}`;
  }
  return `${base}/f_${num}.webp`;
}

async function decodeFrame(url: string, signal: AbortSignal): Promise<DecodedFrame | null> {
  try {
    const res = await fetch(url, { signal, cache: 'force-cache' });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html')) return null;
    const blob = await res.blob();
    if (blob.size < 256) return null;

    if (typeof createImageBitmap === 'function') {
      try {
        return await createImageBitmap(blob);
      } catch {
        // Fallback below
      }
    }

    return await new Promise<HTMLImageElement | null>((resolve) => {
      const objUrl = URL.createObjectURL(blob);
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(null);
      };
      img.src = objUrl;
    });
  } catch {
    return null;
  }
}

export async function initFrameSequence(
  manifestUrl: string,
  initialPoseFraction: number,
  onFirstFrame: (frame: DecodedFrame) => void
): Promise<FrameSequenceController | null> {
  const abort = new AbortController();

  let manifest: FrameManifest;
  try {
    const res = await fetch(manifestUrl, { signal: abort.signal, cache: 'no-cache' });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html')) return null;
    manifest = (await res.json()) as FrameManifest;
    if (!manifest || !Number.isFinite(manifest.count) || manifest.count < 8) {
      return null;
    }
  } catch {
    return null;
  }

  const count = Math.floor(manifest.count);
  const frames: Array<DecodedFrame | null> = new Array(count).fill(null);
  let disposed = false;
  let firstFired = false;

  const heroIdx = Math.max(0, Math.min(count - 1, Math.round(initialPoseFraction * (count - 1))));

  const loadIndex = async (idx: number) => {
    if (disposed || frames[idx]) return;
    const decoded = await decodeFrame(formatFrameUrl(manifest, idx), abort.signal);
    if (disposed) {
      if (decoded && 'close' in decoded && typeof decoded.close === 'function') {
        decoded.close();
      }
      return;
    }
    if (decoded) {
      frames[idx] = decoded;
      if (!firstFired && idx === heroIdx) {
        firstFired = true;
        onFirstFrame(decoded);
      }
    }
  };

  await loadIndex(heroIdx);
  if (!firstFired) {
    await loadIndex(0);
    if (frames[0]) {
      firstFired = true;
      onFirstFrame(frames[0]);
    }
  }

  if (!firstFired) {
    abort.abort();
    return null;
  }

  const pass1: number[] = [];
  const pass2: number[] = [];
  for (let i = 0; i < count; i++) {
    if (frames[i]) continue;
    if (i % 3 === 0 || i === count - 1) pass1.push(i);
    else pass2.push(i);
  }
  const queue = [...pass1, ...pass2];

  const concurrency = 8;
  let cursor = 0;
  const runWorker = async () => {
    while (!disposed && cursor < queue.length) {
      const idx = queue[cursor++];
      await loadIndex(idx);
    }
  };
  for (let w = 0; w < concurrency; w++) {
    void runWorker();
  }

  const getFrameAt = (idx: number): DecodedFrame | null => {
    if (idx < 0 || idx >= count) return null;
    return frames[idx];
  };

  const getNearestFrame = (floatIndex: number): DecodedFrame | null => {
    const target = Math.max(0, Math.min(count - 1, Math.round(floatIndex)));
    if (frames[target]) return frames[target];
    for (let offset = 1; offset < count; offset++) {
      if (target - offset >= 0 && frames[target - offset]) return frames[target - offset];
      if (target + offset < count && frames[target + offset]) return frames[target + offset];
    }
    return null;
  };

  return {
    get count() {
      return count;
    },
    get ready() {
      return firstFired;
    },
    getFrameAt,
    getNearestFrame,
    dispose: () => {
      disposed = true;
      abort.abort();
      for (let i = 0; i < frames.length; i++) {
        const f = frames[i];
        if (f && 'close' in f && typeof f.close === 'function') {
          try {
            f.close();
          } catch {
            // ignore
          }
        }
        frames[i] = null;
      }
    },
  };
}

/**
 * Redimensiona o canvas apenas quando o viewport muda (ZERO getBoundingClientRect no rAF!).
 */
export function syncCanvasSize(canvas: HTMLCanvasElement, maxDpr = 1.5): void {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
}

/**
 * Desenha frame nítido em modo cover sem forçar reflow, com cross-dissolve opcional apenas em movimento.
 */
export function drawBlendedCover(
  ctx: CanvasRenderingContext2D,
  targetW: number,
  targetH: number,
  frameA: DecodedFrame,
  frameB: DecodedFrame | null,
  blendAlpha: number
): void {
  if (!targetW || !targetH) return;

  const srcW = 'naturalWidth' in frameA ? frameA.naturalWidth : frameA.width;
  const srcH = 'naturalHeight' in frameA ? frameA.naturalHeight : frameA.height;
  if (!srcW || !srcH) return;

  const scale = Math.max(targetW / srcW, targetH / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const dx = (targetW - drawW) * 0.5;
  const dy = (targetH - drawH) * 0.5;

  ctx.globalAlpha = 1;
  ctx.drawImage(frameA, dx, dy, drawW, drawH);

  // Só mistura sub-frame durante movimento real (quando parado blendAlpha === 0 → 100% nítido!)
  if (frameB && frameB !== frameA && blendAlpha > 0.04 && blendAlpha < 0.96) {
    ctx.globalAlpha = blendAlpha;
    ctx.drawImage(frameB, dx, dy, drawW, drawH);
    ctx.globalAlpha = 1;
  }
}
