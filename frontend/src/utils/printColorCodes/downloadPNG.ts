import { PrintColorCode } from './types';
import { isLight } from './colorUtils';

const A4_HEIGHT = 1123;

function createRowElement(cc: PrintColorCode, isBlackAndWhite: boolean): HTMLDivElement {
  const row = document.createElement('div');
  row.style.display = 'flex';
  row.style.alignItems = 'center';
  row.style.gap = '10px';
  row.style.marginBottom = '3px';
  row.style.padding = '1px 2px';
  row.style.borderBottom = 'none';

  const fillColor = isBlackAndWhite ? '#ffffff' : cc.hexColor;
  const textColor = isBlackAndWhite ? '#000' : (isLight(cc.hexColor) ? '#000' : '#fff');
  const outlineColor = isBlackAndWhite ? '#000' : 'rgba(0,0,0,0.20)';

  const colorBox = document.createElement('div');
  colorBox.style.width = '33px'; //размер квадрата цвета
  colorBox.style.height = '33px';
  colorBox.style.background = fillColor;
  colorBox.style.borderRadius = '4px';
  colorBox.style.border = `1px solid ${outlineColor}`;
  colorBox.style.display = 'flex';
  colorBox.style.alignItems = 'center';
  colorBox.style.justifyContent = 'center';
  colorBox.style.flexShrink = '0';

  const codeText = document.createElement('span');
  codeText.textContent = cc.colorCode;
  codeText.style.color = textColor;
  codeText.style.fontWeight = 'bold';
  codeText.style.fontSize = '12px';
  codeText.style.fontFamily = 'Google Sans, sans-serif';
  colorBox.appendChild(codeText);

  const makeChip = (text: string, bgColor: string, fontFamily?: string): HTMLSpanElement => {
    const chip = document.createElement('span');
    chip.textContent = text;
    chip.style.fontSize = '16px';
    chip.style.fontWeight = '500';
    chip.style.width   = '80px';
    chip.style.padding = '3px 8px'; // увеличиваем вертикальный padding для более "пухлого" вида
    chip.style.borderRadius = '10px';
    chip.style.border = '1px solid #bbb';
    chip.style.background = bgColor;
    chip.style.color = '#333';
    chip.style.whiteSpace = 'nowrap';
     if (fontFamily) {
    chip.style.fontFamily = fontFamily;
  }
    return chip;
  };

  const tagsWrap = document.createElement('div');
  tagsWrap.style.display = 'flex';
  tagsWrap.style.gap = '2px';
  tagsWrap.style.flexWrap = 'wrap';
  tagsWrap.style.flex = '1';

  if (cc.markerNumber) tagsWrap.appendChild(makeChip(cc.markerNumber, '#fff'));
  tagsWrap.appendChild(
    makeChip(
      cc.markerType || '',
      '#fef7ff',
      "'Pacifico', sans-serif"
    )
  );

  row.appendChild(colorBox);
  row.appendChild(tagsWrap);

  return row;
}

async function toDataUrl(url: string): Promise<string> {
  try {
    const resp = await fetch(url);
    const blob = await resp.blob();
    return new Promise<string>((res) => {
      const reader = new FileReader();
      reader.onload = () => res(reader.result as string);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

function buildMaterialsBlock(
  pageInfo: HTMLElement,
  materials: string[],
  isBlackAndWhite: boolean,
): void {
  const label = document.createElement('p');
  label.textContent = 'Materials:';
  label.style.margin = '40px 0 8px 0';
  label.style.fontSize = '22px';
  label.style.fontFamily = "'Pacifico', sans-serif";
  label.style.color = '#444';
  pageInfo.appendChild(label);

  if (materials.length > 0) {
    const matList = document.createElement('div');
    matList.style.display = 'flex';
    matList.style.flexWrap = 'wrap';
    matList.style.gap = '6px';
    materials.forEach(m => {
      const chip = document.createElement('span');
      chip.textContent = m;
      chip.style.fontSize = '13px';
      chip.style.padding = '3px 10px';
      chip.style.borderRadius = '12px';
      chip.style.border = '1px solid #bbb';
      chip.style.background = '#fff';
      chip.style.color = '#333';
      chip.style.fontFamily = "'Pacifico', sans-serif";
      matList.appendChild(chip);
    });
    pageInfo.appendChild(matList);
  } else {
    for (let i = 0; i < 3; i++) {
      const line = document.createElement('div');
      line.style.borderBottom = '1px solid #bbb';
      line.style.height = '20px';
      line.style.marginBottom = i < 2 ? '10px' : '0';
      pageInfo.appendChild(line);
    }
  }
}

function addBubbles(container: HTMLDivElement): void {
  const colors = ['#ffd6e7', '#d6eaff', '#e4d6ff', '#d6f5e4', '#fff3d6', '#ffd6d6', '#d6f0ff'];
  // Seeded pseudo-random for consistent layout
  let seed = 42;
  const rand = () => { seed = (seed * 1664525 + 1013904223) & 0xffffffff; return (seed >>> 0) / 0xffffffff; };

  container.style.position = 'relative';
  container.style.overflow = 'hidden';

  for (let i = 0; i < 28; i++) {
    const size = 18 + rand() * 70;
    const bubble = document.createElement('div');
    bubble.style.position = 'absolute';
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.borderRadius = '50%';
    bubble.style.left = `${rand() * 100}%`;
    bubble.style.top = `${rand() * 100}%`;
    bubble.style.background = colors[Math.floor(rand() * colors.length)];
    bubble.style.opacity = String(0.18 + rand() * 0.22);
    bubble.style.pointerEvents = 'none';
    bubble.style.zIndex = '0';
    container.insertBefore(bubble, container.firstChild);
  }

  // Wrap existing content in a z-index layer so it sits above bubbles
  const content = document.createElement('div');
  content.style.position = 'relative';
  content.style.zIndex = '1';
  while (container.children.length > 28) {
    content.appendChild(container.children[28]);
  }
  container.appendChild(content);
}

async function createMultiPagePNG(
  colorCodes: PrintColorCode[],
  pageNumber: string | number | undefined,
  paintTitle: string,
  isBlackAndWhite: boolean,
  imageUrl: string | undefined,
  pageTitle: string | undefined,
  coverImageUrl: string | undefined,
  numColumns: number,
  materials: string[],
  backgroundImageUrl: string | undefined,
  backgroundOpacity: number,
): Promise<Blob[]> {
  const { default: html2canvas } = await import('html2canvas');

  const blobs: Blob[] = [];
  let currentPageRows: HTMLDivElement[] = [];
  let pageIdx = 1;

  const [resolvedImageUrl, resolvedCoverUrl] = await Promise.all([
    imageUrl ? toDataUrl(imageUrl) : Promise.resolve(undefined),
    coverImageUrl ? toDataUrl(coverImageUrl) : Promise.resolve(undefined),
  ]);

  const createPageContainer = (rows: HTMLDivElement[], isFirstPage: boolean, fillPage = false): HTMLDivElement => {
    const pageContainer = document.createElement('div');
    pageContainer.style.position = 'absolute';
    pageContainer.style.left = '-9999px';
    pageContainer.style.background = 'white';
    pageContainer.style.padding = '24px';
    pageContainer.style.fontFamily = "'Google Sans', sans-serif";
    pageContainer.style.width = '794px';
    pageContainer.style.boxSizing = 'border-box';
    pageContainer.style.position = 'relative';
    if (fillPage) pageContainer.style.height = `${A4_HEIGHT}px`;

    if (isFirstPage) {
      if (resolvedImageUrl) {
        const pageSection = document.createElement('div');
        pageSection.style.display = 'flex';
        pageSection.style.gap = '30px';
        pageSection.style.marginBottom = '16px';
        pageSection.style.alignItems = 'flex-start';

        const imgWrap = document.createElement('div');
        imgWrap.style.flex = '0 0 35%'; // фиксированная ширина для изображения, чтобы не занимало слишком много места
        const img = document.createElement('img');
        img.src = resolvedImageUrl;
        img.style.width = '100%';
        img.style.borderRadius = '8px';
        img.style.display = 'block';
        if (isBlackAndWhite) img.style.filter = 'grayscale(100%)';
        imgWrap.appendChild(img);

        const rightCol = document.createElement('div');
        rightCol.style.flex = '1';
        rightCol.style.display = 'flex';
        rightCol.style.flexDirection = 'column';
        rightCol.style.alignItems = 'flex-start';
        rightCol.style.gap = '20px';

        // Cover circle + title + hearts
        const coverBlock = document.createElement('div');
        coverBlock.style.display = 'flex';
        coverBlock.style.alignItems = 'center';
        coverBlock.style.gap = '10px';
        coverBlock.style.flexShrink = '0';

        const coverCircle = document.createElement('div');
        coverCircle.style.width = '70px';
        coverCircle.style.height = '70px';
        coverCircle.style.borderRadius = '50%';
        coverCircle.style.overflow = 'hidden';
        coverCircle.style.flexShrink = '0';
        coverCircle.style.border = '2px solid #ddd';
        coverCircle.style.background = '#eee';
        coverCircle.style.objectFit = 'cover';
        if (resolvedCoverUrl) {
          const coverImg = document.createElement('img');
          coverImg.src = resolvedCoverUrl;
          coverImg.style.width = '100%';
          coverImg.style.height = '100%';
          coverImg.style.objectFit = 'cover';
          if (isBlackAndWhite) coverImg.style.filter = 'grayscale(100%)';
          coverCircle.appendChild(coverImg);
        }

        const coverText = document.createElement('div');
        const titleEl = document.createElement('div');
        titleEl.textContent = paintTitle;
        titleEl.style.fontSize = '24px';
        titleEl.style.fontFamily = "'Pacifico', cursive";
        titleEl.style.fontWeight = 'bold';
        const heartsEl = document.createElement('div');
        heartsEl.textContent = '♡♡♡♡♡';
        heartsEl.style.fontSize = '40px';
        heartsEl.style.letterSpacing = '5px';
        heartsEl.style.color = '#ccc';
        coverText.appendChild(titleEl);
        coverText.appendChild(heartsEl);
        coverBlock.appendChild(coverCircle);
        coverBlock.appendChild(coverText);

        // Page number + title + materials
        const pageInfo = document.createElement('div');
        const pageNumP = document.createElement('p');
        pageNumP.textContent = `Page ${pageNumber} - ${pageTitle}`;
        pageNumP.style.margin = '20px 0 12px 0';
        pageNumP.style.fontSize = '22px';
        pageNumP.style.fontFamily = "'Pacifico', sans-serif";
        pageNumP.style.color = '#444';
        pageInfo.appendChild(pageNumP);
        buildMaterialsBlock(pageInfo, materials, isBlackAndWhite);

        rightCol.appendChild(coverBlock);
        rightCol.appendChild(pageInfo);
        pageSection.appendChild(imgWrap);
        pageSection.appendChild(rightCol);
        pageContainer.appendChild(pageSection);
      }

      const colorsLabel = document.createElement('div');
      colorsLabel.textContent = `Colors: ${colorCodes.length}`;
      colorsLabel.style.fontFamily = "'Pacifico', sans-serif";
      colorsLabel.style.fontSize = '18px';
      colorsLabel.style.fontWeight = 'normal';
      colorsLabel.style.marginBottom = '8px';
      colorsLabel.style.color = '#333';
      pageContainer.appendChild(colorsLabel);
    }

    const grid = document.createElement('div');
    grid.style.display = 'flex';
    grid.style.gap = '4px';

    const colSize = Math.ceil(rows.length / numColumns);
    for (let i = 0; i < numColumns; i++) {
      const col = document.createElement('div');
      col.style.flex = '1';
      rows.slice(i * colSize, (i + 1) * colSize).forEach(row => col.appendChild(row.cloneNode(true)));
      grid.appendChild(col);
    }

    pageContainer.appendChild(grid);
    addBubbles(pageContainer);

    if (backgroundImageUrl) {
      const background = document.createElement('div');
      background.style.position = 'absolute';
      background.style.inset = '0';
      background.style.backgroundImage = `url("${backgroundImageUrl}")`;
      background.style.backgroundSize = 'cover';
      background.style.backgroundPosition = 'center';
      background.style.backgroundRepeat = 'no-repeat';
      background.style.opacity = String(backgroundOpacity);
      background.style.pointerEvents = 'none';
      background.style.zIndex = '0';
      pageContainer.insertBefore(background, pageContainer.lastElementChild);
    }

    return pageContainer;
  };

  const measurePageHeight = (container: HTMLDivElement): number => {
    document.body.appendChild(container);
    const height = container.offsetHeight;
    document.body.removeChild(container);
    return height;
  };

  const renderPage = async (rows: HTMLDivElement[], isFirstPage: boolean): Promise<void> => {
    const pageContainer = createPageContainer(rows, isFirstPage, true);
    document.body.appendChild(pageContainer);

    const contentCanvas = await html2canvas(pageContainer, { scale: 2, backgroundColor: '#ffffff' });
    document.body.removeChild(pageContainer);

    const a4Canvas = document.createElement('canvas');
    a4Canvas.width = contentCanvas.width;
    a4Canvas.height = A4_HEIGHT * 2;

    const ctx = a4Canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, a4Canvas.width, a4Canvas.height);
      ctx.drawImage(contentCanvas, 0, 0);
    }

    await new Promise<void>(resolve => {
      a4Canvas.toBlob(blob => {
        if (blob) blobs.push(blob);
        resolve();
      }, 'image/png');
    });
  };

  for (const cc of colorCodes) {
    const row = createRowElement(cc, isBlackAndWhite);
    currentPageRows.push(row);

    const testContainer = createPageContainer(currentPageRows, pageIdx === 1);
    const pageHeight = measurePageHeight(testContainer);

    if (pageHeight > A4_HEIGHT + 50 && currentPageRows.length > 1) {
      currentPageRows.pop();
      await renderPage(currentPageRows, pageIdx === 1);
      pageIdx++;
      currentPageRows = [row];
    }
  }

  if (currentPageRows.length > 0) {
    await renderPage(currentPageRows, pageIdx === 1);
  }

  return blobs;
}

async function downloadBlobs(blobs: Blob[], baseName: string): Promise<void> {
  if (blobs.length === 1) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blobs[0]);
    link.download = `${baseName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  } else {
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    blobs.forEach((blob, idx) => zip.file(`${baseName}_part${idx + 1}.png`, blob));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(zipBlob);
    link.download = `${baseName}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }
}

export async function downloadColorCodesAsPNG(
  colorCodes: PrintColorCode[],
  pageNumber: string | number | undefined,
  paintTitle: string,
  imageUrl?: string,
  pageTitle?: string,
  coverImageUrl?: string,
  materials: string[] = [],
  backgroundImageUrl?: string,
  backgroundOpacity = 0.2,
): Promise<void> {
  const numColumns = colorCodes.length > 34 ? 3 : 2;
  try {
    const blobs = await createMultiPagePNG(colorCodes, pageNumber, paintTitle, false, imageUrl, pageTitle, coverImageUrl, numColumns, materials, backgroundImageUrl, backgroundOpacity);
    await downloadBlobs(blobs, `${paintTitle}_page_${pageNumber}`);
  } catch (error) {
    console.error('Error downloading PNG:', error);
    alert('Ошибка при скачивании PNG');
  }
}

export async function downloadColorCodesTemplatePNG(
  colorCodes: PrintColorCode[],
  pageNumber: string | number | undefined,
  paintTitle: string,
  imageUrl?: string,
  pageTitle?: string,
  coverImageUrl?: string,
  backgroundImageUrl?: string,
  backgroundOpacity = 0.2,
): Promise<void> {
  const template = colorCodes.map(cc => ({ ...cc, markerNumber: '', markerType: '' }));
  const numColumns = template.length > 34 ? 3 : 2;
  try {
    const blobs = await createMultiPagePNG(template, pageNumber, paintTitle, false, imageUrl, pageTitle, coverImageUrl, numColumns, [], backgroundImageUrl, backgroundOpacity);
    await downloadBlobs(blobs, `${paintTitle}_page_${pageNumber}_template`);
  } catch (error) {
    console.error('Error downloading template PNG:', error);
    alert('Ошибка при скачивании шаблона');
  }
}
