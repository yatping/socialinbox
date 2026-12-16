// A plain blank cover put up synchronously at document_start, before settings
// load, so the real feed can never paint for a moment before the overlay
// mounts. It holds no content and is removed as soon as the controller has
// taken over (or decided the disguise is off).

const COVER_ID = 'socialinbox-cover';

export function showCover(doc: Document = document): () => void {
  const cover = doc.createElement('div');
  cover.id = COVER_ID;
  // Neutral light grey, close to both mail themes' page background.
  cover.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#f6f7f9;display:block;';
  doc.documentElement.appendChild(cover);
  return () => cover.remove();
}
