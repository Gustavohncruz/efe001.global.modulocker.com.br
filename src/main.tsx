import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import { ErrorBoundary } from './components/common'
import { installChunkReloadListeners } from './helpers/chunk-reload'
import { applyStorageVersion } from './helpers/storage-version'
import { hydrateStores } from './store'
import { appThemeWrapper } from './theme'
import { PermissionErrorsProvider } from './contexts/permission-errors-context'
import { MQTTProvider } from './providers/mqtt-provider'
import { ParkStatusProvider } from './pages/dashboard/park-status/context'
import Router from './routes'
import './index.css'

installChunkReloadListeners()
applyStorageVersion()

const render = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        <MQTTProvider>
          <ParkStatusProvider>
            <PermissionErrorsProvider>
              {appThemeWrapper(
                <ErrorBoundary>
                  <Router />
                </ErrorBoundary>,
              )}
            </PermissionErrorsProvider>
          </ParkStatusProvider>
          <Toaster position="top-right" />
        </MQTTProvider>
      </BrowserRouter>
    </StrictMode>,
  )

hydrateStores().catch(() => null).then(render)
