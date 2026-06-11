import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 构建用相对路径 './',这样部署到 GitHub Pages 子路径(/<仓库名>/)下资源也能正确加载
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? './' : '/',
  server: { port: 5180, open: true },
}))
