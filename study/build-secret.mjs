// Pipe this value directly to the Workers Builds secret store or the clipboard.
import { readFileSync } from 'node:fs'
import { brotliCompressSync } from 'node:zlib'

const value = brotliCompressSync(readFileSync(new URL('./catalog.mjs', import.meta.url))).toString('base64')
if (value.length > 5000) throw Error('Catalog exceeds the Workers Builds variable limit.')
if (process.stdout.isTTY) throw Error('Pipe the private catalog to a secret store or clipboard.')
process.stdout.write(value)
