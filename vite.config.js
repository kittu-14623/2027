import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function inlinePageAssets() {
  return {
    name: 'inline-page-assets',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const page = bundle['index.html']
      if (!page || page.type !== 'asset') return

      let html = Buffer.from(page.source).toString('utf8')
      for (const [fileName, output] of Object.entries(bundle)) {
        const escapedName = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        if (output.type === 'chunk' && fileName.endsWith('.js')) {
          const script = new RegExp(`<script type="module" crossorigin src="[^"]*${escapedName}"></script>`)
          const safeCode = output.code.replace(/[ \t]+(?=\r?\n)/g, '').replace(/<\/script/gi, '<\\/script')
          const inlinedHtml = html.replace(script, () => `<script type="module">${safeCode}</script>`)
          if (inlinedHtml === html) throw new Error(`Could not inline JavaScript bundle: ${fileName}`)
          html = inlinedHtml
          delete bundle[fileName]
        } else if (output.type === 'asset' && fileName.endsWith('.css')) {
          const stylesheet = new RegExp(`<link rel="stylesheet" crossorigin href="[^"]*${escapedName}">`)
          const css = Buffer.from(output.source).toString('utf8')
          const inlinedHtml = html.replace(stylesheet, () => `<style>${css}</style>`)
          if (inlinedHtml === html) throw new Error(`Could not inline stylesheet: ${fileName}`)
          html = inlinedHtml
          delete bundle[fileName]
        } else if (output.type === 'asset' && fileName.startsWith('assets/favicon') && fileName.endsWith('.svg')) {
          const favicon = `data:image/svg+xml,${encodeURIComponent(Buffer.from(output.source).toString('utf8'))}`
          html = html.replace(/<link rel="icon"[^>]*>/, () => `<link rel="icon" type="image/svg+xml" href="${favicon}" />`)
          delete bundle[fileName]
        }
      }
      page.source = html
    },
  }
}

export default defineConfig({
  root: 'src',
  base: '/2027/',
  plugins: [react(), inlinePageAssets()],
  publicDir: false,
  build: {
    rollupOptions: { output: { inlineDynamicImports: true } },
    outDir: '..',
    emptyOutDir: false,
  },
})
