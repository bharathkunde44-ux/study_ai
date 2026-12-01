import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Set up worker for pdfjs-dist
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

export interface ParsedAttachment {
  file?: File; // Original browser File object
  name: string;
  size: string;
  type: 'docx' | 'doc' | 'pdf' | 'text' | 'image' | 'unsupported';
  mimeType: string;
  content?: string;
  imageData?: string; // Raw Base64 string without data: prefix for Gemini Vision
  previewUrl?: string; // Data URL for image rendering
  isScanned?: boolean;
  tableCount?: number;
  imageCount?: number;
  status: 'parsing' | 'ready' | 'error';
  errorMsg?: string;
  extractedLength?: number;
}

/**
 * Converts HTML extracted by mammoth to Markdown, preserving tables, headings, and lists.
 */
const convertHtmlToMarkdown = (html: string): { markdown: string; tableCount: number; imageCount: number } => {
  let tableCount = 0;
  let imageCount = 0;

  // Count images in HTML
  const imgMatches = html.match(/<img[^>]*>/gi);
  if (imgMatches) imageCount = imgMatches.length;

  // Convert HTML <table>...</table> into clean Markdown tables
  let md = html.replace(/<table[^>]*>(.*?)<\/table>/gis, (_, tableContent) => {
    tableCount++;
    const rows: string[][] = [];
    const trMatches = tableContent.match(/<tr[^>]*>(.*?)<\/tr>/gis);

    if (trMatches) {
      trMatches.forEach((trHtml: string) => {
        const cells: string[] = [];
        const cellMatches = trHtml.match(/<t[dh][^>]*>(.*?)<\/t[dh]>/gis);
        if (cellMatches) {
          cellMatches.forEach((cellHtml: string) => {
            const cellText = cellHtml.replace(/<[^>]+>/g, '').trim();
            cells.push(cellText);
          });
        }
        if (cells.length > 0) rows.push(cells);
      });
    }

    if (rows.length === 0) return '';

    let tableMd = '\n\n';
    const headerRow = rows[0];
    tableMd += `| ${headerRow.join(' | ')} |\n`;
    tableMd += `| ${headerRow.map(() => '---').join(' | ')} |\n`;

    for (let i = 1; i < rows.length; i++) {
      tableMd += `| ${rows[i].join(' | ')} |\n`;
    }
    tableMd += '\n\n';
    return tableMd;
  });

  // Convert headings, paragraphs, and list items
  md = md
    .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '\n# $1\n')
    .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n## $1\n')
    .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '\n### $1\n')
    .replace(/<p[^>]*>(.*?)<\/p>/gi, '\n$1\n')
    .replace(/<li[^>]*>(.*?)<\/li>/gi, '\n- $1')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { markdown: md, tableCount, imageCount };
};

/**
 * Parses DOCX files using mammoth to extract raw text, headings, lists, tables, and embedded images.
 */
export const parseDocx = async (file: File): Promise<{ text: string; tableCount: number; imageCount: number }> => {
  console.log('[DOCX] Parsing started');
  const arrayBuffer = await file.arrayBuffer();

  const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
  const rawTextResult = await mammoth.extractRawText({ arrayBuffer });

  const { markdown, tableCount, imageCount } = convertHtmlToMarkdown(htmlResult.value || '');
  console.log(`[DOCX] Tables found: ${tableCount}`);
  console.log(`[DOCX] Images found: ${imageCount}`);

  const finalText = (markdown.length > rawTextResult.value.length ? markdown : rawTextResult.value).trim();

  if (!finalText) {
    throw new Error('Empty document. No readable text found inside this DOCX file.');
  }

  return { text: finalText, tableCount, imageCount };
};

/**
 * Parses PDF files page-by-page using pdfjs-dist.
 */
export const parsePdf = async (file: File): Promise<{ text: string; isScanned: boolean }> => {
  console.log('[PDF] Parsing started');
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;

  let fullText = '';
  const numPages = pdfDoc.numPages;

  for (let i = 1; i <= numPages; i++) {
    const page = await pdfDoc.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => item.str || '')
      .join(' ');
    fullText += `--- Page ${i} ---\n${pageText}\n\n`;
  }

  const trimmedText = fullText.trim();
  const isScanned = trimmedText.replace(/--- Page \d+ ---/g, '').trim().length < 15;

  if (isScanned) {
    console.log('[PDF] Scanned / Image-based PDF detected');
    return {
      text: 'This PDF appears to be scanned or image-based. OCR is required to read its text.',
      isScanned: true,
    };
  }

  console.log(`[PDF] Extraction successful. Length: ${trimmedText.length}`);
  return { text: trimmedText, isScanned: false };
};

/**
 * Reads plain text files (TXT, MD, CSV, JSON, code files) using FileReader UTF-8.
 */
export const parseTextFile = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = (e.target?.result as string) || '';
      resolve(text);
    };
    reader.onerror = () => reject(new Error('Failed to read text file.'));
    reader.readAsText(file, 'UTF-8');
  });
};

/**
 * Reads image file into Base64 dataUrl for multimodal vision input.
 */
export const parseImageFile = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = (e.target?.result as string) || '';
      resolve(dataUrl);
    };
    reader.onerror = () => reject(new Error('Failed to load image file.'));
    reader.readAsDataURL(file);
  });
};

/**
 * Intelligent Chunking Helper:
 * Chunks long text documents into overlapping segments (default 3,500 chars with 300 char overlap).
 */
export const chunkDocumentText = (text: string, maxChunkSize = 3500, overlap = 300): string[] => {
  if (text.length <= maxChunkSize) return [text];

  const chunks: string[] = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    let endIndex = startIndex + maxChunkSize;
    if (endIndex < text.length) {
      const lastNewline = text.lastIndexOf('\n', endIndex);
      if (lastNewline > startIndex + maxChunkSize / 2) {
        endIndex = lastNewline;
      }
    }
    chunks.push(text.slice(startIndex, endIndex));
    startIndex = endIndex - overlap;
  }

  return chunks;
};

/**
 * Master File Processor
 */
export const processUploadedFile = async (file: File): Promise<ParsedAttachment> => {
  const fileName = file.name;
  const lowerName = fileName.toLowerCase();
  const mimeType = file.type || 'application/octet-stream';
  const fileSizeStr =
    file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.round(file.size / 1024)} KB`;

  console.log(`[FileUpload] filename: ${fileName}`);
  console.log(`[FileUpload] type: ${mimeType}`);
  console.log(`[FileUpload] size: ${file.size} bytes`);

  // Max size limit check (25MB)
  if (file.size > 25 * 1024 * 1024) {
    console.warn(`[FileUpload] Error: File too large (${fileSizeStr})`);
    return {
      file,
      name: fileName,
      size: fileSizeStr,
      type: 'unsupported',
      mimeType,
      status: 'error',
      errorMsg: 'File is too large. Maximum supported file size is 25MB.',
    };
  }

  // 1. DOCX File Parsing
  if (lowerName.endsWith('.docx')) {
    try {
      const { text, tableCount, imageCount } = await parseDocx(file);
      console.log(`[FileUpload] DOCX extraction successful`);
      console.log(`[FileUpload] extracted characters: ${text.length}`);
      return {
        file,
        name: fileName,
        size: fileSizeStr,
        type: 'docx',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        content: text,
        tableCount,
        imageCount,
        extractedLength: text.length,
        status: 'ready',
      };
    } catch (err: any) {
      console.error(`[FileUpload] DOCX extraction error:`, err);
      return {
        file,
        name: fileName,
        size: fileSizeStr,
        type: 'docx',
        mimeType,
        status: 'error',
        errorMsg: err.message || 'Unable to parse DOCX content.',
      };
    }
  }

  // 2. Legacy .doc File Handling
  if (lowerName.endsWith('.doc')) {
    console.log(`[FileUpload] parser: DOC (Legacy OLE Format)`);
    try {
      const { text, tableCount, imageCount } = await parseDocx(file);
      return {
        file,
        name: fileName,
        size: fileSizeStr,
        type: 'doc',
        mimeType: 'application/msword',
        content: text,
        tableCount,
        imageCount,
        extractedLength: text.length,
        status: 'ready',
      };
    } catch {
      console.warn(`[FileUpload] Legacy .doc format notice`);
      return {
        file,
        name: fileName,
        size: fileSizeStr,
        type: 'doc',
        mimeType: 'application/msword',
        status: 'error',
        errorMsg: 'This older .doc binary format is not fully supported. Please save as .docx.',
      };
    }
  }

  // 3. PDF Files
  if (lowerName.endsWith('.pdf') || mimeType === 'application/pdf') {
    try {
      const { text, isScanned } = await parsePdf(file);
      return {
        file,
        name: fileName,
        size: fileSizeStr,
        type: 'pdf',
        mimeType: 'application/pdf',
        content: text,
        isScanned,
        extractedLength: text.length,
        status: 'ready',
      };
    } catch (err: any) {
      console.error(`[FileUpload] PDF extraction error:`, err);
      return {
        file,
        name: fileName,
        size: fileSizeStr,
        type: 'pdf',
        mimeType,
        status: 'error',
        errorMsg: 'Unable to parse PDF content. File may be password protected or invalid.',
      };
    }
  }

  // 4. Images (PNG, JPG, JPEG, WEBP, GIF, SVG)
  if (
    file.type.startsWith('image/') ||
    /\.(png|jpe?g|gif|webp|bmp|svg)$/.test(lowerName)
  ) {
    const mime = file.type || (lowerName.endsWith('.png') ? 'image/png' : 'image/jpeg');
    console.log(`[Image] MIME: ${mime}`);
    console.log(`[Image] Gemini Vision mode enabled`);

    try {
      const dataUrl = await parseImageFile(file);
      const base64Data = dataUrl.split(',')[1] || '';

      return {
        file,
        name: fileName,
        size: fileSizeStr,
        type: 'image',
        mimeType: mime,
        previewUrl: dataUrl,
        imageData: base64Data,
        content: `Image file "${fileName}" attached for Gemini Vision multimodal analysis.`,
        status: 'ready',
      };
    } catch (err: any) {
      console.error(`[FileUpload] Image load error:`, err);
      return {
        file,
        name: fileName,
        size: fileSizeStr,
        type: 'image',
        mimeType,
        status: 'error',
        errorMsg: 'Unable to load image file.',
      };
    }
  }

  // 5. Text / Code Files (TXT, MD, CSV, JSON, PY, JS, TS, HTML, CSS)
  if (
    /\.(txt|md|csv|json|py|js|ts|jsx|tsx|html|css|xml|yaml|yml)$/.test(lowerName) ||
    file.type.startsWith('text/')
  ) {
    console.log(`[FileUpload] parser: TEXT (UTF-8)`);
    try {
      const text = await parseTextFile(file);
      console.log(`[FileUpload] extraction successful`);
      console.log(`[FileUpload] extracted characters: ${text.length}`);
      return {
        file,
        name: fileName,
        size: fileSizeStr,
        type: 'text',
        mimeType: file.type || 'text/plain',
        content: text,
        extractedLength: text.length,
        status: 'ready',
      };
    } catch (err: any) {
      console.error(`[FileUpload] Text file error:`, err);
      return {
        file,
        name: fileName,
        size: fileSizeStr,
        type: 'text',
        mimeType,
        status: 'error',
        errorMsg: 'Unable to read text file.',
      };
    }
  }

  // Unsupported File Type
  return {
    file,
    name: fileName,
    size: fileSizeStr,
    type: 'unsupported',
    mimeType,
    status: 'error',
    errorMsg: 'Unsupported file type. Please attach a .docx, .pdf, text file, or image.',
  };
};
