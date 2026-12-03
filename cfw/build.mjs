import { build } from 'esbuild'
import { statSync, writeFileSync } from 'node:fs'

writeFileSync('dist/_headers', '/p8.js\n  Access-Control-Allow-Origin: *\n')

await build({
  entryPoints: ['cfw/worker.js'],
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  outfile: 'dist/_worker.js',
  external: ['node:*'],
  mainFields: ['module', 'main'],
  conditions: ['workerd', 'worker', 'browser'],
  minify: true,
  logLevel: 'warning',
})

console.log('worker bytes', statSync('dist/_worker.js').size)
