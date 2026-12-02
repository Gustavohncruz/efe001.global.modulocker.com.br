import { useMemo } from 'react'
import { ModalContainer, StatusBadge, TdItem } from '@/components/common'
import { useTheme } from '@/theme'
import type { IMlswTemplate } from '../../types'
import {
  boxesBySize,
  isUsableSize,
  TemplateDrawing,
  templateSummary
} from '../../components'

/** Largura útil do desenho dentro do modal, descontada a moldura e o padding */
const DRAWING_AVAILABLE = 800

interface ModalTemplateViewProps {
  open: boolean
  onClose: () => void
  data: IMlswTemplate
}

const ModalTemplateView = ({ open, onClose, data }: ModalTemplateViewProps) => {
  const { theme } = useTheme()

  const modules = useMemo(
    () => [...(data.modules ?? [])].sort((a, b) => a.address - b.address),
    [data.modules]
  )

  const summary = useMemo(() => templateSummary(data), [data])
  const sizes = useMemo(() => boxesBySize(modules), [modules])

  return (
    <ModalContainer
      open={open}
      title={`Template [${data.code}]`}
      size="2xl"
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        {!modules.length ? (
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Template sem módulos cadastrados.
          </span>
        ) : (
          <>
            <div
              className="flex justify-center rounded-lg border p-3"
              style={{ borderColor: theme.border.secondary }}
            >
              <TemplateDrawing
                template={data}
                size="md"
                available={DRAWING_AVAILABLE}
              />
            </div>

            <div className="grid grid-cols-12 gap-2">
              <TdItem
                attribute="Código"
                value={data.code}
                colProps="col-span-6 md:col-span-3 code"
              />
              <TdItem
                attribute="Descrição"
                value={data.description}
                colProps="col-span-6 md:col-span-5"
              />
              <TdItem
                attribute="Módulos"
                value={summary.modules}
                colProps="col-span-6 md:col-span-2"
              />
              <TdItem
                attribute="Boxes"
                value={
                  summary.thermal
                    ? `${summary.boxes} (${summary.thermal} térmicos)`
                    : String(summary.boxes)
                }
                colProps="col-span-6 md:col-span-2"
              />
            </div>

            <div className="flex flex-col gap-2">
              <span
                className="text-xs uppercase"
                style={{ color: theme.text.opacity }}
              >
                Boxes por tamanho
              </span>

              <div className="flex flex-wrap gap-2">
                {sizes.map(([size, count]) => (
                  <StatusBadge key={size}>{`${size} · ${count}`}</StatusBadge>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span
                className="text-xs uppercase"
                style={{ color: theme.text.opacity }}
              >
                Módulos
              </span>

              {modules.map((module) => (
                <div
                  key={`${module.address}-${module.id}`}
                  className="flex flex-wrap items-center gap-2"
                >
                  <StatusBadge tone="primary">{`#${module.address}`}</StatusBadge>
                  <span className="text-sm">
                    {module.description || module.code}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    {
                      (module.boxes ?? []).filter(({ size }) =>
                        isUsableSize(size)
                      ).length
                    }{' '}
                    box(es)
                    {module.isHmi ? ' · com HMI' : ''}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </ModalContainer>
  )
}

export { ModalTemplateView }
