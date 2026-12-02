import { useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconMapPin } from '@tabler/icons-react'
import {
  DataTable,
  FieldCard,
  Segmented,
  SideSheet,
  Spinner
} from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import type {
  IMlswVenueCard,
  IVenueDeviceNow,
  IVenueDevicePast
} from '../../types'
import { useServicesVenueOverview } from '../services'
import { compactNumber, daysBetween, formatVenueDate } from './helpers'
import { VenueMovementChart } from './venue-movement-chart'

type OverviewTab = 'now' | 'past' | 'movement'

interface VenueOverviewPanelProps {
  venue: IMlswVenueCard | null
  onClose: () => void
}

/**
 * O painel do local: as quatro perguntas que o card levanta, respondidas sem
 * sair da lista.
 *
 * É painel sobreposto e não página nova de propósito — quem abre um local está
 * comparando locais, e perder a lista para voltar depois custa mais que a tela
 * ganha.
 *
 * As contagens ficam nas próprias abas: sem elas, descobrir que não há
 * equipamento no local agora exigia abrir aba por aba.
 */
const VenueOverviewPanel: FC<VenueOverviewPanelProps> = ({
  venue,
  onClose
}) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  const [tab, setTab] = useState<OverviewTab>('now')

  const { overviewData, loadingOverview } = useServicesVenueOverview(venue?.id)

  return (
    <SideSheet
      open={!!venue}
      size="full"
      title={venue?.name}
      subtitle={venue?.location || 'Sem local informado'}
      icon={<IconMapPin size={20} />}
      onClose={onClose}
    >
      <Spinner active={loadingOverview} />

      {!loadingOverview && !!overviewData && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <FieldCard
              label="Reservas"
              value={compactNumber(overviewData.metrics.rents)}
            />
            <FieldCard
              label="Usuários únicos"
              value={compactNumber(overviewData.metrics.users)}
            />
            <FieldCard
              label="Dias com movimento"
              value={overviewData.metrics.activeDays}
            />
            <FieldCard
              label="Equipamentos agora"
              value={overviewData.metrics.devicesNow}
            />
          </div>

          <Segmented<OverviewTab>
            value={tab}
            onChange={setTab}
            options={[
              { value: 'now', label: `Agora (${overviewData.devices.length})` },
              {
                value: 'past',
                label: `Já passaram (${overviewData.past.length})`
              },
              { value: 'movement', label: 'Movimento' }
            ]}
          />

          {tab === 'now' && (
            <DataTable<IVenueDeviceNow>
              data={overviewData.devices}
              getRowKey={(device) => device.serialNumber}
              minWidth={520}
              columns={[
                {
                  id: 'device',
                  header: 'Equipamento',
                  cell: (device) => (
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold">
                        {device.description || device.serialNumber}
                      </span>
                      <span
                        className="font-mono text-xs"
                        style={{ color: theme.text.opacity }}
                      >
                        {device.serialNumber}
                      </span>
                    </div>
                  )
                },
                {
                  id: 'since',
                  header: 'Desde',
                  cell: (device) =>
                    `${formatVenueDate(device.arrivedAt)} · ${daysBetween(
                      device.arrivedAt
                    )} dia(s)`
                },
                {
                  id: 'action',
                  header: '',
                  align: 'right',
                  cell: (device) => (
                    <Button
                      label="Painel"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(`/mlsw/painel/${device.serialNumber}`)
                      }
                    />
                  )
                }
              ]}
            />
          )}

          {tab === 'past' && (
            <DataTable<IVenueDevicePast>
              data={overviewData.past}
              getRowKey={(device) =>
                `${device.serialNumber}-${device.arrivedAt}`
              }
              minWidth={620}
              columns={[
                {
                  id: 'device',
                  header: 'Equipamento',
                  cell: (device) => (
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold">
                        {device.description || device.serialNumber}
                      </span>
                      <span
                        className="font-mono text-xs"
                        style={{ color: theme.text.opacity }}
                      >
                        {device.serialNumber}
                      </span>
                    </div>
                  )
                },
                {
                  id: 'period',
                  header: 'Período',
                  cell: (device) =>
                    `${formatVenueDate(device.arrivedAt)} a ${formatVenueDate(
                      device.leftAt
                    )} · ${daysBetween(device.arrivedAt, device.leftAt)} dia(s)`
                },
                {
                  id: 'usage',
                  header: 'Uso',
                  cell: (device) =>
                    device.usage
                      ? `${device.usage.rents} reserva(s) · ${device.usage.boxes} box(es) · ${device.usage.users} usuário(s)`
                      : 'sem uso registrado'
                }
              ]}
            />
          )}

          {tab === 'movement' && (
            <VenueMovementChart points={overviewData.series} />
          )}
        </div>
      )}
    </SideSheet>
  )
}

export { VenueOverviewPanel }
