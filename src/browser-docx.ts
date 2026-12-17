/**
 * Lightweight, zero-dependency browser-side .docx text extractor.
 * Uses standard Web Streams DecompressionStream("deflate-raw") to unpack
 * word/document.xml directly inside the user's browser — no server upload.
 */

function readUint16LE(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function readUint32LE(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("DECOMPRESSION_UNSUPPORTED");
  }
  const stream = new DecompressionStream("deflate-raw");
  const writer = stream.writable.getWriter();
  const payload = new Uint8Array(compressed.byteLength);
  payload.set(compressed);
  await writer.write(payload);
  await writer.close();

  const reader = stream.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      total += value.byteLength;
    }
  }
  const merged = new Uint8Array(total);
  let cursor = 0;
  for (const chunk of chunks) {
    merged.set(chunk, cursor);
    cursor += chunk.byteLength;
  }
  return merged;
}

function xmlToPlainText(xml: string): string {
  const withBreaks = xml
    .replace(/<w:tab\b[^>]*\/>/g, "\t")
    .replace(/<w:br\b[^>]*\/>/g, "\n")
    .replace(/<\/w:p>/g, "\n\n")
    .replace(/<\/w:tr>/g, "\n")
    .replace(/<\/w:tc>/g, " ");

  const stripped = withBreaks.replace(/<[^>]+>/g, "");

  return stripped
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractTextFromDocxFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const decoder = new TextDecoder("utf-8");

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (readUint32LE(view, i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("INVALID_DOCX");
  }

  const cdEntries = readUint16LE(view, eocdOffset + 10);
  let cdOffset = readUint32LE(view, eocdOffset + 16);

  for (let entry = 0; entry < cdEntries; entry++) {
    if (cdOffset + 46 > bytes.length || readUint32LE(view, cdOffset) !== 0x02014b50) {
      break;
    }
    const compressionMethod = readUint16LE(view, cdOffset + 10);
    const compressedSize = readUint32LE(view, cdOffset + 20);
    const nameLen = readUint16LE(view, cdOffset + 28);
    const extraLen = readUint16LE(view, cdOffset + 30);
    const commentLen = readUint16LE(view, cdOffset + 32);
    const localHeaderOffset = readUint32LE(view, cdOffset + 42);

    const fileName = decoder.decode(
      bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen)
    );

    if (fileName === "word/document.xml") {
      if (readUint32LE(view, localHeaderOffset) !== 0x04034b50) {
        throw new Error("INVALID_DOCX");
      }
      const localNameLen = readUint16LE(view, localHeaderOffset + 26);
      const localExtraLen = readUint16LE(view, localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const rawData = bytes.subarray(dataStart, dataStart + compressedSize);

      let xmlBytes: Uint8Array;
      if (compressionMethod === 0) {
        xmlBytes = rawData;
      } else if (compressionMethod === 8) {
        xmlBytes = await inflateRaw(rawData);
      } else {
        throw new Error("UNSUPPORTED_COMPRESSION");
      }

      const xml = decoder.decode(xmlBytes);
      return xmlToPlainText(xml);
    }

    cdOffset += 46 + nameLen + extraLen + commentLen;
  }

  throw new Error("DOCUMENT_XML_MISSING");
}

export async function readDocumentFileText(file: File): Promise<string> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".docx")) {
    return extractTextFromDocxFile(file);
  }
  return file.text();
}
