/**
 * Resolves a path to an asset inside Vite's `public/` directory using
 * `import.meta.env.BASE_URL`, avoiding double slashes or duplicated base paths.
 */
export function resolvePublicAssetUrl(assetPath: string): string {
  const base = `${(import.meta.env.BASE_URL || '/').replace(/\/+$/, '')}/`;
  const trimmed = assetPath.trim();

  if (base !== '/' && trimmed.startsWith(base)) {
    return trimmed;
  }

  return `${base}${trimmed.replace(/^\/+/, '')}`;
}
