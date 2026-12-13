export const SCRUB_HERO_POSE = 0.14;
export const SCRUB_END_CAP = 0.99;

export interface SeekDecisionInput {
  desiredTime: number;
  currentTime: number;
  isSeeking: boolean;
  videoSeeking: boolean;
  nowMs: number;
  lastSeekWallMs: number;
  minIntervalMs?: number;
  minDeltaSec?: number;
  watchdogMs?: number;
}

export interface SeekDecision {
  dispatch: boolean;
  watchdogTripped: boolean;
}

/**
 * Mapeia o progresso suavizado do scroll (0..1) para o timestamp seguro do vídeo (segundos).
 * Evita NaN e mantém o vídeo dentro da janela segura [startFrac..endFrac].
 */
export function computeTargetVideoTime(
  scrollProgress: number,
  duration: number,
  startFrac = SCRUB_HERO_POSE,
  endFrac = SCRUB_END_CAP
): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  const clampedScroll = Math.max(0, Math.min(1, Number.isFinite(scrollProgress) ? scrollProgress : 0));
  const videoProg = Math.max(0, Math.min(1, (clampedScroll - 0.03) / 0.93));
  const targetFrac = startFrac + videoProg * (endFrac - startFrac);
  return Math.max(0, Math.min(duration * endFrac, targetFrac * duration));
}

/**
 * Decide de forma determinística se o decoder pode receber o próximo seek:
 * - Usa throttle de relógio real (wall-clock), nunca delta artificial do vídeo
 * - Impede empilhamento enquanto o decoder ainda está em seeking
 * - Recupera automaticamente via watchdog se o navegador abandonar um evento seeked
 */
export function shouldDispatchSeek(input: SeekDecisionInput): SeekDecision {
  const {
    desiredTime,
    currentTime,
    isSeeking,
    videoSeeking,
    nowMs,
    lastSeekWallMs,
    minIntervalMs = 16,
    minDeltaSec = 0.012,
    watchdogMs = 420,
  } = input;

  if (!Number.isFinite(desiredTime) || !Number.isFinite(currentTime)) {
    return { dispatch: false, watchdogTripped: false };
  }

  const elapsed = nowMs - lastSeekWallMs;
  const watchdogTripped = isSeeking && elapsed >= watchdogMs;
  const busy = (isSeeking && !watchdogTripped) || videoSeeking;

  if (busy) {
    return { dispatch: false, watchdogTripped };
  }

  const delta = Math.abs(desiredTime - currentTime);
  if (delta < minDeltaSec) {
    return { dispatch: false, watchdogTripped };
  }

  if (elapsed < minIntervalMs && lastSeekWallMs > 0) {
    return { dispatch: false, watchdogTripped };
  }

  return { dispatch: true, watchdogTripped };
}
