import { useEffect } from 'react';

/**
 * Removes the static loading screen from the DOM after the app has mounted.
 * The loading screen is in index.html as #root-loading (sibling of #root).
 */
export function RemoveLoadingScreen() {
  useEffect(() => {
    const el = document.getElementById('root-loading');
    if (el) el.remove();
  }, []);
  return null;
}
