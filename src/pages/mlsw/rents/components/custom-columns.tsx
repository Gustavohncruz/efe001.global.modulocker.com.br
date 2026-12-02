import { StatusBadge, TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import type { Theme } from '@/theme'
import { BOX_SIZES } from '../../modulockers/components'
import type { IMlswRentRow } from '../../types'
import { formatRentDateTimeShort } from './helpers'
import { RENT_STATE_LABELS } from './rent-labels'
import { RentTrail } from './rent-trail'

const customColumns = (theme: Theme) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const rent = row.original as IMlswRentRow
        const state = RENT_STATE_LABELS[rent.rentState]

        return (
          <div className="flex flex-col gap-2">
            {/*
              O código é o que o usuário tem na mão e o que o atendimento
              digita, então é o título; o estado fica à direita, que é onde o
              olho procura status.
            */}
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-base font-semibold">
                {rent.code ?? 'sem código'}
              </span>

              <StatusBadge tone={state?.tone ?? 'default'}>
                {state?.label ?? rent.rentState}
              </StatusBadge>
            </div>

            <div className="grid grid-cols-12 gap-2">
              <TdItem
                attribute="Equipamento"
                value={rent.deviceName ?? rent.mlsw?.description ?? rent.mlswSn}
                colProps="col-span-12 md:col-span-3"
              />
              <TdItem
                attribute="Local de instalação"
                value={rent.venueName ?? '-'}
                colProps="col-span-12 md:col-span-3"
              />
              <TdItem
                attribute="Documento"
                value={rent.userDoc}
                colProps="col-span-6 md:col-span-2 code"
              />
              <TdItem
                attribute="Box"
                value={rent.box}
                colProps="col-span-3 md:col-span-1"
              />
              <TdItem
                attribute="Tamanho"
                value={BOX_SIZES[rent.size] ?? '-'}
                colProps="col-span-3 md:col-span-1"
              />
              <TdItem
                attribute="Início"
                value={formatRentDateTimeShort(rent.startedAt)}
                colProps="col-span-6 md:col-span-1"
              />
              <TdItem
                attribute="Fim"
                value={
                  rent.finishedAt
                    ? formatRentDateTimeShort(rent.finishedAt)
                    : 'em aberto'
                }
                colProps="col-span-6 md:col-span-1"
              />
            </div>

            <hr style={{ borderColor: theme.border.secondary, opacity: 0.5 }} />

            <RentTrail rent={rent} />
          </div>
        )
      }
    }
  ])

export { customColumns }
