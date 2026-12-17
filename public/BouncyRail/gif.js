/* GIF89a encoder. Frames are RGBA Uint8ClampedArrays, same width and height. Delay is centiseconds. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.GifKit = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function colorIndex(r, g, b) {
    return ((r >> 5) << 5) | ((g >> 5) << 2) | (b >> 6);
  }

  /* 256 colours chosen from the frames, then Floyd-Steinberg so a photo does not posterize into bands. */
  function buildPalette(frames, width, height) {
    const pts = [];
    const total = frames.length * width * height;
    const stride = Math.max(1, Math.floor(total / 80000));
    for (let f = 0; f < frames.length; f++) {
      const frame = frames[f];
      for (let p = 0; p < width * height; p += stride) {
        const i = p * 4;
        if (frame[i + 3] < 128) continue;
        pts.push((frame[i] << 16) | (frame[i + 1] << 8) | frame[i + 2]);
      }
    }
    if (!pts.length) pts.push(0);
    const boxes = [pts];
    while (boxes.length < 256) {
      let pick = -1;
      let best = 0;
      let channel = 0;
      for (let i = 0; i < boxes.length; i++) {
        const box = boxes[i];
        if (box.length < 2) continue;
        let r0 = 255, r1 = 0, g0 = 255, g1 = 0, b0 = 255, b1 = 0;
        for (let j = 0; j < box.length; j++) {
          const c = box[j];
          const r = c >> 16, g = (c >> 8) & 255, b = c & 255;
          if (r < r0) r0 = r;
          if (r > r1) r1 = r;
          if (g < g0) g0 = g;
          if (g > g1) g1 = g;
          if (b < b0) b0 = b;
          if (b > b1) b1 = b;
        }
        const rr = r1 - r0, gg = g1 - g0, bb = b1 - b0;
        const ch = rr >= gg && rr >= bb ? 0 : gg >= bb ? 1 : 2;
        const span = ch === 0 ? rr : ch === 1 ? gg : bb;
        const score = box.length * (span + 1);
        if (span > 0 && score > best) {
          best = score;
          pick = i;
          channel = ch;
        }
      }
      if (pick < 0) break;
      const box = boxes[pick];
      const shift = channel === 0 ? 16 : channel === 1 ? 8 : 0;
      box.sort((a, b) => ((a >> shift) & 255) - ((b >> shift) & 255));
      const mid = box.length >> 1;
      boxes.splice(pick, 1, box.slice(0, mid), box.slice(mid));
    }
    const palette = [];
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      let r = 0, g = 0, b = 0;
      for (let j = 0; j < box.length; j++) {
        r += box[j] >> 16;
        g += (box[j] >> 8) & 255;
        b += box[j] & 255;
      }
      const n = box.length || 1;
      palette.push([Math.round(r / n), Math.round(g / n), Math.round(b / n)]);
    }
    while (palette.length < 256) palette.push([0, 0, 0]);
    return palette;
  }

  function nearestLut(palette) {
    const lut = new Uint8Array(32768);
    for (let i = 0; i < 32768; i++) {
      const r = (i >> 10) << 3;
      const g = ((i >> 5) & 31) << 3;
      const b = (i & 31) << 3;
      let best = 0;
      let bestD = 1e12;
      for (let p = 0; p < 256; p++) {
        const dr = r - palette[p][0];
        const dg = g - palette[p][1];
        const db = b - palette[p][2];
        const d = dr * dr + dg * dg + db * db;
        if (d < bestD) {
          bestD = d;
          best = p;
        }
      }
      lut[i] = best;
    }
    return lut;
  }

  function dither(frame, width, height, palette, lut) {
    const idx = new Uint8Array(width * height);
    const cur = new Float32Array(width * 3);
    const nxt = new Float32Array(width * 3);
    for (let y = 0; y < height; y++) {
      nxt.fill(0);
      const row = y * width;
      for (let x = 0; x < width; x++) {
        const p = (row + x) * 4;
        let r = frame[p] + cur[x * 3];
        let g = frame[p + 1] + cur[x * 3 + 1];
        let b = frame[p + 2] + cur[x * 3 + 2];
        if (r < 0) r = 0;
        else if (r > 255) r = 255;
        if (g < 0) g = 0;
        else if (g > 255) g = 255;
        if (b < 0) b = 0;
        else if (b > 255) b = 255;
        const ci = lut[((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)];
        idx[row + x] = ci;
        const er = r - palette[ci][0];
        const eg = g - palette[ci][1];
        const eb = b - palette[ci][2];
        const spill = (buf, xx, wgt) => {
          if (xx < 0 || xx >= width) return;
          buf[xx * 3] += er * wgt;
          buf[xx * 3 + 1] += eg * wgt;
          buf[xx * 3 + 2] += eb * wgt;
        };
        spill(cur, x + 1, 7 / 16);
        spill(nxt, x - 1, 3 / 16);
        spill(nxt, x, 5 / 16);
        spill(nxt, x + 1, 1 / 16);
      }
      cur.set(nxt);
    }
    return idx;
  }

  function lzw(indices) {
    const minCodeSize = 8;
    const clear = 256;
    const eoi = 257;
    let codeSize = 9;
    let next = 258;
    const dict = new Map();
    const bytes = [];
    let buf = 0;
    let bits = 0;
    function write(code) {
      buf |= code << bits;
      bits += codeSize;
      while (bits >= 8) {
        bytes.push(buf & 255);
        buf >>= 8;
        bits -= 8;
      }
    }
    function reset() {
      write(clear);
      dict.clear();
      codeSize = 9;
      next = 258;
    }
    reset();
    let w = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = w + "," + k;
      if (dict.has(key)) w = dict.get(key);
      else {
        write(w);
        if (next === 4096) reset();
        else {
          if (next >= (1 << codeSize) && codeSize < 12) codeSize++;
          dict.set(key, next++);
        }
        w = k;
      }
    }
    write(w);
    write(eoi);
    if (bits) bytes.push(buf & 255);
    const blocks = [minCodeSize];
    for (let i = 0; i < bytes.length; i += 255) {
      const n = Math.min(255, bytes.length - i);
      blocks.push(n);
      for (let j = 0; j < n; j++) blocks.push(bytes[i + j]);
    }
    blocks.push(0);
    return blocks;
  }

  function u16(n) { return [n & 255, (n >> 8) & 255]; }

  function append(out, list) {
    for (let i = 0; i < list.length; i++) out.push(list[i]);
  }

  function encodeGif(frames, width, height, delayCs) {
    const delay = Math.max(2, delayCs | 0);
    const palette = buildPalette(frames, width, height);
    const lut = nearestLut(palette);
    const table = [];
    for (let i = 0; i < 256; i++) table.push(palette[i][0], palette[i][1], palette[i][2]);
    const out = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61, ...u16(width), ...u16(height), 0xf7, 0x00, 0x00];
    append(out, table);
    append(out, [0x21, 0xff, 0x0b, 0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30, 0x03, 0x01, 0x00, 0x00, 0x00]);
    for (const frame of frames) {
      append(out, [0x21, 0xf9, 0x04, 0x08, ...u16(delay), 0x00, 0x00]);
      append(out, [0x2c, 0x00, 0x00, 0x00, 0x00, ...u16(width), ...u16(height), 0x00]);
      append(out, lzw(dither(frame, width, height, palette, lut)));
    }
    out.push(0x3b);
    return new Uint8Array(out);
  }

  /* WebGL readPixels is bottom-up. GIF frames are top-down. */
  function flipRows(pixels, width, height) {
    const out = new Uint8ClampedArray(width * height * 4);
    const row = width * 4;
    for (let y = 0; y < height; y++) {
      const from = (height - 1 - y) * row;
      out.set(pixels.subarray(from, from + row), y * row);
    }
    return out;
  }

  return { encodeGif, colorIndex, flipRows };
});
