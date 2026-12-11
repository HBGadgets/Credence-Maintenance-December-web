import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import autoprefixer from 'autoprefixer'

export default defineConfig(() => {
  return {
    base: './',
    build: {
      outDir: 'build',
    },
    css: {
      postcss: {
        plugins: [
          autoprefixer({}), // add options if needed
        ],
      },
    },
    esbuild: {
      loader: 'jsx',
      include: /src\/.*\.jsx?$/,
      exclude: [],
    },
    optimizeDeps: {
      force: true,
      esbuildOptions: {
        loader: {
          '.js': 'jsx',
        },
      },
    },
    plugins: [react()],
    resolve: {
      alias: [
        // exceljs' default browser build bundles its own polyfills; the "bare" build
        // is the same library without them (modern browsers don't need them)
        { find: /^exceljs$/, replacement: 'exceljs/dist/exceljs.bare.min.js' },
        // canvg is only needed by jspdf's addSvgAsImage(), which the app doesn't use
        { find: /^canvg$/, replacement: path.resolve(__dirname, 'src/stubs/canvg.js') },
        {
          find: 'src/',
          replacement: `${path.resolve(__dirname, 'src')}/`,
        },
      ],
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss'],
    },
    server: {
      port: 9000,
      proxy: {
        // https://vitejs.dev/config/server-options.html
      },
    },
  }
})
