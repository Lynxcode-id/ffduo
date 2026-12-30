# ffduo

Fake Free Fire **duo lobby** generator. Isi **2 nama player** sekaligus di bar
nama lobby duo (kamu + teman), dengan gaya kuning-emas seperti in-game,
**tepat di tengah tiap bar**, dan auto-fit kalau namanya panjang.

- 26 background lobby duo, tiap foto punya kalibrasi 2 bar sendiri (total 52 bar)
- Teks gradasi kuning-emas, ukuran font mengikuti tinggi bar
- Nama panjang mengecil otomatis dan tetap presisi di tengah
- Bar yang kepotong tepi layar tetap dipusatkan di lebar bar aslinya
- ESM **dan** CJS (`import` maupun `require`), tipe TypeScript sudah dibundel
- Cocok untuk bot WhatsApp, bot Telegram, website/API, dan script biasa
- Output JPG 736x1308 (portrait, `scale` 1 = resolusi native)

Dibuat oleh: **Lynx Decode**
Repo: https://github.com/Lynxcode-id/ffduo

Module satu keluarga dengan [ffgirl](https://github.com/Lynxcode-id/ffgirl)
(solo, 1 nama) dan [ffsquad](https://github.com/Lynxcode-id/ffsquad)
(squad, 4 nama).

## Daftar isi

- [Install](#install)
- [Pemakaian dasar](#pemakaian-dasar)
- [Urutan slot nama](#urutan-slot-nama)
- [Parameter](#parameter)
- [Hasil yang dikembalikan](#hasil-yang-dikembalikan)
- [Contoh plugin bot WhatsApp](#contoh-plugin-bot-whatsapp)
- [Contoh bot Telegram](#contoh-bot-telegram)
- [Contoh website / REST API](#contoh-website--rest-api)
- [Properti tambahan (config & boxes)](#properti-tambahan-config--boxes)
- [Cara kerja nama di bar](#cara-kerja-nama-di-bar)
- [Kalibrasi 26 template](#kalibrasi-26-template)
- [Troubleshooting](#troubleshooting)
- [Changelog](#changelog)
- [License](#license)

## Install

```bash
npm install ffduo
```

Syarat: Node.js >= 18. Dependensi `@napi-rs/canvas` ikut terpasang otomatis
(tidak perlu install library sistem seperti Cairo).

## Pemakaian dasar

### CommonJS (`require`)

```javascript
const generateFFDuo = require('ffduo')
// atau: const { generateFFDuo } = require('ffduo')

;(async () => {
  const result = await generateFFDuo({
    names: ['lynx decode', 'dinda'],
    lobby: 3,        // 1-26, kosongin = random
    outputDir: './', // folder induk output
  })

  console.log(result)
})()
```

### ES Module (`import`)

```javascript
import generateFFDuo from 'ffduo'
// atau: import { generateFFDuo } from 'ffduo'

const result = await generateFFDuo({
  names: ['lynx decode', 'dinda'],
  lobby: 3,
})

console.log(result)
```

### Nama dalam satu string

Nama bisa juga dikirim sebagai satu string dipisah `|`, praktis untuk
perintah bot:

```javascript
await generateFFDuo({ names: 'lynx decode|dinda' })
```

### TypeScript

```typescript
import generateFFDuo, { type GenerateFFDuoResult } from 'ffduo'

const res: GenerateFFDuoResult = await generateFFDuo({
  names: ['lynx decode', 'dinda'],
})
console.log(res.result)
```

## Urutan slot nama

| Slot | Posisi | Keterangan |
|------|--------|------------|
| 1 | kiri-bawah | bar **kamu sendiri** (biasanya ada ikon keluar / mic di sekitarnya) |
| 2 | kanan-atas | bar **teman duo** (ikon centang atau bendera, kepotong tepi kanan layar) |

```javascript
generateFFDuo({ names: ['slot 1 (kamu)', 'slot 2 (teman)'] })
```

Kalau jumlah nama kurang dari 2, slot sisanya diisi `Player 1` / `Player 2`
otomatis. Kalau lebih dari 2, kelebihannya diabaikan.

## Parameter

| Parameter   | Tipe | Wajib | Default | Keterangan |
|-------------|------|-------|---------|------------|
| `names`     | string[] \| string \| object | Tidak | `Player 1`, `Player 2` | 2 nama player. Array, string dipisah `\|`, atau object. Maks 20 karakter per nama |
| `usernames` | sama seperti `names` | Tidak | - | Alias dari `names` |
| `lobby`     | number | Tidak | random | Nomor lobby 1-26. Lebih dari 26 dipaksa ke 26, kosong / kurang dari 1 = random |
| `outputDir` | string | Tidak | `./` | Folder induk. File disimpan di subfolder `ffduo/` di dalamnya |
| `scale`     | number | Tidak | `1` | Pengali resolusi 1-3. Gambar dasar 736x1308, jadi `2` menghasilkan 1472x2616 |
| `debug`     | boolean | Tidak | `false` | Gambar kotak zona nama + garis tengah untuk kalibrasi posisi |

Catatan nama:

- Emoji otomatis dibuang (font game tidak punya emoji, kalau dibiarkan
  posisi teks bisa bergeser).
- Spasi berlebih dirapikan, karakter kontrol dibuang.
- Nama kosong diganti `Player <slot>`.

## Hasil yang dikembalikan

```javascript
{
  status: 'success',
  code: 200,
  names: ['lynx decode', 'dinda'],  // nama final per slot
  fontSizes: [32.4, 32.4],          // ukuran font per slot (skala 736x1308)
  lobby: 3,                         // nomor lobby yang dipakai
  width: 736,
  height: 1308,
  result: 'ffduo/lynx_decode_dinda-3-mabc12xyz.jpg' // path file JPG
}
```

Lokasi file: `<outputDir>/ffduo/<nama-nama>-<lobby>-<kode-unik>.jpg`. Kode unik
dipakai supaya dua pengguna dengan nama sama tidak saling menimpa file.
Karakter terlarang di nama file (`\ / : * ? " < > |`) otomatis diganti `_`.
Kalau terjadi error (lobby tidak ketemu, font hilang), fungsi melempar
`Error`, jadi bungkus dengan `try/catch`.

## Contoh plugin bot WhatsApp

Contoh di bawah untuk bot berbasis handler plugin (gaya ERINE-AI / Baileys
fork). Fungsi seperti `m.wait()`, `m.reply()`, `handler.limit`, dan
`handler.register` adalah bagian dari framework bot kamu, sesuaikan dengan
struktur botmu. Intinya: panggil `generateFFDuo`, baca file hasilnya jadi
buffer, kirim sebagai gambar, lalu hapus file sementara.

Format perintah: `.ffduo nama1|nama2`. Angka lobby di akhir
bersifat opsional, contoh `.ffduo a|b|3` untuk lobby 3.

### Plugin versi ESM (`import`)

Simpan misalnya sebagai `plugins/maker-ffduo.js` (project dengan
`"type": "module"`).

```javascript
import { readFile, unlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { generateFFDuo } from 'ffduo'

const handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
      `Contoh: ${usedPrefix + command} nama1|nama2\n` +
      `Lobby (opsional, 1-26): ${usedPrefix + command} a|b|3`
    )
  }

  const parts = text.split('|').map((v) => v.trim())
  const names = parts.slice(0, 2)
  const lobby = parts.length > 2 && /^\d+$/.test(parts[2]) ? Number(parts[2]) : undefined

  await m.wait()

  let file
  try {
    const res = await generateFFDuo({ names, lobby, outputDir: tmpdir() })
    file = res.result

    await conn.sendMessage(m.chat, {
      image: await readFile(file),
      mimetype: 'image/jpeg',
      caption: `👫 ${res.names.join(' | ')}\n🎮 Lobby ${res.lobby}`
    }, { quoted: m })
  } finally {
    if (file) await unlink(file).catch(() => {})
  }
}

handler.help = ['ffduo <nama1|nama2>']
handler.tags = ['maker']
handler.command = /^(ffduo)$/i
handler.limit = true
handler.register = true
handler.wait = true

export default handler
```

### Plugin versi CJS (`require`)

Untuk bot yang masih memakai CommonJS (tanpa `"type": "module"`).

```javascript
const { readFile, unlink } = require('node:fs/promises')
const { tmpdir } = require('node:os')
const { generateFFDuo } = require('ffduo')

const handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
      `Contoh: ${usedPrefix + command} nama1|nama2\n` +
      `Lobby (opsional, 1-26): ${usedPrefix + command} a|b|3`
    )
  }

  const parts = text.split('|').map((v) => v.trim())
  const names = parts.slice(0, 2)
  const lobby = parts.length > 2 && /^\d+$/.test(parts[2]) ? Number(parts[2]) : undefined

  await m.wait()

  let file
  try {
    const res = await generateFFDuo({ names, lobby, outputDir: tmpdir() })
    file = res.result

    await conn.sendMessage(m.chat, {
      image: await readFile(file),
      mimetype: 'image/jpeg',
      caption: `👫 ${res.names.join(' | ')}\n🎮 Lobby ${res.lobby}`
    }, { quoted: m })
  } finally {
    if (file) await unlink(file).catch(() => {})
  }
}

handler.help = ['ffduo <nama1|nama2>']
handler.tags = ['maker']
handler.command = /^(ffduo)$/i
handler.limit = true
handler.register = true
handler.wait = true

module.exports = handler
```

> Kalau project botmu ESM tapi plugin lain memakai `require`, pakai
> `import { createRequire } from 'node:module'` lalu
> `const require = createRequire(import.meta.url)`.

## Contoh bot Telegram

Memakai [grammY](https://grammy.dev) (`npm i grammy`). Perintah:
`/ffduo nama1|nama2`.

### ESM

```javascript
import { Bot, InputFile } from 'grammy'
import { unlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { generateFFDuo } from 'ffduo'

const bot = new Bot(process.env.BOT_TOKEN)

bot.command('ffduo', async (ctx) => {
  const names = ctx.match.split('|').map((v) => v.trim()).slice(0, 2)
  const res = await generateFFDuo({ names, outputDir: tmpdir() })

  await ctx.replyWithPhoto(new InputFile(res.result), {
    caption: `👫 ${res.names.join(' | ')}\n🎮 Lobby ${res.lobby}`,
  })

  await unlink(res.result).catch(() => {})
})

bot.start()
```

### CJS

```javascript
const { Bot, InputFile } = require('grammy')
const { unlink } = require('node:fs/promises')
const { tmpdir } = require('node:os')
const { generateFFDuo } = require('ffduo')

const bot = new Bot(process.env.BOT_TOKEN)

bot.command('ffduo', async (ctx) => {
  const names = ctx.match.split('|').map((v) => v.trim()).slice(0, 2)
  const res = await generateFFDuo({ names, outputDir: tmpdir() })

  await ctx.replyWithPhoto(new InputFile(res.result), {
    caption: `👫 ${res.names.join(' | ')}\n🎮 Lobby ${res.lobby}`,
  })

  await unlink(res.result).catch(() => {})
})

bot.start()
```

## Contoh website / REST API

Endpoint Express yang mengembalikan gambar langsung (`npm i express`).
Karena nama dari user, selalu hapus file sementaranya.

### ESM

```javascript
import express from 'express'
import { tmpdir } from 'node:os'
import { unlink } from 'node:fs/promises'
import { generateFFDuo } from 'ffduo'

const app = express()

// GET /ffduo?n1=lynx&n2=dinda&lobby=3
app.get('/ffduo', async (req, res) => {
  try {
    const out = await generateFFDuo({
      names: [req.query.n1, req.query.n2].map((v) => String(v || '')),
      lobby: req.query.lobby ? Number(req.query.lobby) : undefined,
      outputDir: tmpdir(),
    })

    res.type('image/jpeg')
    res.sendFile(out.result, () => unlink(out.result).catch(() => {}))
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

app.listen(3000)
```

### CJS

```javascript
const express = require('express')
const { tmpdir } = require('node:os')
const { unlink } = require('node:fs/promises')
const { generateFFDuo } = require('ffduo')

const app = express()

app.get('/ffduo', async (req, res) => {
  try {
    const out = await generateFFDuo({
      names: [req.query.n1, req.query.n2].map((v) => String(v || '')),
      lobby: req.query.lobby ? Number(req.query.lobby) : undefined,
      outputDir: tmpdir(),
    })

    res.type('image/jpeg')
    res.sendFile(out.result, () => unlink(out.result).catch(() => {}))
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

app.listen(3000)
```

## Properti tambahan (config & boxes)

Selain fungsi utama, package mengekspor dua objek untuk keperluan kalibrasi:

```javascript
import generateFFDuo, { config, boxes } from 'ffduo'
// CJS: const { config, boxes } = require('ffduo')

console.log(config.scale)  // 1
console.log(boxes[1][1])   // { a: 918.5, b: 972.5, c: 497, d: 742 } (lobby 1, slot 2)
```

`config`:

| Properti | Default | Keterangan |
|----------|---------|------------|
| `canvas.width` / `canvas.height` | 736 / 1308 | Ukuran gambar dasar |
| `scale` | 1 | Pengali resolusi output |
| `username.fontRatio` | 0.6 | Ukuran font = tinggi bar x angka ini |
| `username.minFontRatio` | 0.5 | Font terkecil = ukuran maksimum x angka ini, setelah itu nama dipotong |
| `username.maxChars` | 20 | Batas panjang nama |
| `username.paddingRatio` | 0.3 | Jarak aman kiri/kanan = tinggi bar x angka ini |
| `debug` | false | Selalu gambar kotak debug kalau `true` |

Mengubah `config` berlaku global untuk semua pemanggilan berikutnya.

## Cara kerja nama di bar

- Ukuran font dihitung dari tinggi bar asli (54 px, atau 43 px di dua lobby
  yang karakternya lebih kecil) x `fontRatio` 0.6, jadi proporsinya sama di
  semua lobby.
- Teks dipusatkan tepat di tengah **zona nama**, yaitu ruang gelap di antara
  ikon emas kiri (centang / bendera) dan strip miring / badge rank / ikon mic
  di kanan. Horizontal dihitung dari batas kiri-kanan bentuk huruf, vertikal
  dari tinggi huruf `d` terhadap baseline, jadi huruf pertama dan terakhir
  seimbang di kiri-kanan dan semua nama sejajar di tengah bar.
- **Bar yang kepotong tepi layar**: di banyak lobby bar kamu kepotong tepi
  kiri dan bar teman kepotong tepi kanan. Zona nama tetap dihitung dari lebar
  bar aslinya (di-ekstrapolasi, kalibrasi dari tangkapan in-game asli dengan
  selisih di bawah 1.5 px), lalu teks dijaga supaya tidak keluar dari
  gambar. Jadi posisi nama sama seperti yang tampil di game.
- Warna: gradasi horizontal krem `#FFFDE7` → kuning `#FFE57F` → emas
  `#FFB300` → oranye `#FF8F00` mengikuti lebar teks, tanpa outline, dengan
  shadow halus.
- Nama panjang mengecil sedikit demi sedikit sampai muat di zona (minimum
  50% dari ukuran normal). Kalau masih kepanjangan baru dipotong dan diberi
  `…`, jadi tidak pernah menabrak ikon atau badge.

## Kalibrasi 26 template

Posisi 2 bar nama **beda-beda di tiap foto** (tergantung pose, ukuran
karakter, dan crop), jadi setiap lobby punya 2 kotak di `boxes[lobby][slot]`
pada `index.cjs`:

| Field | Arti |
|-------|------|
| `a` | garis atas bar nama |
| `b` | garis bawah bar nama |
| `c` | tepi kanan ikon emas kiri (centang / bendera). `0` kalau ikon kepotong layar |
| `d` | tepi kiri strip miring / badge rank / ikon mic di kanan |

Semua nilai dalam pixel foto asli 736x1308. Catatan template:

- Lobby 14: nama bawaan screenshot sudah dihapus dari gambar, jadi nama kamu
  tidak bertumpuk.
- Lobby 2 dan 6: karakter diperkecil (bar setinggi 43 px), font otomatis
  lebih kecil.
- Lobby 2, 4, 5, 6, 7, 9, 10, 22, 23, 24, 25 punya badge rank di bar.

Menambah lobby baru:

1. Taruh gambar 736x1308 di `assets/lobby/<nomor>.jpg`.
2. Tambahkan `boxes[nomor]` berisi 2 kotak (slot 1-2) di `index.cjs` dan
   naikkan `LOBBY_COUNT`.
3. Jalankan dengan `debug: true`. Kotak merah = zona nama, garis cyan = titik
   tengah. Teks harus tepat di perpotongan garis cyan.
4. Geser nilai `a/b/c/d` sampai pas.

## Troubleshooting

| Masalah | Penyebab / solusi |
|---------|-------------------|
| `Cannot find module '@napi-rs/canvas'` | Dependensi belum terpasang. Jalankan `npm install` |
| `Lobby X tidak ditemukan` | File `assets/lobby/X.jpg` hilang. Pastikan folder `assets` ikut ter-deploy |
| `Font tidak ditemukan` | `assets/fonts/TeutonNormal.otf` hilang dari paket |
| Nama kepotong dengan `…` | Nama terlalu panjang untuk bar itu. Pendekkan nama |
| Posisi teks meleset di satu bar | Cek dengan `debug: true` lalu sesuaikan `boxes[lobby][slot]` |
| Emoji di nama tidak muncul | Disengaja, emoji dibuang karena font game tidak punya emoji |
| `ERR_REQUIRE_ESM` / `require is not defined` | Pakai contoh yang sesuai (ESM atau CJS) dengan `"type"` di `package.json` project kamu |
| File hasil menumpuk di server | Hapus file setelah dikirim (`unlink`), atau pakai `outputDir: os.tmpdir()` |
| File terlalu besar untuk dikirim | Pakai `scale: 1` (736x1308) |

## Changelog

### 1.0.0
- Rilis pertama: 26 lobby duo, 2 nama per gambar (52 bar dikalibrasi satu per satu).
- Teks kuning-emas gradasi, presisi di tengah bar, auto-fit untuk nama panjang.
- Bar yang kepotong tepi layar dipusatkan di lebar aslinya.
- ESM + CJS, tipe TypeScript, opsi `scale`, `debug`, `names` (array / string `|` / object).
- Lisensi Apache-2.0.

## License

Apache License 2.0 © 2026 Lynx Decode (Arman Maulana) - Lynxcode-id

Kamu bebas memakai, memodifikasi, dan mendistribusikan module ini (termasuk
untuk bot komersial), dengan syarat **tetap menyertakan file `LICENSE`,
`NOTICE`, dan catatan hak cipta asli**, serta menandai file yang kamu ubah.
Menjual ulang module ini sebagai karya sendiri atau menghapus atribusi
melanggar lisensi. Teks lengkap ada di file [LICENSE](./LICENSE).
