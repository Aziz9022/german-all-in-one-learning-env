import DOMPurify from 'dompurify';
import { resolvePublicAssetUrl } from './assetUrl';

/**
 * Sanitizes imported textbook HTML strictly before rendering.
 * Strips scripts, inline event handlers, and blocks untrusted image sources.
 */
export function sanitizeChapterHtml(rawHtml: string): string {
  const baseImagePrefix = resolvePublicAssetUrl('book-assets/images/');

  DOMPurify.addHook('uponSanitizeAttribute', (node, data) => {
    if (node.tagName === 'IMG' && data.attrName === 'src') {
      const val = data.attrValue.trim();
      if (val.startsWith('/book-assets/images/') || val.startsWith('book-assets/images/')) {
        data.attrValue = resolvePublicAssetUrl(val);
      } else if (!val.startsWith(baseImagePrefix)) {
        data.keepAttr = false;
      }
    }
  });

  const clean = DOMPurify.sanitize(rawHtml, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['style', 'onerror', 'onload', 'onclick'],
    ADD_ATTR: [
      'data-book-chapter',
      'data-book-anchor',
      'data-img-kind',
      'data-seg-id',
      'data-seg-type',
      'loading',
      'target',
      'rel',
    ],
  });

  DOMPurify.removeAllHooks();
  return clean;
}
