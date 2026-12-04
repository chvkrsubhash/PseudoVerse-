import { describe, expect, it } from 'vitest';
import { encodeFramesToGif } from '../exportMedia';

describe('GIF89a Media Exporter', () => {
  it('encodes valid GIF89a header and trailer', async () => {
    const w = 16;
    const h = 16;
    const frame = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      frame[i * 4] = 247;
      frame[i * 4 + 1] = 244;
      frame[i * 4 + 2] = 239;
      frame[i * 4 + 3] = 255;
    }

    const blob = encodeFramesToGif([frame], w, h, 80);
    expect(blob.type).toBe('image/gif');
    const buf = new Uint8Array(await blob.arrayBuffer());
    const header = String.fromCharCode(...buf.slice(0, 6));
    expect(header).toBe('GIF89a');
    expect(buf[buf.length - 1]).toBe(0x3b);
  });
});

