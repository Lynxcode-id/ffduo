const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas')
const path = require('path')
const fs = require('fs')

const ASSETS_DIR = path.join(__dirname, 'assets')

const ASSETS = {
  font: path.join(ASSETS_DIR, 'fonts', 'TeutonNormal.otf'),
}

const LOBBY_COUNT = 26
const SLOT_COUNT = 2
const FONT_FAMILY = 'TeutonNormal'

function getLobbyPath(num) {
  return path.join(ASSETS_DIR, 'lobby', `${num}.jpg`)
}

/**
 * Tiap lobby (1-26) punya 2 bar nama:
 *   slot 1 = bar kiri-bawah (pemain sendiri, ada tombol keluar di kanan bar)
 *   slot 2 = bar kanan-atas (teman satu duo)
 * Posisi tiap bar dikalibrasi langsung dari pixel foto asli (736x1308):
 *   a = garis atas bar,  b = garis bawah bar
 *   c = ujung kanan ikon kiri (bendera / centang)
 *   d = awal strip miring / badge rank / ikon mic di kanan
 * Teks dipusatkan tepat di tengah kotak c-d x a-b. Bar yang terpotong tepi
 * layar (ikon kiri keluar layar, atau ujung kanan keluar layar) dihitung dari
 * lebar bar aslinya, jadi c bisa 0 atau d bisa lewat dari 736.
 */
const boxes = {
  1: [
    { a: 1014.0, b: 1068.0, c: 42.5, d: 268.0 },
    { a: 918.5, b: 972.5, c: 497, d: 742 },
  ],
  2: [
    { a: 1077.5, b: 1120.5, c: 114.0, d: 309.0 },
    { a: 1002.5, b: 1045.5, c: 468.5, d: 664.0 },
  ],
  3: [
    { a: 1014.5, b: 1068.5, c: 18.5, d: 260.0 },
    { a: 918.5, b: 972.5, c: 471.5, d: 716.5 },
  ],
  4: [
    { a: 1014.0, b: 1068.0, c: 42.5, d: 295.0 },
    { a: 918.5, b: 972.5, c: 496.5, d: 741.5 },
  ],
  5: [
    { a: 1014.0, b: 1068.0, c: 43.5, d: 295.5 },
    { a: 918.5, b: 972.5, c: 497.5, d: 742.5 },
  ],
  6: [
    { a: 975.0, b: 1018.0, c: 131.0, d: 323.0 },
    { a: 900.5, b: 943.5, c: 483.0, d: 657.0 },
  ],
  7: [
    { a: 1015.5, b: 1069.5, c: 41.5, d: 295.5 },
    { a: 919.5, b: 973.5, c: 497, d: 742 },
  ],
  8: [
    { a: 1014.5, b: 1068.5, c: 43.5, d: 287.5 },
    { a: 918.0, b: 972.0, c: 497.5, d: 742.5 },
  ],
  9: [
    { a: 1014.0, b: 1068.0, c: 0.0, d: 247.0 },
    { a: 918.5, b: 972.5, c: 449.5, d: 691 },
  ],
  10: [
    { a: 1014.0, b: 1068.0, c: 43.5, d: 294.5 },
    { a: 918.5, b: 972.5, c: 496, d: 741 },
  ],
  11: [
    { a: 1015.5, b: 1069.5, c: 42.5, d: 286.5 },
    { a: 917.5, b: 971.5, c: 497, d: 742 },
  ],
  12: [
    { a: 1014.5, b: 1068.5, c: 43.5, d: 287.5 },
    { a: 919.0, b: 973.0, c: 498, d: 743 },
  ],
  13: [
    { a: 1014.0, b: 1068.0, c: 30.5, d: 257.5 },
    { a: 918.5, b: 972.5, c: 484, d: 729 },
  ],
  14: [
    { a: 1013.5, b: 1067.5, c: 30.5, d: 274.0 },
    { a: 918.0, b: 972.0, c: 484.5, d: 729.5 },
  ],
  15: [
    { a: 1014.0, b: 1068.0, c: 87, d: 330.0 },
    { a: 1014.5, b: 1068.5, c: 458, d: 703 },
  ],
  16: [
    { a: 1016.0, b: 1070.0, c: 38.5, d: 288.5 },
    { a: 920.0, b: 974.0, c: 497, d: 742 },
  ],
  17: [
    { a: 1014.0, b: 1068.0, c: 44.5, d: 288.0 },
    { a: 918.5, b: 972.5, c: 498, d: 743 },
  ],
  18: [
    { a: 1015.0, b: 1069.0, c: 42.5, d: 286.0 },
    { a: 919.0, b: 973.0, c: 497.5, d: 742.5 },
  ],
  19: [
    { a: 1014.0, b: 1068.0, c: 42.5, d: 286.0 },
    { a: 918.5, b: 972.5, c: 497, d: 742 },
  ],
  20: [
    { a: 1014.5, b: 1068.5, c: 42.5, d: 286.0 },
    { a: 917.5, b: 971.5, c: 497.3, d: 742.3 },
  ],
  21: [
    { a: 1015.5, b: 1069.5, c: 42.5, d: 287.0 },
    { a: 917.5, b: 971.5, c: 497, d: 742 },
  ],
  22: [
    { a: 1014.5, b: 1068.5, c: 44.5, d: 294.5 },
    { a: 918.5, b: 972.5, c: 496.7, d: 741.7 },
  ],
  23: [
    { a: 1014.5, b: 1068.5, c: 44.5, d: 295.5 },
    { a: 918.5, b: 972.5, c: 497, d: 742 },
  ],
  24: [
    { a: 1014.5, b: 1068.5, c: 45.5, d: 295.5 },
    { a: 918.5, b: 972.5, c: 497, d: 742 },
  ],
  25: [
    { a: 1014.5, b: 1068.5, c: 24.5, d: 274.5 },
    { a: 918.5, b: 972.5, c: 475.5, d: 720.5 },
  ],
  26: [
    { a: 1014.5, b: 1068.5, c: 11.5, d: 259.0 },
    { a: 918.5, b: 972.5, c: 470, d: 715 },
  ],
}

const config = {
  canvas: { width: 736, height: 1308 },
  scale: 1,
  username: {
    fontRatio: 0.6,
    minFontRatio: 0.5,
    maxChars: 20,
    paddingRatio: 0.3,
  },
  debug: false,
}

function loadFont() {
  if (!fs.existsSync(ASSETS.font)) {
    throw new Error(`Font tidak ditemukan: ${ASSETS.font}`)
  }
  GlobalFonts.registerFromPath(ASSETS.font, FONT_FAMILY)
}

function getBoxes(lobbyNum) {
  const list = boxes[lobbyNum]
  if (!list) throw new Error(`Kalibrasi lobby ${lobbyNum} tidak ditemukan`)
  return list
}

function parseNames(input) {
  let list = []
  if (Array.isArray(input)) list = input
  else if (typeof input === 'string') list = input.split('|')
  else if (input && typeof input === 'object') list = Object.values(input)

  return Array.from({ length: SLOT_COUNT }, (_, i) => {
    const clean = String(list[i] ?? '')
      .replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u{1F3FB}-\u{1F3FF}]+/gu, '')
      .replace(/[\u0000-\u001f\u007f]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    const chars = Array.from(clean || `Player ${i + 1}`)
    return chars.slice(0, config.username.maxChars).join('').trim()
  })
}

function setFont(ctx, size) {
  ctx.font = `${size}px ${FONT_FAMILY}`
}

function inkMetrics(ctx, size, text) {
  setFont(ctx, size)
  const m = ctx.measureText(text)
  const left = Number.isFinite(m.actualBoundingBoxLeft) ? m.actualBoundingBoxLeft : 0
  const right = Number.isFinite(m.actualBoundingBoxRight) ? m.actualBoundingBoxRight : m.width
  return { left, right, width: left + right }
}

/**
 * Font terbesar (tinggi bar x fontRatio) yang masih muat di zona nama.
 * Nama panjang mengecil pelan-pelan sampai minFontRatio, kalau masih
 * kepanjangan baru dipotong dengan "...".
 */
function fitText(ctx, rawName, zone, maxSize, cfg, canvasW) {
  const minSize = maxSize * cfg.minFontRatio
  const pad = zone.h * cfg.paddingRatio
  const cx = (zone.c + zone.d) / 2
  // Bar yang terpotong tepi layar: lebar aman dibatasi sisi yang paling dekat
  // (zona atau tepi gambar) supaya nama tetap simetris di titik tengahnya.
  const half = Math.min(cx - Math.max(zone.c, 0), Math.min(zone.d, canvasW) - cx)
  const zoneW = Math.max(half * 2 - pad * 2, 1)

  let name = rawName
  let size = maxSize

  while (size > minSize && inkMetrics(ctx, size, name).width > zoneW) size -= maxSize * 0.01

  if (inkMetrics(ctx, size, name).width > zoneW) {
    while (name.length > 1 && inkMetrics(ctx, size, name + '\u2026').width > zoneW) {
      name = name.slice(0, -1).trimEnd()
    }
    name = name + '\u2026'
  }

  return { name, size }
}

/**
 * Titik gambar supaya bentuk glyph (bukan kotak em) tepat di tengah bar:
 * horizontal pakai batas kiri-kanan tinta, vertikal pakai tinggi huruf "d"
 * terhadap baseline supaya semua nama sejajar di tengah bar.
 */
function getAnchor(ctx, name, size, zone) {
  const cx = (zone.c + zone.d) / 2
  const cy = (zone.a + zone.b) / 2

  const ink = inkMetrics(ctx, size, name)
  setFont(ctx, size)
  const asc = ctx.measureText('d').actualBoundingBoxAscent || size * 0.72

  return {
    x: cx + (ink.left - ink.right) / 2,
    y: cy + asc / 2,
    cx,
    cy,
    inkLeft: cx - ink.width / 2,
    inkRight: cx + ink.width / 2,
  }
}

function drawUsername(ctx, rawName, zone, maxSize, cfg, canvasW) {
  const { name, size } = fitText(ctx, rawName, zone, maxSize, cfg, canvasW)
  const pos = getAnchor(ctx, name, size, zone)

  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  setFont(ctx, size)

  const grad = ctx.createLinearGradient(pos.inkLeft, pos.cy, pos.inkRight, pos.cy)
  grad.addColorStop(0.0, '#FFFDE7')
  grad.addColorStop(0.35, '#FFE57F')
  grad.addColorStop(0.7, '#FFB300')
  grad.addColorStop(1.0, '#FF8F00')

  ctx.shadowColor = 'rgba(0,0,0,0.7)'
  ctx.shadowBlur = size * 0.094
  ctx.shadowOffsetX = size * 0.03
  ctx.shadowOffsetY = size * 0.06
  ctx.fillStyle = grad
  ctx.fillText(name, pos.x, pos.y)
  ctx.restore()

  return { name, size, pos }
}

function drawDebugZone(ctx, zone, fit, k, index) {
  const w = zone.d - zone.c
  const h = zone.b - zone.a
  const { cx, cy } = fit.pos

  ctx.save()
  ctx.lineWidth = Math.max(1, k * 0.5)
  ctx.strokeStyle = 'rgba(255, 0, 0, 0.9)'
  ctx.strokeRect(zone.c, zone.a, w, h)

  ctx.strokeStyle = 'rgba(0, 255, 255, 0.9)'
  ctx.beginPath()
  ctx.moveTo(cx, zone.a - 3 * k)
  ctx.lineTo(cx, zone.b + 3 * k)
  ctx.moveTo(zone.c - 3 * k, cy)
  ctx.lineTo(zone.d + 3 * k, cy)
  ctx.stroke()

  setFont(ctx, 5 * k)
  ctx.fillStyle = 'rgba(255, 255, 0, 0.95)'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(`#${index + 1} ${(fit.size / k).toFixed(1)}px`, zone.c, zone.a - 4 * k)
  ctx.restore()
}

function pickLobby(lobby) {
  const n = Number(lobby)
  if (lobby !== null && lobby !== undefined && lobby !== '' && Number.isFinite(n) && n >= 1) {
    return Math.max(1, Math.min(Math.floor(n), LOBBY_COUNT))
  }
  return Math.floor(Math.random() * LOBBY_COUNT) + 1
}

async function generateFFDuo({
  names = [],
  usernames = null,
  lobby = null,
  outputDir = './',
  scale = null,
  debug = false,
} = {}) {
  loadFont()

  const lobbyNum = pickLobby(lobby)
  const lobbyPath = getLobbyPath(lobbyNum)
  if (!fs.existsSync(lobbyPath)) {
    throw new Error(`Lobby ${lobbyNum} tidak ditemukan: ${lobbyPath}`)
  }

  const k = Math.max(1, Math.min(Number(scale) || config.scale, 3))
  const { width, height } = config.canvas
  const canvas = createCanvas(Math.round(width * k), Math.round(height * k))
  const ctx = canvas.getContext('2d')

  const lobbyImg = await loadImage(lobbyPath)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(lobbyImg, 0, 0, canvas.width, canvas.height)

  const list = getBoxes(lobbyNum)
  const meanH = list.reduce((sum, b) => sum + (b.b - b.a), 0) / list.length
  const maxSize = meanH * config.username.fontRatio * k
  const finalNames = parseNames(usernames || names)

  const fits = list.map((raw, i) => {
    const zone = {
      a: raw.a * k,
      b: raw.b * k,
      c: raw.c * k,
      d: raw.d * k,
      h: (raw.b - raw.a) * k,
    }
    const fit = drawUsername(ctx, finalNames[i], zone, maxSize, config.username, canvas.width)
    if (debug || config.debug) drawDebugZone(ctx, zone, fit, k, i)
    return fit
  })

  const buffer = await canvas.encode('jpeg', 100)

  const outputFolder = path.join(outputDir, 'ffduo')
  if (!fs.existsSync(outputFolder)) fs.mkdirSync(outputFolder, { recursive: true })

  const safeName = fits
    .map((f) => f.name)
    .join('_')
    .replace(/[\\/:*?"<>|\u2026\s]+/g, '_')
    .slice(0, 60)
  const stamp = `${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`
  const outputPath = path.join(outputFolder, `${safeName}-${lobbyNum}-${stamp}.jpg`)
  fs.writeFileSync(outputPath, buffer)

  return {
    status: 'success',
    code: 200,
    names: fits.map((f) => f.name),
    fontSizes: fits.map((f) => Math.round((f.size / k) * 10) / 10),
    lobby: lobbyNum,
    width: canvas.width,
    height: canvas.height,
    result: outputPath,
  }
}

module.exports = generateFFDuo
module.exports.generateFFDuo = generateFFDuo
module.exports.config = config
module.exports.boxes = boxes
