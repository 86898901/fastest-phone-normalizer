const fs = require('node:fs')
const inputDir = process.env.INPUT_DIR || '/input'
const outputDir = process.env.OUTPUT_DIR || '/output'
const [file] = fs.readdirSync(inputDir)
const input = fs.readFileSync(inputDir + '/' + file)

// Index by the first three digits. Each rule stores code width, trunk
// policy and a bit for every permitted national length.
const rules = new Uint16Array(1000)
const trunk = 1 << 12
function add(codes, lengths, flags = 0) {
  for (const code of codes) {
    const width = code < 10 ? 1 : code < 100 ? 2 : 3
    const span = width === 1 ? 100 : width === 2 ? 10 : 1
    rules.fill((width << 13) | flags | lengths, code * span, (code + 1) * span)
  }
}
const L6 = 64, L7 = 128, L8 = 256, L9 = 512, L10 = 1024, L11 = 2048
const wide = L6 | L7 | L8 | L9 | L10 | L11
add([1, 30, 52], L10)
add([34, 48, 56, 351, 420], L9)
add([45, 47, 65, 852], L8)
add([39], wide)
add([20, 60, 64, 82], L8 | L9 | L10, trunk)
add([27, 31, 33, 40, 41, 61, 94, 212, 254, 380, 966], L9, trunk)
add([32, 51, 66, 886, 971, 972], L8 | L9, trunk)
add([44, 81, 84, 92], L9 | L10, trunk)
add([46, 353], L7 | L8 | L9, trunk)
add([49], wide, trunk)
add([55, 86], L10 | L11, trunk)
add([90, 91], L10, trunk)
add([234], L8 | L10, trunk)

const kind = new Uint8Array(128)
kind.fill(2)
kind.fill(1, 48, 58)
for (const c of ' \t-./()') kind[c.charCodeAt(0)] = 0
kind[43] = 3 // +
kind[10] = kind[13] = 4
for (const c of '#xXeE') kind[c.charCodeAt(0)] = 5

// Return the LF position on success, or the complemented failure position.
function extension(b, i) {
  const c = b[i++]
  if ((c | 32) === 101) {
    if ((b[i] | 32) !== 120 || (b[++i] | 32) !== 116) return ~i
    i++
    if (b[i] === 46) i++
    else if ((b[i] | 32) === 101) {
      if ((b[++i] | 32) !== 110 || (b[++i] | 32) !== 115 ||
          (b[++i] | 32) !== 105 || (b[++i] | 32) !== 111 ||
          (b[++i] | 32) !== 110) return ~i
      i++
    }
  } else if (c !== 35 && (c | 32) !== 120) return ~i
  while (b[i] === 32 || b[i] === 9) i++
  const start = i
  while (b[i] >= 48 && b[i] <= 57) i++
  if (i === start || i - start > 6) return ~i
  while (b[i] === 32 || b[i] === 9) i++
  if (b[i] === 13) i++
  return b[i] === 10 ? i : ~i
}

function normalize(b) {
  // Empty lines expand from one byte to eight, the worst possible ratio.
  const out = Buffer.allocUnsafe(b.length * 8)
  const invalid = Buffer.from('INVALID\n')
  const d = new Uint8Array(64)
  let i = 0, p = 0
  while (i < b.length) {
    let n = 0, plus = false
    for (;;) {
      const c = b[i++]
      const k = kind[c]
      // Noise writes to the same slot as the next digit.
      if (k <= 1) {
        d[n] = c
        n += k
        continue
      }
      if (k === 4) {
        if (c === 13) i++
        break
      } else if (k === 3 && !plus && !n) plus = true
      else {
        // Reject stray punctuation, misplaced pluses and other letters directly.
        const end = k === 5 ? extension(b, i - 1) : ~i
        if (end < 0) {
          n = 0
          i = ~end
          while (b[i++] !== 10) {}
        } else i = end + 1
        break
      }
    }

    // Shortest match is 39 plus six digits. Longest includes 011 and a trunk.
    if (n >= 8 && n <= 17) {
      let s = 0
      if (!plus) {
        if (d[0] === 48) {
          if (d[1] === 48) s = 2
          else if (d[1] === 49 && d[2] === 49) s = 3
        } else if (n === 10 && d[0] >= 50) {
          out[p++] = 43
          out[p++] = 49
          for (let j = 0; j < 10; j++) out[p++] = d[j]
          out[p++] = 10
          continue
        }
      }
      // Unrecognized leading zeros index an empty rule. Subtract ASCII "000".
      const key = d[s] * 100 + d[s + 1] * 10 + d[s + 2] - 5328
      const rule = rules[key]
      const end = s + (rule >> 13)
      let national = end
      if ((rule & trunk) && d[national] === 48) national++
      const length = n - national
      if (length <= 11 && (rule & (1 << length)) &&
          (d[national] >= (key < 200 ? 50 : 49) || (key >= 390 && key < 400))) {
        out[p++] = 43
        for (let j = s; j < end; j++) out[p++] = d[j]
        for (let j = national; j < n; j++) out[p++] = d[j]
        out[p++] = 10
        continue
      }
    }
    out.set(invalid, p)
    p += 8
  }
  return out.subarray(0, p)
}

fs.writeFileSync(outputDir + '/' + file.slice(0, -3) + '.out', normalize(input))
