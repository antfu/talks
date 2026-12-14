import MarkdownItMagicLink from 'markdown-it-magic-link'
import { defineConfig } from 'vite'
import '@slidev/cli'

export default defineConfig({
  slidev: {
    markdown: {
      markdownSetup(md) {
        md.use(MarkdownItMagicLink)
      },
    },
  },
})
