/**
 * Reference-counted page scroll lock.
 * Prevents race conditions when transitioning directly from one modal/dialog
 * into another (e.g., Product Modal -> ReserveDrawer) and locks both <html>
 * and <body> so iOS Safari never leaks background scroll behind overlays.
 */
let lockCount = 0;
let prevBodyOverflow = '';
let prevHtmlOverflow = '';
let prevHtmlOverscroll = '';

export function lockPageScroll(): void {
  if (typeof document === 'undefined') return;
  if (lockCount === 0) {
    prevBodyOverflow = document.body.style.overflow;
    prevHtmlOverflow = document.documentElement.style.overflow;
    prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
  }
  lockCount += 1;
}

export function unlockPageScroll(): void {
  if (typeof document === 'undefined') return;
  if (lockCount <= 0) {
    lockCount = 0;
    return;
  }
  lockCount -= 1;
  if (lockCount === 0) {
    document.body.style.overflow = prevBodyOverflow;
    document.documentElement.style.overflow = prevHtmlOverflow;
    document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
  }
}
