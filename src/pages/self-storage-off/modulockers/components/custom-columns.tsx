/* eslint-disable react-hooks/rules-of-hooks */

import { StatusBadge, TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { useTheme } from '@/theme'
import type {
  GvOffModulockerState,
  IGvOffModulockerResponse
} from '../../types'

const stateLabels: Record<GvOffModulockerState, string> = {
  active: 'Ativo',
  inactive: 'Inativo',
  locked: 'Bloqueado'
}

const stateTones: Record<GvOffModulockerState, 'success' | 'default' | 'error'> =
  {
    active: 'success',
    inactive: 'default',
    locked: 'error'
  }

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme } = useTheme()
        const modulocker = row.original as IGvOffModulockerResponse
        const state = modulocker.state as GvOffModulockerState
        const online = !!modulocker.online

        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Modulocker"
              value={modulocker.description ?? '-'}
              colProps="col-span-12 md:col-span-6 lg:col-span-6"
            />
            <TdItem
              attribute="Nr. de Série"
              value={modulocker.serialNumber ?? '-'}
              colProps="col-span-6 md:col-span-3 lg:col-span-4 code"
            />
            <TdItem
              attribute="Modelo"
              value={modulocker.code ?? '-'}
              colProps="col-span-6 md:col-span-3 lg:col-span-2"
            />
            <TdItem
              attribute="Status"
              value={
                <StatusBadge dot tone={stateTones[state] ?? 'default'}>
                  {stateLabels[state] ?? modulocker.state ?? '-'}
                </StatusBadge>
              }
              colProps="col-span-4 md:col-span-4"
            />
            <TdItem
              attribute="Conexão"
              value={
                <span className="inline-flex items-center gap-1.5 text-md uppercase">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: online
                        ? theme.text.success
                        : theme.text.error
                    }}
                  />
                  {online ? 'Online' : 'Offline'}
                </span>
              }
              colProps="col-span-4 md:col-span-4"
            />
            <TdItem
              attribute="Sincronizado"
              value={modulocker.gvSynched ? 'Sim' : 'Não'}
              colProps="col-span-4 md:col-span-4"
            />
          </div>
        )
      }
    }
  ])

export { customColumns }
