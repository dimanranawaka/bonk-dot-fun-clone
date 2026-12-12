import { build } from 'esbuild'
import { copyFile, mkdir } from 'node:fs/promises'

await mkdir('dist', { recursive: true })
await build({
  entryPoints: ['src/app.tsx'],
  outfile: 'dist/app.js',
  bundle: true,
  minify: true,
  platform: 'browser',
  target: 'es2022',
  inject: ['./src/polyfill.ts'],
  define: { 'process.env.NODE_ENV': '"production"', global: 'globalThis' },
  loader: { '.woff2': 'file' },
  assetNames: '[name]-[hash]',
  legalComments: 'linked',
  logLevel: 'info'
})
await copyFile('index.html', 'dist/index.html')
