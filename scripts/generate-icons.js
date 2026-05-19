const fs = require('fs')
const path = require('path')
const zlib = require('zlib')

const COLORS = {
  bg: [107, 33, 168],
  heart: [255, 255, 255],
  accent: [245, 158, 11]
}

function createPNG(width, height, pixels) {
  function crc32(buf) {
    let crc = 0xFFFFFFFF
    for (let i = 0; i < buf.length; i++) {
      crc ^= buf[i]
      for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0)
    }
    return (crc ^ 0xFFFFFFFF) >>> 0
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const typeB = Buffer.from(type)
    const crcData = Buffer.concat([typeB, data])
    const crcV = Buffer.alloc(4)
    crcV.writeUInt32BE(crc32(crcData))
    return Buffer.concat([len, typeB, data, crcV])
  }

  const raw = Buffer.alloc(height * (1 + width * 4))
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0
    for (let x = 0; x < width; x++) {
      const idx = y * (1 + width * 4) + 1 + x * 4
      const px = pixels[y * width + x]
      if (px && px.length === 4) {
        raw[idx] = px[0]; raw[idx+1] = px[1]; raw[idx+2] = px[2]; raw[idx+3] = px[3]
      } else {
        raw[idx] = COLORS.bg[0]; raw[idx+1] = COLORS.bg[1]; raw[idx+2] = COLORS.bg[2]; raw[idx+3] = 255
      }
    }
  }

  const compressed = zlib.deflateSync(raw)

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0

  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))])
}

function generateIcons(size) {
  const pixels = []
  const cx = size / 2, cy = size / 2
  const hw = size * 0.35, hh = size * 0.4
  const oy = -size * 0.05

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx, dy = y - cy - oy
      const heart = Math.pow(dx*dx + dy*dy - hw*hw/2, 2) - 4 * hw*hw * dx*dx / 2 < hw*hw * hh*hh / 4

      const rx = Math.abs(dx)
      if (heart) {
        pixels.push([...COLORS.heart, 230])
      } else if (rx < size*0.04 && dy > -hh*0.3 && dy < hh*0.7) {
        pixels.push([...COLORS.accent, 200])
      } else {
        const dist = Math.sqrt(dx*dx + (y - cy)*(y - cy))
        const edge = 2
        if (dist > size/2 - edge) {
          const blend = (dist - (size/2 - edge)) / edge
          pixels.push([
            Math.round(COLORS.bg[0] + (255 - COLORS.bg[0]) * blend * 0.3),
            Math.round(COLORS.bg[1] + (255 - COLORS.bg[1]) * blend * 0.3),
            Math.round(COLORS.bg[2] + (255 - COLORS.bg[2]) * blend * 0.3),
            255
          ])
        } else {
          pixels.push([...COLORS.bg, 255])
        }
      }
    }
  }

  return createPNG(size, size, pixels)
}

const outDir = path.join(__dirname, '..', 'icons')
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

;[192, 512].forEach(size => {
  const png = generateIcons(size)
  fs.writeFileSync(path.join(outDir, `icon-${size}.png`), png)
  console.log(`✅ icon-${size}.png generated (${png.length} bytes)`)
})

// Generate favicon (32x32)
const favicon = generateIcons(32)
fs.writeFileSync(path.join(outDir, '..', 'favicon.ico'), favicon)
console.log(`✅ favicon.ico generated (${favicon.length} bytes)`)
