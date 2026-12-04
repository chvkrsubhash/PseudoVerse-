import type { ExecutionStep } from '../engine/types';

/**
 * Draws a single ExecutionStep in the Architectural Paper & Terracotta 3D style onto a 2D Canvas.
 */
export function renderStepToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  algorithmName: string,
  step: ExecutionStep,
  totalSteps: number
): void {
  // Clean White background + dot grid
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
  for (let x = 10; x < width; x += 20) {
    for (let y = 54; y < height; y += 20) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  // Header bar
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, width, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px Inter, sans-serif';
  ctx.fillText(`PseudoVerse · ${algorithmName}`, 20, 28);

  ctx.fillStyle = '#4F46E5';
  ctx.fillRect(width - 170, 10, 150, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`STEP ${step.stepIndex + 1}/${totalSteps} · ${step.operation.toUpperCase()}`, width - 95, 26);
  ctx.textAlign = 'left';

  // Draw 3D bars / cells in center area
  const arr = step.array.length > 0 ? step.array : [0];
  const minVal = Math.min(...arr, 0);
  const maxVal = Math.max(...arr, 1);
  const span = Math.max(1, maxVal - minVal);
  const padX = 48;
  const areaW = width - padX * 2;
  const slotW = areaW / Math.max(1, arr.length);
  const barW = Math.min(46, Math.max(16, slotW * 0.65));
  const baseY = height - 92;
  const maxH = height - 180;

  // Dark 3D base rail
  ctx.fillStyle = '#1C2127';
  ctx.fillRect(padX - 10, baseY, areaW + 20, 22);

  arr.forEach((val, idx) => {
    const isFound = step.foundIndex === idx;
    const isMod = step.modifiedIndices.includes(idx);
    const isCmp = step.comparedIndices.includes(idx);
    const isAct = step.pivotIndex === idx || step.activeIndices.includes(idx);
    const isSorted = step.sortedIndices.includes(idx);

    const norm = (val - minVal) / span;
    const barH = step.visualMode === 'bars' ? Math.max(26, norm * maxH + 26) : 44;
    const bx = padX + idx * slotW + (slotW - barW) / 2;
    const by = baseY - 12 - barH;
    const dx = 8;
    const dy = 6;

    const frontFill = isFound
      ? '#16A34A'
      : isMod
        ? '#FBF1EE'
        : isCmp
          ? '#FEF3C7'
          : isAct
            ? '#FFFFFF'
            : isSorted
              ? '#DCFCE7'
              : '#FFFFFF';

    const topFill = isFound ? '#34D399' : isAct ? '#818CF8' : isCmp ? '#FDE68A' : isSorted ? '#A7F3D0' : '#F8FAFC';
    const sideFill = isFound ? '#047857' : isAct ? '#4338CA' : isCmp ? '#D97706' : isSorted ? '#6EE7B7' : '#E2E8F0';

    // Top face
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + dx, by - dy);
    ctx.lineTo(bx + barW + dx, by - dy);
    ctx.lineTo(bx + barW, by);
    ctx.closePath();
    ctx.fillStyle = topFill;
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Right side face (smooth shaded)
    ctx.beginPath();
    ctx.moveTo(bx + barW, by);
    ctx.lineTo(bx + barW + dx, by - dy);
    ctx.lineTo(bx + barW + dx, by + barH - dy);
    ctx.lineTo(bx + barW, by + barH);
    ctx.closePath();
    ctx.fillStyle = sideFill;
    ctx.fill();
    ctx.stroke();

    // Front face
    ctx.fillStyle = frontFill;
    ctx.fillRect(bx, by, barW, barH);
    ctx.strokeRect(bx, by, barW, barH);

    // Value text
    ctx.fillStyle = isFound ? '#FFFFFF' : '#1C2127';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    const label = step.labels?.[idx] ?? String(val);
    ctx.fillText(label, bx + barW / 2, by + barH / 2 + 4);

    // Index on rail
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(String(idx), bx + barW / 2, baseY + 15);
  });

  // Footer explanation
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(20, height - 56, width - 40, 40);
  ctx.strokeStyle = '#1C2127';
  ctx.strokeRect(20, height - 56, width - 40, 40);
  ctx.fillStyle = '#1C2127';
  ctx.font = '12px Inter, sans-serif';
  const msg = step.explanation.length > 90 ? `${step.explanation.slice(0, 87)}...` : step.explanation;
  ctx.fillText(msg, 32, height - 32);
}

/**
 * Minimal pure-TS GIF89a LZW encoder for crisp 8-color architectural diagrams.
 */
const PALETTE: [number, number, number][] = [
  [255, 255, 255], // 0: white
  [15, 23, 42],    // 1: slate-900 #0F172A
  [226, 232, 240], // 2: slate-200 #E2E8F0
  [79, 70, 229],   // 3: indigo-600 #4F46E5
  [67, 56, 202],   // 4: indigo-700 #4338CA
  [5, 150, 105],   // 5: emerald-600 #059669
  [245, 158, 11],  // 6: amber-500 #F59E0B
  [225, 29, 72],   // 7: rose-600 #E11D48
];

function nearestPaletteIndex(r: number, g: number, b: number): number {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < PALETTE.length; i++) {
    const [pr, pg, pb] = PALETTE[i];
    const d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

function lzwEncode(indices: Uint8Array, minCodeSize: number): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  const output: number[] = [];
  let bitBuf = 0;
  let bitCount = 0;

  const writeBits = (code: number, size: number) => {
    bitBuf |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      output.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCount -= 8;
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  let dict = new Map<string, number>();

  const resetDict = () => {
    dict = new Map();
    for (let i = 0; i < clearCode; i++) dict.set(String(i), i);
    codeSize = minCodeSize + 1;
    nextCode = endCode + 1;
  };

  resetDict();
  writeBits(clearCode, codeSize);

  let prefix = String(indices[0]);
  for (let i = 1; i < indices.length; i++) {
    const c = String(indices[i]);
    const combined = `${prefix},${c}`;
    if (dict.has(combined)) {
      prefix = combined;
    } else {
      writeBits(dict.get(prefix)!, codeSize);
      if (nextCode < 4096) {
        dict.set(combined, nextCode++);
        if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++;
      } else {
        writeBits(clearCode, codeSize);
        resetDict();
      }
      prefix = c;
    }
  }
  writeBits(dict.get(prefix)!, codeSize);
  writeBits(endCode, codeSize);
  if (bitCount > 0) output.push(bitBuf & 0xff);
  return new Uint8Array(output);
}

export function encodeFramesToGif(
  frames: Uint8ClampedArray[],
  width: number,
  height: number,
  delayCs = 90
): Blob {
  const bytes: number[] = [];
  const pushStr = (s: string) => {
    for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
  };
  const pushU16 = (v: number) => {
    bytes.push(v & 0xff, (v >> 8) & 0xff);
  };

  // Header + Logical Screen Descriptor (3-bit global color table = 8 colors)
  pushStr('GIF89a');
  pushU16(width);
  pushU16(height);
  bytes.push(0b10100010, 0, 0); // GCT flag=1, color res=2, sort=0, size=2 (2^(2+1)=8)

  for (const [r, g, b] of PALETTE) bytes.push(r, g, b);

  // Netscape 2.0 infinite loop extension
  bytes.push(0x21, 0xff, 11);
  pushStr('NETSCAPE2.0');
  bytes.push(3, 1, 0, 0, 0);

  for (const rgba of frames) {
    // Graphic Control Extension
    bytes.push(0x21, 0xf9, 4, 0);
    pushU16(delayCs);
    bytes.push(0, 0);

    // Image Descriptor
    bytes.push(0x2c);
    pushU16(0);
    pushU16(0);
    pushU16(width);
    pushU16(height);
    bytes.push(0);

    // Quantize pixels
    const pxCount = width * height;
    const indices = new Uint8Array(pxCount);
    for (let i = 0; i < pxCount; i++) {
      indices[i] = nearestPaletteIndex(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]);
    }

    const minCodeSize = 3;
    bytes.push(minCodeSize);
    const lzw = lzwEncode(indices, minCodeSize);
    for (let offset = 0; offset < lzw.length; offset += 255) {
      const chunk = lzw.subarray(offset, offset + 255);
      bytes.push(chunk.length);
      for (let j = 0; j < chunk.length; j++) bytes.push(chunk[j]);
    }
    bytes.push(0); // block terminator
  }

  bytes.push(0x3b); // GIF trailer
  return new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
}

export async function exportAlgorithmAsGif(
  algorithmId: string,
  algorithmName: string,
  steps: ExecutionStep[]
): Promise<void> {
  const width = 640;
  const height = 360;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const sampled = steps.slice(0, 40);
  const frames: Uint8ClampedArray[] = [];
  for (const s of sampled) {
    renderStepToCanvas(ctx, width, height, algorithmName, s, steps.length);
    frames.push(ctx.getImageData(0, 0, width, height).data);
  }

  const blob = encodeFramesToGif(frames, width, height, 90);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pseudoverse-${algorithmId}.gif`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportAlgorithmAsVideo(
  algorithmId: string,
  algorithmName: string,
  steps: ExecutionStep[]
): Promise<void> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording (MediaRecorder) is not supported in this browser.');
  }

  const width = 800;
  const height = 450;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const stream = canvas.captureStream(30);
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const done = new Promise<void>((resolve) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pseudoverse-${algorithmId}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      resolve();
    };
  });

  recorder.start();
  const sampled = steps.slice(0, 35);
  for (const s of sampled) {
    renderStepToCanvas(ctx, width, height, algorithmName, s, steps.length);
    await new Promise((r) => setTimeout(r, 750));
  }
  recorder.stop();
  await done;
}

