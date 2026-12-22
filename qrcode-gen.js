/* ==========================================================================
   Lightweight ISO/IEC 18004 QR Code Generator (Byte Mode, Versions 1–10, EC-M)
   Pure Vanilla JS — zero external dependencies, renders crisp inline SVG.
   ========================================================================== */

(function (global) {
  'use strict';

  // GF(256) lookup tables with primitive polynomial 0x11D
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const rem = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      rem.copyWithin(0, 1);
      rem[ecCount - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecCount; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  // Version tables for Error Correction Level M (15% recovery)
  // [totalCodewords, ecPerBlock, numBlocksGroup1, dataPerBlockG1, numBlocksGroup2, dataPerBlockG2, alignmentCoords]
  const VERSION_M = {
    1:  [26,  10, 1, 16, 0, 0, []],
    2:  [44,  16, 1, 28, 0, 0, [6, 18]],
    3:  [70,  26, 1, 44, 0, 0, [6, 22]],
    4:  [100, 18, 2, 32, 0, 0, [6, 26]],
    5:  [134, 24, 2, 43, 0, 0, [6, 30]],
    6:  [172, 16, 4, 27, 0, 0, [6, 34]],
    7:  [196, 18, 4, 31, 0, 0, [6, 22, 38]],
    8:  [242, 22, 2, 38, 2, 39, [6, 24, 42]],
    9:  [292, 22, 3, 36, 2, 37, [6, 26, 46]],
    10: [346, 26, 4, 43, 1, 44, [6, 28, 50]]
  };

  // Precomputed 15-bit BCH format info strings for EC Level M (indicator 00) + masks 0..7
  // Format = (00 << 3 | mask), BCH(15,5) with 0x537, XOR 0x5412
  const FORMAT_BITS_M = [
    0x5412, 0x5125, 0x5e7c, 0x5b4b,
    0x45f9, 0x40ce, 0x4f97, 0x4aa0
  ];

  // 18-bit BCH version info for versions 7..10
  const VERSION_BITS = {
    7:  0x07c94,
    8:  0x085bc,
    9:  0x09a99,
    10: 0x0a4d3
  };

  function encodeUTF8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return bytes;
  }

  function selectVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const info = VERSION_M[v];
      const totalData = info[2] * info[3] + info[4] * info[5];
      const charCountBits = v <= 9 ? 8 : 16;
      const neededBits = 4 + charCountBits + byteLen * 8;
      if (neededBits <= totalData * 8) return v;
    }
    return 10;
  }

  function buildCodewords(bytes, version) {
    const info = VERSION_M[version];
    const ecPerBlock = info[1];
    const g1Blocks = info[2], g1Data = info[3];
    const g2Blocks = info[4], g2Data = info[5];
    const totalDataBytes = g1Blocks * g1Data + g2Blocks * g2Data;

    // Bit buffer
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    // Byte mode indicator (0100) + length
    pushBits(0b0100, 4);
    pushBits(bytes.length, version <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    // Terminator up to 4 zero bits
    const capacityBits = totalDataBytes * 8;
    const termLen = Math.min(4, capacityBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);

    // Pad to byte boundary
    while (bits.length % 8 !== 0) bits.push(0);

    // Pack into data bytes
    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataBytes.push(b);
    }

    // Pad codewords 0xEC, 0x11
    let padToggle = 0;
    while (dataBytes.length < totalDataBytes) {
      dataBytes.push(padToggle === 0 ? 0xec : 0x11);
      padToggle ^= 1;
    }

    // Split into blocks & compute RS EC
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let b = 0; b < g1Blocks; b++) {
      const slice = dataBytes.slice(offset, offset + g1Data);
      offset += g1Data;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeRemainder(slice, ecPerBlock));
    }
    for (let b = 0; b < g2Blocks; b++) {
      const slice = dataBytes.slice(offset, offset + g2Data);
      offset += g2Data;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeRemainder(slice, ecPerBlock));
    }

    // Interleave data codewords then EC codewords
    const result = [];
    const maxDataLen = Math.max(g1Data, g2Data);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) result.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        result.push(ecBlocks[b][i]);
      }
    }
    return result;
  }

  function createEmptyMatrix(size) {
    return {
      size,
      modules: Array.from({ length: size }, () => new Uint8Array(size)),
      isFunction: Array.from({ length: size }, () => new Uint8Array(size))
    };
  }

  function setFn(mat, r, c, dark) {
    if (r < 0 || c < 0 || r >= mat.size || c >= mat.size) return;
    mat.modules[r][c] = dark ? 1 : 0;
    mat.isFunction[r][c] = 1;
  }

  function drawFinder(mat, top, left) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || c < 0 || r >= mat.size || c >= mat.size) continue;
        const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        const dark = dist !== 2 && dist !== 4;
        setFn(mat, r, c, dark);
      }
    }
  }

  function drawAlignment(mat, cr, cc) {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dist = Math.max(Math.abs(dr), Math.abs(dc));
        setFn(mat, cr + dr, cc + dc, dist !== 1);
      }
    }
  }

  function drawFunctionPatterns(mat, version) {
    const s = mat.size;

    // Timing patterns
    for (let i = 0; i < s; i++) {
      setFn(mat, 6, i, i % 2 === 0);
      setFn(mat, i, 6, i % 2 === 0);
    }

    // Finder patterns + separators
    drawFinder(mat, 0, 0);
    drawFinder(mat, 0, s - 7);
    drawFinder(mat, s - 7, 0);

    // Alignment patterns
    const coords = VERSION_M[version][6];
    for (let i = 0; i < coords.length; i++) {
      for (let j = 0; j < coords.length; j++) {
        const r = coords[i], c = coords[j];
        if (mat.isFunction[r][c]) continue;
        drawAlignment(mat, r, c);
      }
    }

    // Reserve format info areas + dark module
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        setFn(mat, 8, i, false);
        setFn(mat, i, 8, false);
      }
    }
    for (let i = s - 8; i < s; i++) {
      setFn(mat, 8, i, false);
      setFn(mat, i, 8, false);
    }
    setFn(mat, s - 8, 8, true); // Dark module

    // Version info for >= 7
    if (version >= 7) {
      const vBits = VERSION_BITS[version];
      for (let i = 0; i < 18; i++) {
        const bit = ((vBits >>> i) & 1) === 1;
        const a = s - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFn(mat, a, b, bit);
        setFn(mat, b, a, bit);
      }
    }
  }

  function drawCodewords(mat, codewords) {
    const s = mat.size;
    let bitIdx = 0;
    const totalBits = codewords.length * 8;

    for (let right = s - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < s; vert++) {
        const upward = ((right + 1) & 2) === 0;
        const r = upward ? s - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!mat.isFunction[r][c]) {
            let dark = false;
            if (bitIdx < totalBits) {
              dark = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
              bitIdx++;
            }
            mat.modules[r][c] = dark ? 1 : 0;
          }
        }
      }
    }
  }

  function applyMask(mat, mask) {
    const s = mat.size;
    for (let r = 0; r < s; r++) {
      for (let c = 0; c < s; c++) {
        if (mat.isFunction[r][c]) continue;
        let invert = false;
        switch (mask) {
          case 0: invert = (r + c) % 2 === 0; break;
          case 1: invert = r % 2 === 0; break;
          case 2: invert = c % 3 === 0; break;
          case 3: invert = (r + c) % 3 === 0; break;
          case 4: invert = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; break;
          case 5: invert = ((r * c) % 2) + ((r * c) % 3) === 0; break;
          case 6: invert = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0; break;
          case 7: invert = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0; break;
        }
        if (invert) mat.modules[r][c] ^= 1;
      }
    }
  }

  function drawFormatBits(mat, mask) {
    const s = mat.size;
    const bits = FORMAT_BITS_M[mask];
    const bitAt = (i) => ((bits >>> i) & 1) === 1;

    // Around top-left finder
    for (let i = 0; i <= 5; i++) mat.modules[8][i] = bitAt(14 - i) ? 1 : 0;
    mat.modules[8][7] = bitAt(8) ? 1 : 0;
    mat.modules[8][8] = bitAt(7) ? 1 : 0;
    mat.modules[7][8] = bitAt(6) ? 1 : 0;
    for (let i = 9; i < 15; i++) mat.modules[14 - i][8] = bitAt(14 - i) ? 1 : 0;

    // Bottom-left & top-right
    for (let i = 0; i < 8; i++) mat.modules[8][s - 1 - i] = bitAt(i) ? 1 : 0;
    for (let i = 0; i < 7; i++) mat.modules[s - 1 - i][8] = bitAt(14 - i) ? 1 : 0;
  }

  function penaltyScore(mat) {
    const s = mat.size;
    let score = 0;
    // Rule 1: runs of same color
    for (let r = 0; r < s; r++) {
      let run = 1;
      for (let c = 1; c < s; c++) {
        if (mat.modules[r][c] === mat.modules[r][c - 1]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else {
          run = 1;
        }
      }
    }
    for (let c = 0; c < s; c++) {
      let run = 1;
      for (let r = 1; r < s; r++) {
        if (mat.modules[r][c] === mat.modules[r - 1][c]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else {
          run = 1;
        }
      }
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < s - 1; r++) {
      for (let c = 0; c < s - 1; c++) {
        const v = mat.modules[r][c];
        if (
          v === mat.modules[r][c + 1] &&
          v === mat.modules[r + 1][c] &&
          v === mat.modules[r + 1][c + 1]
        ) {
          score += 3;
        }
      }
    }
    return score;
  }

  function generateMatrix(text) {
    const bytes = encodeUTF8(text);
    const version = selectVersion(bytes.length);
    const size = version * 4 + 17;
    const codewords = buildCodewords(bytes, version);

    let bestMat = null;
    let bestScore = Infinity;

    for (let mask = 0; mask < 8; mask++) {
      const mat = createEmptyMatrix(size);
      drawFunctionPatterns(mat, version);
      drawCodewords(mat, codewords);
      applyMask(mat, mask);
      drawFormatBits(mat, mask);
      const sc = penaltyScore(mat);
      if (sc < bestScore) {
        bestScore = sc;
        bestMat = mat;
      }
    }
    return bestMat;
  }

  function toSVG(text, quietZone = 2) {
    const mat = generateMatrix(text);
    const s = mat.size;
    const total = s + quietZone * 2;
    let pathD = '';
    for (let r = 0; r < s; r++) {
      for (let c = 0; c < s; c++) {
        if (mat.modules[r][c]) {
          pathD += `M${c + quietZone},${r + quietZone}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${pathD}" fill="#0a1628"/></svg>`;
  }

  global.MiniQR = { toSVG, generateMatrix };
})(window);
