import { IconAlertTriangle, IconCircleCheck } from '@tabler/icons-react'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { ParkDeviceRow } from '@/pages/dashboard/types'
import {
  connectionLabel,
  formatAge,
  formatBytes,
  storagePercent
} from '../helpers'

/**
 * @param value contador tri-estado; `null` é leitura ausente, não zero
 * @returns o número, ou '-' quando não houve leitura
 */
const contador = (value: number | null) =>
  value === null ? '-' : value.toLocaleString('pt-BR')

const problema = (value: number | null) => (value ?? 0) > 0

const estadoDevice = (device: ParkDeviceRow) => {
  if (device.semObservacao) {
    return { tone: 'warning' as const, label: 'Sem leitura' }
  }
  if (!device.respondeu) {
    return { tone: 'error' as const, label: 'Não respondeu' }
  }
  return { tone: 'success' as const, label: 'Respondendo' }
}

export const deviceColumns = (
  theme: Theme
): DataTableColumn<ParkDeviceRow>[] => {
  const secundario = { color: theme.text.opacity }

  const contadorCell = (value: number | null) => (
    <span
      className="text-sm font-semibold tabular-nums"
      style={problema(value) ? undefined : secundario}
    >
      {contador(value)}
    </span>
  )

  return [
    {
      id: 'serial',
      header: 'Modulocker',
      width: 260,
      cell: (device) => (
        <div className="flex flex-col items-start gap-0.5">
          <span className="font-mono text-sm font-semibold">
            {device.serialNumber}
          </span>
          {device.ownerDescription && (
            <span className="text-xs">{device.ownerDescription}</span>
          )}
          {device.description && (
            <span className="text-xs" style={secundario}>
              {device.description.toUpperCase()}
            </span>
          )}
        </div>
      )
    },
    {
      id: 'estado',
      header: 'Leitura',
      width: 150,
      cell: (device) => {
        const estado = estadoDevice(device)
        return (
          <div className="flex flex-col items-start gap-1">
            <StatusBadge tone={estado.tone} dot>
              {estado.label}
            </StatusBadge>
            <span className="text-xs" style={secundario}>
              {formatAge(device.ageSeconds)}
            </span>
          </div>
        )
      }
    },
    {
      id: 'broker',
      header: 'Broker',
      width: 130,
      cell: (device) =>
        device.conectadoAoBroker === null ? (
          <StatusBadge tone="default">Indisponível</StatusBadge>
        ) : (
          <StatusBadge
            tone={device.conectadoAoBroker ? 'success' : 'error'}
            dot
          >
            {device.conectadoAoBroker ? 'Conectado' : 'Fora'}
          </StatusBadge>
        )
    },
    {
      id: 'energia',
      header: 'Energia',
      width: 150,
      cell: (device) => {
        const falhas = [
          device.semRedeAc === true && 'Sem AC',
          device.semBateria === true && 'Sem bateria'
        ].filter(Boolean) as string[]

        if (device.semRedeAc === null && device.semBateria === null) {
          return (
            <span className="text-sm" style={secundario}>
              -
            </span>
          )
        }

        return falhas.length ? (
          <StatusBadge tone="error" icon={<IconAlertTriangle size={14} />}>
            {falhas.join(' · ')}
          </StatusBadge>
        ) : (
          <StatusBadge tone="success" icon={<IconCircleCheck size={14} />}>
            Normal
          </StatusBadge>
        )
      }
    },
    {
      id: 'violados',
      header: 'Violados',
      width: 100,
      align: 'right',
      cell: (device) => contadorCell(device.boxesViolados)
    },
    {
      id: 'abertos',
      header: 'Abertos',
      width: 100,
      align: 'right',
      cell: (device) => contadorCell(device.boxesAbertos)
    },
    {
      id: 'bridges',
      header: 'Bridges off',
      width: 120,
      align: 'right',
      cell: (device) => contadorCell(device.modulosOffline)
    },
    {
      id: 'encomendas',
      header: 'Encomendas',
      width: 120,
      align: 'right',
      cell: (device) => (
        <span className="text-sm font-semibold tabular-nums">
          {contador(device.encomendasAtivas)}
        </span>
      )
    },
    {
      id: 'rede',
      header: 'Rede',
      width: 160,
      cell: (device) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-sm">
            {connectionLabel(device.connectionKind)}
          </span>
          {device.carrier && (
            <span className="text-xs" style={secundario}>
              {device.carrier}
            </span>
          )}
        </div>
      )
    },
    {
      id: 'cadastro',
      header: 'Cadastro',
      width: 130,
      cell: (device) =>
        device.unitCount === null ? (
          <span className="text-sm" style={secundario}>
            -
          </span>
        ) : (
          <div className="flex flex-col gap-0.5 text-xs">
            <span>{device.unitCount} unidade(s)</span>
            <span style={secundario}>{device.usersCount ?? 0} morador(es)</span>
          </div>
        )
    },
    {
      id: 'disco',
      header: 'Disco livre',
      width: 130,
      cell: (device) => {
        const percent = storagePercent(device)
        const baixo = percent !== null && percent < 15

        return (
          <div className="flex flex-col gap-0.5 text-xs">
            <span style={baixo ? undefined : secundario}>
              {formatBytes(device.storageFreeBytes)}
            </span>
            {percent !== null && (
              <span style={secundario}>{Math.round(percent)}%</span>
            )}
          </div>
        )
      }
    },
    {
      id: 'versao',
      header: 'Versões',
      width: 190,
      cell: (device) => (
        <div className="flex flex-col gap-0.5 text-xs">
          <span className="flex items-center gap-1">
            App {device.appVersion ?? '-'}
            {device.appDesatualizado === true && (
              <StatusBadge tone="warning">defasado</StatusBadge>
            )}
          </span>
          <span style={secundario}>
            Firmware {device.firmwareVersion ?? '-'}
          </span>
        </div>
      )
    }
  ]
}
