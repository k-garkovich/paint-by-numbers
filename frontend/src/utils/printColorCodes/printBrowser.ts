import { PrintColorCode } from './types';
import { isLight } from './colorUtils';

function buildCoverBlock(paintTitle: string, coverImageUrl?: string, bw?: boolean, rating = 0): string {
  const safeRating = Math.max(0, Math.min(5, Math.round(rating)));
  const hearts = `${'♥'.repeat(safeRating)}${'♡'.repeat(5 - safeRating)}`;
  const coverHtml = coverImageUrl
    ? `<img src="${coverImageUrl}" style="width:70px;height70px;border-radius:50%;object-fit:cover;border:2px solid #ddd;display:block;${bw ? 'filter:grayscale(100%);' : ''}" />`
    : `<div style="width:70px;height:70px;border-radius:50%;background:#eee;border:2px solid #ddd;"></div>`;
  return `
    <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
      ${coverHtml}
      <div>
        <div style="font-size:24px;font-family:'Pacifico',cursive;margin-bottom:4px;">${paintTitle}</div>
        <div style="font-size:30px;letter-spacing:5px;color:${bw ? '#222' : '#e91e63'};">${hearts}</div>
      </div>
    </div>`;
}

function buildMaterialsHtml(materials: string[], bw?: boolean): string {
  if (materials.length === 0) {
    return `
      <div style="border-bottom:1px solid #bbb;margin-bottom:10px;height:20px;"></div>
      <div style="border-bottom:1px solid #bbb;margin-bottom:10px;height:20px;"></div>
      <div style="border-bottom:1px solid #bbb;height:20px;"></div>`;
  }
  const chips = materials
    .map(m => `<span style="font-size:13px;padding:3px 10px;border-radius:12px;border:1px solid #bbb;background:${bw ? '#f5f5f5' : '#f0f4ff'};color:#333;">${m}</span>`)
    .join('');
  return `<div style="display:flex;flex-wrap:wrap;gap:6px;">${chips}</div>`;
}

export function printColorCodes(
  colorCodes: PrintColorCode[],
  pageNumber: string | number | undefined,
  paintTitle: string,
  imageUrl?: string,
  pageTitle?: string,
  coverImageUrl?: string,
  materials: string[] = [],
  backgroundImageUrl?: string,
  backgroundOpacity = 0.2,
  rating = 0,
): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const rows = colorCodes.map(cc => `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:1px;padding:1px 2px;border:1px solid #ddd;border-radius:4px;break-inside:avoid;">
      <div style="width:20px;height:20px;background:${cc.hexColor};border-radius:3px;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid rgba(0,0,0,0.15);-webkit-print-color-adjust:exact;print-color-adjust:exact;">
        <span style="color:${isLight(cc.hexColor) ? '#000' : '#fff'};font-weight:bold;font-size:12px;">${cc.colorCode}</span>
      </div>
      <span style="font-size:12px;">${cc.markerNumber || ''}</span>
      ${cc.markerType ? `<span style="font-size:11px;color:#888;margin-left:auto;">${cc.markerType}</span>` : ''}
    </div>`).join('');

  const pageSection = imageUrl ? `
    <div style="display:flex;gap:24px;margin-bottom:16px;align-items:flex-start;">
      <div style="flex:0 0 40%;"><img src="${imageUrl}" style="width:100%;border-radius:8px;display:block;" /></div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${buildCoverBlock(paintTitle, coverImageUrl, false, rating)}
        <div>
          <p style="margin:0 0 12px 0;font-size:15px;color:#444;">Страница ${pageNumber} - ${pageTitle}</p>
          <p style="margin:0 0 8px 0;font-size:16px;font-weight:bold;color:#333;">Материалы</p>
          ${buildMaterialsHtml(materials)}
        </div>
      </div>
    </div>` : `<p style="margin-bottom:12px;font-size:15px;">Страница ${pageNumber} - ${pageTitle}</p>${buildCoverBlock(paintTitle, undefined, false, rating)}`;

  printWindow.document.open();
  const backgroundStyle = backgroundImageUrl
    ? `background-image:url("${backgroundImageUrl}");background-size:cover;background-position:center;opacity:${backgroundOpacity};`
    : '';

  printWindow.document.write(`<!DOCTYPE html>
<html><head>
  <meta charset="utf-8">
  <title>${paintTitle} - Страница № ${pageNumber}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&family=Story+Script&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Google Sans', sans-serif; padding: 24px; margin: 0; position: relative; }
    .background { position: fixed; inset: 0; z-index: -1; background-repeat: no-repeat; ${backgroundStyle} }
    .colors-title { font-size: 14px; font-weight: bold; margin-bottom: 8px; color: #333; }
    .grid { column-count: 2; column-gap: 16px; column-fill: auto; }
  </style>
</head><body>
  <div class="background"></div>
  ${pageSection}
  <div class="colors-title">Цвета (${colorCodes.length}):</div>
  <div class="grid">${rows}</div>
  <script>window.addEventListener('load',()=>{window.print();window.close();});<\/script>
</body></html>`);
  printWindow.document.close();
}

export function printColorCodesBlackAndWhite(
  colorCodes: PrintColorCode[],
  pageNumber: string | number | undefined,
  paintTitle: string,
  imageUrl?: string,
  pageTitle?: string,
  coverImageUrl?: string,
  materials: string[] = [],
  backgroundImageUrl?: string,
  backgroundOpacity = 0.2,
  rating = 0,
): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const rows = colorCodes.map(cc => `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:1px;padding:1px 2px;border:1px solid #ddd;border-radius:4px;break-inside:avoid;">
      <div style="width:20px;height:20px;background:#ffffff;border-radius:3px;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid #000;">
        <span style="color:#000;font-weight:bold;font-size:10px;">${cc.colorCode}</span>
      </div>
      <span style="font-size:12px;">${cc.markerNumber || ''}</span>
      ${cc.markerType ? `<span style="font-size:11px;color:#888;margin-left:auto;">${cc.markerType}</span>` : ''}
    </div>`).join('');

  const pageSection = imageUrl ? `
    <div style="display:flex;gap:24px;margin-bottom:16px;align-items:flex-start;">
      <div style="flex:0 0 40%;"><img src="${imageUrl}" style="width:100%;border-radius:8px;display:block;filter:grayscale(100%);" /></div>
      <div style="display:flex;align-items:center;gap:16px;">
        ${buildCoverBlock(paintTitle, coverImageUrl, true, rating)}
        <div>
          <p style="margin:0 0 12px 0;font-size:15px;color:#444;">Страница ${pageNumber} - ${pageTitle}</p>
          <p style="margin:0 0 8px 0;font-size:16px;font-weight:bold;color:#333;">Материалы</p>
          ${buildMaterialsHtml(materials, true)}
        </div>
      </div>
    </div>` : `<p style="margin-bottom:12px;font-size:15px;">Страница ${pageNumber} - ${pageTitle}</p>${buildCoverBlock(paintTitle, undefined, true, rating)}`;

  printWindow.document.open();
  const backgroundStyle = backgroundImageUrl
    ? `background-image:url("${backgroundImageUrl}");background-size:cover;background-position:center;opacity:${backgroundOpacity};`
    : '';

  printWindow.document.write(`<!DOCTYPE html>
<html><head>
  <meta charset="utf-8">
  <title>${paintTitle} - ${pageNumber}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&family=Story+Script&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Google Sans', sans-serif; padding: 24px; margin: 0; position: relative; }
    .background { position: fixed; inset: 0; z-index: -1; background-repeat: no-repeat; ${backgroundStyle} }
    .colors-title { font-size: 14px; font-weight: bold; margin-bottom: 8px; color: #333; }
    .grid { column-count: 2; column-gap: 16px; column-fill: auto; }
  </style>
</head><body>
  <div class="background"></div>
  ${pageSection}
  <div class="colors-title">${colorCodes.length} colors:</div>
  <div class="grid">${rows}</div>
  <script>window.addEventListener('load',()=>{window.print();window.close();});<\/script>
</body></html>`);
  printWindow.document.close();
}
