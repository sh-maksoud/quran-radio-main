import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// رابط الموقع الكامل — مطلوب لصورة المشاركة على واتساب وفيسبوك.
// على Vercel بيتحدد تلقائيًا، ولو عايزة دومين معيّن حطيه في SITE_URL.
const siteUrl = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '')

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'site-url',
      transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
    },
  ],
})
