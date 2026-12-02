import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    define: {
      'process.env.BASE_URL': JSON.stringify(env.BASE_URL),
      'process.env.DEBOUNCE_TIME': JSON.stringify(env.DEBOUNCE_TIME),
      'process.env.GEOCODER_URL': JSON.stringify(
        env.GEOCODER_URL || 'https://nominatim.openstreetmap.org'
      ),
      'process.env.ROUTING_URL': JSON.stringify(
        env.ROUTING_URL || 'https://router.project-osrm.org'
      )
    },
    plugins: [react(), tailwindcss(), tsconfigPaths()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            charts: ['apexcharts', 'react-apexcharts'],
            mqtt: ['mqtt'],
            map: ['leaflet', 'react-leaflet'],
            forms: ['formik', 'yup'],
            icons: ['@tabler/icons-react'],
            // As bandeiras não são mais um chunk: os SVGs viram assets emitidos
            // individualmente (ver `components/form/input-code-country-phone/flag.tsx`),
            // então não sobra JS de bandeira para agrupar.
            table: ['@tanstack/react-table', '@tanstack/react-virtual'],
            vendor: ['axios', 'swr', 'dayjs', 'zustand', 'immer']
          }
        }
      }
    },
    server: {
      port: Number(env.PORT) || 3000
    }
  }
})
