import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconBox, IconStarFilled, IconWheelchair } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { BuilderLocker, RefreshButton } from '@/components/common'
import { useTheme } from '@/theme'
import { modulesToBuilderSets } from '../transformers'
import type {
  ICondoBoxSettings,
  ICondoModulockerBox,
  ICondoModulockerModule
} from '../../types'
import { useGetModulockerBySerial } from '../services'
import { ModulockerBoxesSkeleton } from '../components'
import { useBoxesSettings } from './services'
import { BoxSettingsPopover } from './components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { withFinishNotice } from '@/helpers/platform-notifications'

const header = childHeader(commonHeaders.condominiums.modulockers, {
  title: 'Configurações dos Boxes',
  goBack: '/condominiums/modulockers',
  Icon: <IconBox size={26} />,
  extraCrumbs: ['Configurações dos Boxes']
})

interface SelectedBox {
  key: number
  box: ICondoModulockerBox
  moduleId: string
  position: { x: number; y: number }
}

const ModulockerBoxesSettings = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>()
  const { theme } = useTheme()

  const {
    modulocker,
    getModulocker,
    loadingModulocker,
    refreshingModulocker
  } = useGetModulockerBySerial(serialNumber)
  const { putDeviceBoxes, loadingBoxes } = useBoxesSettings()

  const [selected, setSelected] = useState<SelectedBox | null>(null)
  const [open, setOpen] = useState(false)
  const clickPos = useRef({ x: 0, y: 0 })

  const sortedModules = useMemo<ICondoModulockerModule[]>(
    () => [...(modulocker?.modules ?? [])].sort((a, b) => a.slot - b.slot),
    [modulocker]
  )

  const builderSets = useMemo(
    () => modulesToBuilderSets(sortedModules),
    [sortedModules]
  )

  // Mapeia a numeração sequencial dos boxes (mesma do BuilderLocker) para o box
  // real, ignorando slots de controle.
  const boxByKey = useMemo(() => {
    const map = new Map<
      number,
      { box: ICondoModulockerBox; moduleId: string }
    >()
    let key = 1
    for (const module of sortedModules) {
      const boxes = [...(module.boxes ?? [])].sort((a, b) => a.slot - b.slot)
      for (const box of boxes) {
        if (box.tag === 65535 || box.size === 'C') continue
        map.set(key++, { box, moduleId: module.id })
      }
    }
    return map
  }, [sortedModules])

  const handleBoxClick = useCallback(
    (boxKey: number) => {
      const entry = boxByKey.get(boxKey)
      if (!entry) {
        setOpen(false)
        return
      }
      setSelected({ key: boxKey, ...entry, position: clickPos.current })
      setOpen(true)
    },
    [boxByKey]
  )

  // Ícones de atributos exibidos em cada box: acessibilidade e exclusividade.
  const renderBoxIcons = useCallback(
    (boxKey: number) => {
      const box = boxByKey.get(boxKey)?.box
      if (!box) return null
      return (
        <>
          {box.isHandicap && <IconWheelchair size={18} />}
          {box.isExclusiveForHandicap && <IconStarFilled size={16} />}
        </>
      )
    },
    [boxByKey]
  )

  const handleSave = (settings: ICondoBoxSettings) => {
    if (!selected || !serialNumber) return
    toast
      .promise(
        putDeviceBoxes({
          serialNumber,
          modules: [
            {
              id: selected.moduleId,
              boxes: [{ id: selected.box.id, ...settings }]
            }
          ]
        }),
        {
          loading: 'Salvando...',
          success: withFinishNotice('Configurações salvas!'),
          error: 'Falha ao salvar as configurações.'
        }
      )
      .then(() => {
        setOpen(false)
        getModulocker()
      })
  }

  const hasModules = builderSets.length > 0

  // Converte a rolagem vertical do mouse em horizontal quando o cursor está
  // sobre a lista de módulos. Listener não-passivo para permitir preventDefault
  // e impedir que a página role junto.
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
            actions={
              <RefreshButton onClick={() => getModulocker()} loading />
            }
          />
        ) : (
          <>
            <div className="flex justify-end">
              <RefreshButton
                onClick={() => getModulocker()}
                loading={refreshingModulocker}
              />
            </div>

            {hasModules ? (
              <div
                className="flex w-full flex-col items-center justify-center pb-2"
                onClickCapture={(e) => {
                  clickPos.current = { x: e.clientX, y: e.clientY }
                }}
              >
                <p
                  className="text-sm my-1.5"
                  style={{ color: theme.text.opacity }}
                >
                  Clique em um box para configurar
                </p>
                <div ref={scrollRef} className="flex w-full overflow-x-auto">
                  <div className="mx-auto flex w-max">
                    {builderSets.map(({ data, startKey }, index) => (
                      <div key={index} className="shrink-0">
                        <BuilderLocker
                          data={data}
                          size="lg"
                          startKey={startKey}
                          selectedBox={open ? (selected?.key ?? -1) : -1}
                          onBoxClick={handleBoxClick}
                          renderBoxIcons={renderBoxIcons}
                        />
                      </div>
                    ))}
                  </div>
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

      {selected && (
        <BoxSettingsPopover
          open={open}
          box={selected.box}
          position={selected.position}
          loading={loadingBoxes}
          onClose={() => setOpen(false)}
          onExited={() => setSelected(null)}
          onSave={handleSave}
        />
      )}
    </ContentWrapper>
  )
}

export default ModulockerBoxesSettings
