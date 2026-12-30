import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ffduo = require('./index.cjs')

export default ffduo
export const generateFFDuo = ffduo.generateFFDuo
export const config = ffduo.config
export const boxes = ffduo.boxes
