import { useSyncExternalStore } from 'react';
import { isPageScrollLocked, subscribePageScrollLock } from '../lib/scrollLock';

/**
 * Returns true whenever any full-screen overlay/drawer holds a page scroll lock,
 * allowing background WebGL canvases to pause their render loop on mobile.
 */
export function usePageScrollLocked(): boolean {
  return useSyncExternalStore(subscribePageScrollLock, isPageScrollLocked, () => false);
}
