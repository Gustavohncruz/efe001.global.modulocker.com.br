import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconRowInsertBottom } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { BuilderLocker, RefreshButton } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { modulesToBuilderSets } from '../transformers'
import { useGetModulockerBySerial } from '../services'
import { ModulockerBoxesSkeleton } from '../components'
import type { ICondoModulockerModule } from '../../types'
import { ModalSelectModule } from './components'
import { useServicesAddModule } from './services'

const header = childHeader(commonHeaders.condominiums.modulockers, {
  title: 'Adicionar Módulo',
  goBack: '/condominiums/modulockers',
  Icon: <IconRowInsertBottom size={26} />,
  extraCrumbs: ['Adicionar Módulo']
})

const ModulockerAddModule = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>()
  const { theme } = useTheme()

  const { modulocker, getModulocker, loadingModulocker, refreshingModulocker } =
    useGetModulockerBySerial(serialNumber)
  const { postDeviceModule, savingModule } = useServicesAddModule()

  const [open, setOpen] = useState(false)

  const sortedModules = useMemo<ICondoModulockerModule[]>(
    () => [...(modulocker?.modules ?? [])].sort((a, b) => a.slot - b.slot),
    [modulocker]
  )

  const builderSets = useMemo(
    () => modulesToBuilderSets(sortedModules),
    [sortedModules]
  )

  const hasModules = builderSets.length > 0

  const handleConfirm = (moduleTemplateId: string) => {
    if (!serialNumber) return

    toast
      .promise(postDeviceModule({ serialNumber, moduleTemplateId }), {
        loading: 'Adicionando módulo...',
        success: 'Módulo adicionado!',
        error: 'Falha ao adicionar o módulo.'
      })
      .then(() => {
        setOpen(false)
        getModulocker()
      })
  }

  // Converte a rolagem vertical do mouse em horizontal sobre a lista de
  // módulos. Listener não-passivo para permitir preventDefault e impedir que a
  // página role junto.
  const scrollRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY === 0 || el.scrollWidth <= el.clientWidth) return
      event.preventDefault()
      el.scrollLeft += event.deltaY
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [hasModules, builderSets.length])

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingModulocker ? (
          <ModulockerBoxesSkeleton
            actions={<RefreshButton onClick={() => getModulocker()} loading />}
          />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="font-mono font-semibold">
                  {modulocker?.serialNumber}
                </span>
                <span className="text-sm" style={{ color: theme.text.opacity }}>
                  {modulocker?.description}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  label="Adicionar Módulo"
                  type="button"
                  onClick={() => setOpen(true)}
                  disabled={!modulocker || savingModule}
                />
                <RefreshButton
                  onClick={() => getModulocker()}
                  loading={refreshingModulocker}
                />
              </div>
            </div>

            {hasModules ? (
              <div className="flex w-full flex-col items-center justify-center pb-2">
                <p
                  className="my-1.5 text-sm"
                  style={{ color: theme.text.opacity }}
                >
                  O módulo novo entra no fim da sequência
                </p>
                <div
                  ref={scrollRef}
                  className="flex w-full justify-center-safe overflow-x-auto"
                >
                  {builderSets.map(({ data, startKey }, index) => (
                    <div key={index} className="shrink-0">
                      <BuilderLocker
                        data={data}
                        size="lg"
                        startKey={startKey}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <span style={{ color: theme.text.opacity }}>
                Nenhum módulo encontrado para este modulocker.
              </span>
            )}
          </>
        )}
      </PageContent>

      <ModalSelectModule
        open={open}
        loading={savingModule}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirm}
      />
    </ContentWrapper>
  )
}

export default ModulockerAddModule
