/** Daftar 2 nama (slot 1-2), atau string dipisah "|", atau object bernilai nama. */
export type FFDuoNames = string[] | string | Record<string, string>

export interface GenerateFFDuoOptions {
  /**
   * Nama 2 player. Slot 1 = bar kiri-bawah (pemain sendiri), slot 2 = bar kanan-atas (teman duo).
   * Bisa array, string dipisah "|" (contoh: "a|b"), atau object.
   * Slot yang kosong diisi "Player 1" / "Player 2". Maks 20 karakter per nama.
   */
  names?: FFDuoNames
  /** Alias dari `names`. */
  usernames?: FFDuoNames
  /** Nomor lobby 1-26. Kosongin = dipilih random. */
  lobby?: number | null
  /** Folder induk output. File disimpan di subfolder "ffduo/". Default: "./" */
  outputDir?: string
  /** pengali resolusi output 1-3 (736x1308 x scale). Default: 1 */
  scale?: number
  /** Gambar kotak zona nama + garis tengah buat kalibrasi posisi. Default: false */
  debug?: boolean
}

export interface GenerateFFDuoResult {
  status: 'success'
  code: 200
  /** Nama final tiap slot (bisa terpotong kalau kepanjangan) */
  names: string[]
  /** Ukuran font (px, skala 736x414) yang dipakai tiap slot */
  fontSizes: number[]
  lobby: number
  /** Ukuran gambar output dalam pixel */
  width: number
  height: number
  /** Path file JPG hasil */
  result: string
}

export interface FFDuoBox {
  /** Garis atas bar nama */
  a: number
  /** Garis bawah bar nama */
  b: number
  /** Tepi kanan ikon kiri (centang / bendera) */
  c: number
  /** Tepi kiri strip miring / badge rank / ikon mic di kanan */
  d: number
}

export interface FFDuoConfig {
  canvas: { width: number; height: number }
  scale: number
  username: {
    /** Ukuran font = tinggi bar x fontRatio */
    fontRatio: number
    /** Font terkecil = ukuran maks x minFontRatio sebelum nama dipotong */
    minFontRatio: number
    maxChars: number
    /** Jarak aman kiri/kanan = tinggi bar x paddingRatio */
    paddingRatio: number
  }
  debug: boolean
}

declare function generateFFDuo(
  options?: GenerateFFDuoOptions
): Promise<GenerateFFDuoResult>

declare namespace generateFFDuo {
  export { generateFFDuo }
  export const config: FFDuoConfig
  export const boxes: Record<number, FFDuoBox[]>
}

export { generateFFDuo }
export const config: FFDuoConfig
export const boxes: Record<number, FFDuoBox[]>
export default generateFFDuo
