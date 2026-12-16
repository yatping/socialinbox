// Turns an uploaded image into the small PNGs stored as the custom logo.
// Re-drawing through a canvas means only plain pixels are kept: an uploaded
// SVG cannot carry script or external references into the page.
import { t } from '../core/i18n';
import { fitWithin, ICON_SIZE, LOGO_MAX } from '../core/branding';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

export async function processLogo(file: File): Promise<{ logo: string; icon: string }> {
  if (!file.type.startsWith('image/')) throw new Error(t('Choose an image file (PNG, JPEG, SVG or WebP).'));
  if (file.size > MAX_FILE_BYTES) throw new Error(t('That image is over 5 MB. Choose a smaller one.'));

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error(t('That image could not be read.'));
    });
    // SVGs without a size report 0; give them a sensible box.
    const w = img.naturalWidth || 300;
    const h = img.naturalHeight || 100;

    const logoSize = fitWithin(w, h, LOGO_MAX.width, LOGO_MAX.height);
    const logo = draw(logoSize.width, logoSize.height, (ctx) =>
      ctx.drawImage(img, 0, 0, logoSize.width, logoSize.height),
    );

    const iconFit = fitWithin(w, h, ICON_SIZE, ICON_SIZE);
    const icon = draw(ICON_SIZE, ICON_SIZE, (ctx) =>
      ctx.drawImage(
        img,
        (ICON_SIZE - iconFit.width) / 2,
        (ICON_SIZE - iconFit.height) / 2,
        iconFit.width,
        iconFit.height,
      ),
    );
    return { logo, icon };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function draw(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error(t('Your browser could not process the image.'));
  ctx.imageSmoothingQuality = 'high';
  paint(ctx);
  return canvas.toDataURL('image/png');
}
