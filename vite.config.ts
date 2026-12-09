import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// `base: './'` keeps asset paths relative so the build works both at the
// root and under a sub-path such as GitHub Pages' /stickers/.
export default defineConfig({
  base: './',
  plugins: [vue()],
})
