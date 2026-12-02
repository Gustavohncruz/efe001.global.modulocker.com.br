import { type FC, useMemo, useState } from 'react'
import {
  IconAffiliate,
  IconBan,
  IconChevronDown,
  IconCircleFilled,
  IconWifi,
  IconWifiOff
} from '@tabler/icons-react'
import { BuilderLocker } from '@/components/common'
import { moduleToBoxes } from '@/pages/condominiums/helpers'
import type { Box } from '@/pages/template/types'
import { useTheme, withAlpha } from '@/theme'
import { handleErrorRate } from '../transformers'
import type { IGetDevicesResponse, IGetStatusModules } from '../types'

/** Mapeia o número exibido de cada box (a partir do startKey) para o tamanho. */
const sizeByDisplayKey = (boxes: Box[], startKey: number) => {
  const map = new Map<number, string>()
  let n = startKey
  for (const box of boxes) {
    if (box.value === 'merged' || box.value === 'Control') continue
    map.set(n, box.value)
    n++
  }
  return map
}

interface ModuleColumnProps {
  module: IGetStatusModules
  index: number
  boxes: Box[]
  startKey: number
  open: boolean
}

const ModuleColumn: FC<ModuleColumnProps> = ({
  module,
  index,
  boxes,
  startKey,
  open
}) => {
  const { theme } = useTheme()

  const alive = module.alive
  const aliveColor = theme.text.success ?? theme.decoration.main
  const deadColor = theme.text.error ?? theme.decoration.main
  const accent = alive ? aliveColor : deadColor

  const label = `M${String(index + 1).padStart(2, '0')}`

  const qos =
    module.txCounter && module.rxCounter
      ? handleErrorRate(module.txCounter, module.rxCounter)
      : undefined

  const sizeMap = useMemo(
    () => sizeByDisplayKey(boxes, startKey),
    [boxes, startKey]
  )

  return (
    <div className="flex flex-col">
      {/* Cabeçalho do módulo */}
      <div
        className="flex items-center justify-center gap-2 rounded-lg px-3 py-1.5"
        style={{ backgroundColor: withAlpha(accent, 0.12) }}
      >
        <IconCircleFilled size={8} style={{ color: accent }} />
        <span
          className="font-mono text-sm font-semibold"
          style={{ color: accent }}
        >
          {label}
        </span>
        {alive ? (
          <IconWifi size={14} style={{ color: accent }} />
        ) : (
          <IconWifiOff size={14} style={{ color: accent }} />
        )}
      </div>

      {/* Conteúdo colapsável: anima a altura (grid 0fr↔1fr) + fade. */}
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-in-out"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div
            className="flex flex-col gap-2 pt-2 transition-opacity duration-300 ease-in-out"
            style={{ opacity: open ? 1 : 0 }}
          >
            {/* Grade de boxes (reaproveita o BuilderLocker) */}
            <div
              className="relative rounded-lg border"
              style={{
                borderColor: alive ? 'transparent' : deadColor,
                backgroundColor: alive ? 'transparent' : withAlpha(deadColor, 0.08)
              }}
            >
              <BuilderLocker
                data={boxes}
                size="md"
                startKey={startKey}
                renderBoxIcons={(key) => {
                  const size = sizeMap.get(key)
                  return size ? (
                    <span
                      className="text-[8px] font-semibold"
                      style={{ color: theme.text.opacity }}
                    >
                      {size}
                    </span>
                  ) : null
                }}
              />

              {!alive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                  <IconBan size={28} style={{ color: deadColor }} />
                  <span
                    className="text-sm font-bold tracking-wide"
                    style={{ color: deadColor }}
                  >
                    DEAD
                  </span>
                </div>
              )}
            </div>

            {/* Rodapé: contadores + QOS/estado */}
            <div className="flex flex-col items-center gap-0.5">
              <div
                className="flex gap-3 font-mono text-xs"
                style={{ color: theme.text.opacity }}
              >
                <span>rx: {module.rxCounter ?? 0}</span>
                <span>t: {module.txCounter ?? 0}</span>
              </div>
              <span className="text-xs font-medium" style={{ color: accent }}>
                {alive ? `qos ${qos ?? '—'}` : 'offline'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface ModulesBridgeProps {
  status?: IGetDevicesResponse
}

const ModulesBridge: FC<ModulesBridgeProps> = ({ status }) => {
  const { theme } = useTheme()
  const [open, setOpen] = useState(false)

  const modules = useMemo(() => status?.payload?.boxes?.modules ?? [], [status])

  const moduleBoxes = useMemo(() => modules.map(moduleToBoxes), [modules])

  const startKeys = useMemo(() => {
    const keys: number[] = []
    let offset = 1
    for (const boxes of moduleBoxes) {
      keys.push(offset)
      offset += boxes.filter(
        (box) => box.value !== 'merged' && box.value !== 'Control'
      ).length
    }
    return keys
  }, [moduleBoxes])

  const aliveCount = useMemo(
    () => modules.filter((module) => module.alive).length,
    [modules]
  )
  const deadCount = modules.length - aliveCount

  if (!modules.length)
    return (
      <div
        className="flex flex-col gap-4 rounded-xl border p-4"
        style={{
          backgroundColor: theme.background.secondary,
          borderColor: theme.border.secondary
        }}
      >
        <div className="flex items-center gap-2">
          <IconAffiliate size={22} style={{ color: theme.decoration.main }} />
          <span
            className="text-base font-semibold"
            style={{ color: theme.text.primary }}
          >
            Módulos Bridge
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {/* Cabeçalho do módulo */}
          <div
            className="flex items-center max-w-[87px] justify-center gap-2 rounded-lg px-3 py-1.5"
            style={{ backgroundColor: withAlpha(theme.text.error, 0.12) }}
          >
            <IconCircleFilled size={8} style={{ color: theme.text.error }} />
            <span
              className="font-mono text-sm font-semibold"
              style={{ color: theme.text.error }}
            >
              M01
            </span>

            <IconWifiOff size={14} style={{ color: theme.text.error }} />
          </div>
        </div>
      </div>
    )

  return (
    <div
      className="flex flex-col gap-4 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 text-left"
      >
        <div className="flex items-center gap-2">
          <IconAffiliate size={22} style={{ color: theme.decoration.main }} />
          <span
            className="text-base font-semibold"
            style={{ color: theme.text.primary }}
          >
            Módulos Bridge
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm font-medium">
          <span
            className="flex items-center gap-1.5"
            style={{ color: theme.text.success ?? theme.decoration.main }}
          >
            <IconCircleFilled size={8} />
            {aliveCount} alive
          </span>
          <span
            className="flex items-center gap-1.5"
            style={{ color: theme.text.error ?? theme.decoration.main }}
          >
            <IconCircleFilled size={8} />
            {deadCount} dead
          </span>
          <IconChevronDown
            size={20}
            className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
            style={{ color: theme.text.opacity }}
          />
        </div>
      </button>

      {/* Linha dos módulos: pills sempre visíveis; grade/rodapé colapsam. */}
      <div className="flex flex-wrap gap-4">
        {modules.map((module, index) => (
          <ModuleColumn
            key={module.slot ?? index}
            module={module}
            index={index}
            boxes={moduleBoxes[index]}
            startKey={startKeys[index]}
            open={open}
          />
        ))}
      </div>
    </div>
  )
}

export { ModulesBridge }
