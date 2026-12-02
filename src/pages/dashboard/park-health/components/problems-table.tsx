import { type FC, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconChevronRight } from '@tabler/icons-react'
import {
  DataTable,
  IconButton,
  StatusBadge,
  Tooltip,
  type DataTableColumn
} from '@/components/common'
import { useTheme, type Theme } from '@/theme'
import { BridgeMap } from './bridge-map'
import { useGetParkDevices } from '../services'
import {
  corDaSeveridade,
  dataHora,
  desdeQuando,
  porMaisAntigo,
  resumoPendencias,
  rotuloDoEstado,
  severidadeDoEstado,
  temPendencia
} from '../helpers'
import type { ParkHealthDevice } from '../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface ProblemsTableProps {
  ativo: boolean
}

const columns = (theme: Theme): DataTableColumn<ParkHealthDevice>[] => [
  {
    id: 'modulocker',
    header: 'Modulocker',
    width: 320,
    cell: (device) => (
      <div className="flex max-w-80 min-w-0 flex-col gap-0.5">
        <span
          className="truncate text-[13px] font-medium"
          style={{ color: theme.text.primary }}
          title={device.description || device.serialNumber}
        >
          {device.description || device.serialNumber}
        </span>
        <span
          className="font-mono text-[11px]"
          style={{ color: theme.text.opacity }}
        >
          {device.serialNumber}
        </span>
      </div>
    )
  },
  {
    id: 'estado',
    header: 'Estado',
    cell: (device) => (
      <StatusBadge tone={corDaSeveridade(severidadeDoEstado(device.estado))}>
        {rotuloDoEstado(device.estado)}
      </StatusBadge>
    )
  },
  {
    id: 'bridges',
    header: 'Bridges',
    cell: (device) =>
      device.bridgesTotal ? (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {device.bridgesOnline}/{device.bridgesTotal}
          </span>
          <BridgeMap bridges={device.bridges} />
        </div>
      ) : (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          —
        </span>
      )
  },
  {
    id: 'pendencias',
    header: 'Pendências',
    cell: (device) => (
      <span className="text-xs" style={{ color: theme.text.opacity }}>
        {resumoPendencias(device).join(' · ')}
      </span>
    )
  },
  {
    id: 'desde',
    header: 'Desde',
    cell: (device) => (
      <Tooltip text={dataHora(device.desde)}>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {desdeQuando(device.desde)}
        </span>
      </Tooltip>
    )
  }
]

/**
 * Todos os modulockers com qualquer pendência, do mais antigo para o mais
 * recente — quem está quebrado há mais tempo aparece primeiro.
 */
const ProblemsTable: FC<ProblemsTableProps> = ({ ativo }) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { data, isLoading, isValidating } = useGetParkDevices(ativo)

  const devices = useMemo(
    () => data.filter(temPendencia).sort(porMaisAntigo),
    [data]
  )

  return (
    <div className="flex min-h-0 flex-col gap-2">
      <div className="flex items-end justify-between px-1">
        <span
          className="text-xs font-semibold tracking-wide uppercase"
          style={{ color: theme.text.opacity }}
        >
          Problemas
        </span>
        <span
          className="text-xs font-medium"
          style={{ color: theme.text.opacity }}
        >
          {isLoading ? 'carregando…' : `${devices.length} de ${data.length}`}
        </span>
      </div>

      <div className="min-h-0 flex-1">
        <DataTable<ParkHealthDevice>
          columns={columns(theme)}
          data={devices}
          getRowKey={(device) => device.serialNumber}
          loading={isLoading || isValidating}
          paginated={true}
          minWidth={900}
          renderRowAction={(device) => (
            <Tooltip text="Abrir painel de controle" direction="left">
              <IconButton
                onClick={() =>
                  navigate(`/legacy/controlpanel/${device.serialNumber}`, {
                    state: { from: origin }
                  })
                }
              >
                <IconChevronRight size={18} color={theme.text.primary} />
              </IconButton>
            </Tooltip>
          )}
        />
      </div>
    </div>
  )
}

export { ProblemsTable }
