import { useMemo, type FC } from 'react'
import { ModalContainer, StatusBadge, TdItem } from '@/components/common'
import { useTheme } from '@/theme'
import type { IMlsw } from '../../types'
import { useServicesGetMlswDetail } from '../services'
import {
  boxesBySize,
  isUsableSize,
  TemplateDrawing,
  templateSummary
} from '../../components'

/**
 * A largura que o desenho tem de verdade dentro deste modal, descontada a
 * moldura e o padding.
 */
const DRAWING_AVAILABLE = 800

interface ModalTemplateProps {
  open: boolean
  mlsw: IMlsw | null
  onClose: () => void
}

/**
 * O armário do equipamento, desenhado e contado.
 *
 * O desenho vem do `GET /mlsw/:id`, e não da linha: só ele carrega a árvore do
 * template com os boxes de cada módulo. Enquanto a consulta não volta, o que a
 * linha já trazia é o que aparece.
 */
const ModalTemplate: FC<ModalTemplateProps> = ({ open, mlsw, onClose }) => {
  const { theme } = useTheme()

  const { mlswDetail, loadingDetail } = useServicesGetMlswDetail(mlsw?.id, {
    enabled: open && !!mlsw?.id
  })

  const template = mlswDetail?.template ?? mlsw?.template

  const modules = useMemo(
    () => [...(template?.modules ?? [])].sort((a, b) => a.address - b.address),
    [template?.modules]
  )

  const summary = useMemo(() => templateSummary(template), [template])
  const sizes = useMemo(() => boxesBySize(modules), [modules])

  return (
    <ModalContainer
      open={open}
      title="Armário"
      size="xl"
      onClose={onClose}
      loading={loadingDetail && !modules.length}
    >
      <div className="flex flex-col gap-4">
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {mlsw?.description} · {mlsw?.serialNumber}
        </span>

        {!modules.length ? (
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Sem template associado. A grade física é definida na edição do
            equipamento.
          </span>
        ) : (
          <>
            <div
              className="rounded-lg border p-3"
              style={{ borderColor: theme.border.secondary }}
            >
              <TemplateDrawing
                template={template}
                size="md"
                available={DRAWING_AVAILABLE}
              />
            </div>

            <div className="grid grid-cols-12 gap-2">
              <TdItem
                attribute="Template"
                value={template?.code ?? '-'}
                colProps="col-span-6 md:col-span-3 code"
              />
              <TdItem
                attribute="Descrição"
                value={template?.description ?? '-'}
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

              {/* Na ordem do barramento: é assim que eles estão no armário */}
              {modules.map((module) => (
                <div
                  key={module.id}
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
                      (module.boxes ?? []).filter(({ size }) => isUsableSize(size))
                        .length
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

export { ModalTemplate }
