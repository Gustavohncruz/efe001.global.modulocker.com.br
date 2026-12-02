import { StatusBadge, TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import type { Theme } from '@/theme'
import type { IMlswTemplate } from '../../types'
import { boxesBySize, templateSummary } from '../../components'

const customColumns = (theme: Theme) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const template = row.original as IMlswTemplate

        const summary = templateSummary(template)
        const sizes = boxesBySize(template?.modules ?? [])

        return (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-12 gap-2">
              <TdItem
                attribute="Código"
                value={template.code}
                colProps="col-span-6 md:col-span-2 code"
              />
              <TdItem
                attribute="Módulos"
                value={summary.modules}
                colProps="col-span-3 md:col-span-2"
              />
              <TdItem
                attribute="Boxes"
                value={
                  summary.thermal
                    ? `${summary.boxes} (${summary.thermal} térmicos)`
                    : String(summary.boxes)
                }
                colProps="col-span-3 md:col-span-2"
              />
              <TdItem
                attribute="Descrição"
                value={template.description}
                colProps="col-span-12 md:col-span-6"
              />
            </div>

            {!!sizes.length && (
              <>
                <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="text-xs uppercase"
                    style={{ color: theme.text.opacity }}
                  >
                    Boxes por tamanho
                  </span>

                  {sizes.map(([size, count]) => (
                    <StatusBadge key={size}>{`${size} · ${count}`}</StatusBadge>
                  ))}
                </div>
              </>
            )}
          </div>
        )
      }
    }
  ])

export { customColumns }
