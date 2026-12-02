import type { FC, ReactNode } from 'react'
import dayjs from 'dayjs'
import { IconWifiOff } from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  RefreshButton,
  SkeletonCard,
  StatusBadge,
  type DataTableColumn
} from '@/components/common'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import { useTheme } from '@/theme'
import type { IModemClient, IModemLiveStatus } from '../../types'
import { formatDateTime } from './status'

const AUTH_LABEL: Record<string, string> = {
  none: 'Nenhuma',
  pap: 'PAP',
  chap: 'CHAP'
}

const ERROR_LABEL: Record<string, string> = {
  networkInfo: 'Rádio, SIM e WAN',
  apn: 'APN',
  lan: 'LAN e DHCP',
  clients: 'Clientes'
}

const clientColumns: DataTableColumn<IModemClient>[] = [
  {
    id: 'name',
    header: 'Equipamento',
    cell: (row) => (
      <div className="flex flex-col">
        <span>
          {row.name ?? (row.present === false ? '-' : 'Sem cadastro')}
        </span>
        {row.hostname ? (
          <span className="text-xs opacity-70">{row.hostname}</span>
        ) : null}
      </div>
    )
  },
  {
    id: 'link',
    header: 'Meio',
    cell: (row) => (row.link === 'wifi' ? 'Wi-Fi' : 'Cabo')
  },
  {
    id: 'ip',
    header: 'IP',
    cell: (row) => <span className="font-mono">{row.ip ?? '-'}</span>
  },
  {
    id: 'mac',
    header: 'MAC',
    cell: (row) => <span className="font-mono">{row.mac ?? '-'}</span>
  },
  { id: 'expires', header: 'Concessão', cell: (row) => row.expires ?? '-' },
  {
    id: 'present',
    header: 'Situação',
    cell: (row) =>
      row.present === false ? (
        <StatusBadge tone="error" dot>
          Ausente
        </StatusBadge>
      ) : row.deviceId ? (
        <StatusBadge tone="success" dot>
          Presente
        </StatusBadge>
      ) : (
        <StatusBadge tone="warning" dot>
          Não cadastrado
        </StatusBadge>
      )
  }
]

interface GroupProps {
  title: string
  failed?: string
  children: ReactNode
}

const Group: FC<GroupProps> = ({ title, failed, children }) => {
  const { theme } = useTheme()

  return (
    <div
      className="flex min-w-0 flex-col gap-2 rounded-lg border border-solid p-3"
      style={{
        borderColor: failed ? theme.text.error : theme.border.secondary,
        borderStyle: failed ? 'dashed' : 'solid'
      }}
    >
      <span
        className="text-xs font-bold tracking-wide"
        style={{ color: theme.decoration.main }}
      >
        {title}
      </span>
      {failed ? (
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          sem resposta
        </span>
      ) : (
        <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-y-1.5 text-sm">
          {children}
        </div>
      )}
    </div>
  )
}

interface RowProps {
  label: string
  value?: ReactNode
  mono?: boolean
}

const Row: FC<RowProps> = ({ label, value, mono }) => {
  const { theme } = useTheme()

  return (
    <>
      <span style={{ color: theme.text.opacity }}>{label}</span>
      <span className={`break-words ${mono ? 'font-mono' : ''}`}>
        {value === null || value === undefined || value === '' ? '-' : value}
      </span>
    </>
  )
}

interface LiveStatusSectionProps {
  status: IModemLiveStatus | undefined
  loading: boolean
  reading: boolean
  reread: () => void
}

/**
 * O que o aparelho diz agora, lido do painel dele pelo ews045.
 *
 * Cada leitura vai ao modem: só acontece ao abrir a seção e no botão. Grupo
 * que não respondeu aparece tracejado, e o resto continua valendo.
 */
const LiveStatusSection: FC<LiveStatusSectionProps> = ({
  status,
  loading,
  reading,
  reread
}) => {
  const { theme } = useTheme()

  const badge = reading
    ? 'lendo o aparelho…'
    : status?.reachable
      ? `lido às ${dayjs(status.readAt).format('HH:mm:ss')}${
          status.durationMs !== undefined
            ? `, em ${(status.durationMs / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s`
            : ''
        }`
      : undefined

  const errors = status?.errors ?? {}
  const failed = Object.keys(errors)
  const { radio, sim, wan, apn, lan, clients } = status ?? {}

  const wifi = clients?.filter(
    (c) => c.present !== false && c.link === 'wifi'
  ).length
  const cable = clients?.filter(
    (c) => c.present !== false && c.link === 'ethernet'
  ).length
  const missing = clients?.filter((c) => c.present === false).length ?? 0

  return (
    <SectionCard
      title="Status do aparelho"
      badge={badge}
      actions={<RefreshButton onClick={reread} loading={reading} desktopOnly />}
    >
      {loading || !status ? (
        <div className="col-span-full min-w-0">
          <SkeletonCard mode="list" lineCount={6} />
        </div>
      ) : !status.reachable ? (
        <div className="col-span-full min-w-0">
          <EmptyState
            message={`O modem está fora do broker: não dá para ler o status agora${
              status.lastSeenAt
                ? `. Visto pela última vez em ${formatDateTime(status.lastSeenAt)}`
                : ''
            }`}
            icon={<IconWifiOff size={32} />}
          />
        </div>
      ) : (
        <>
          {failed.length ? (
            <div
              className="col-span-full text-sm"
              style={{ color: theme.text.error }}
            >
              {failed
                .map(
                  (key) =>
                    `${ERROR_LABEL[key] ?? key}: ${errors[key as keyof typeof errors]}`
                )
                .join(' · ')}
              . O restante foi lido.
            </div>
          ) : null}

          <KpiItem
            label="Rádio"
            value={
              radio
                ? [radio.technology, radio.band].filter(Boolean).join(' · ') ||
                  '-'
                : '-'
            }
            tone={radio ? 'ok' : 'neutro'}
            note={
              radio
                ? [
                    radio.signalPct !== null
                      ? `sinal ${radio.signalPct}%`
                      : null,
                    radio.dbm !== null ? `${radio.dbm} dBm` : null
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : undefined
            }
          />
          <KpiItem
            label="Operadora e SIM"
            value={sim?.operator ?? '-'}
            tone="neutro"
            note={
              sim
                ? [sim.msisdn, sim.state !== null ? `SIM ${sim.state}` : null]
                    .filter(Boolean)
                    .join(' · ')
                : undefined
            }
          />
          <KpiItem
            label="Dados móveis"
            value={wan?.ip ?? '-'}
            tone={wan?.ip ? 'ok' : 'neutro'}
            note={wan?.uptime ? `conectado há ${wan.uptime}` : undefined}
          />
          <KpiItem
            label="Clientes"
            value={clients ? (wifi ?? 0) + (cable ?? 0) : '-'}
            tone={missing ? 'atencao' : 'neutro'}
            note={
              clients
                ? `${wifi} no Wi-Fi · ${cable} no cabo${missing ? ` · ${missing} ausente` : ''}`
                : undefined
            }
          />

          <div className="col-span-full grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-3">
            <Group title="APN" failed={errors.apn}>
              <Row label="APN" value={apn?.apn} mono />
              <Row
                label="Autenticação"
                value={apn?.auth ? (AUTH_LABEL[apn.auth] ?? apn.auth) : null}
              />
              <Row label="Usuário" value={apn?.user} mono />
              <Row label="Senha" value={apn?.password} mono />
              {apn?.expected ? (
                <span
                  className="col-span-2 mt-1 border-0 border-t border-solid pt-2 text-xs"
                  style={{
                    borderColor: theme.border.secondary,
                    color: apn.matches ? theme.text.success : theme.text.warning
                  }}
                >
                  {`Cadastro do modem: ${apn.expected.apn} · ${apn.expected.user ?? '-'} / ${
                    apn.expected.password ?? '-'
                  }${apn.matches ? ', confere' : ', diferente do aparelho'}`}
                </span>
              ) : null}
            </Group>

            <Group title="WAN (rede móvel)" failed={errors.networkInfo}>
              <Row label="IP" value={wan?.ip} mono />
              <Row label="Gateway" value={wan?.gateway} mono />
              <Row label="Máscara" value={wan?.netmask} mono />
              <Row label="DNS" value={wan?.dns.join(', ')} mono />
              <Row label="Firmware" value={wan?.firmware} />
            </Group>

            <Group title="LAN e DHCP" failed={errors.lan}>
              <Row label="IP da LAN" value={lan?.ip} mono />
              <Row label="Máscara" value={lan?.netmask} mono />
              <Row label="MAC" value={lan?.mac} mono />
              <Row
                label="DHCP"
                value={
                  lan?.dhcpEnabled === null || lan?.dhcpEnabled === undefined
                    ? null
                    : lan.dhcpEnabled
                      ? 'Ligado'
                      : 'Desligado'
                }
              />
              <Row
                label="Faixa"
                value={
                  lan?.dhcpStart || lan?.dhcpEnd
                    ? `${lan?.dhcpStart ?? '?'} a ${lan?.dhcpEnd ?? '?'}`
                    : null
                }
                mono
              />
              <Row
                label="Concessão"
                value={lan?.leaseHours ? `${lan.leaseHours} h` : null}
              />
              <Row label="DNS entregue" value={lan?.dns.join(', ')} mono />
              <Row
                label="Reservas"
                value={lan ? lan.reservations.length : null}
              />
            </Group>
          </div>

          <div className="col-span-full min-w-0">
            {clients?.length ? (
              <DataTable
                data={clients}
                getRowKey={(row) => row.mac ?? `${row.ip}-${row.name}`}
                minWidth={0}
                pageSize={20}
                columns={clientColumns}
              />
            ) : (
              <EmptyState
                message={
                  errors.clients
                    ? 'O aparelho não devolveu a lista de clientes'
                    : 'Ninguém conectado na rede do aparelho'
                }
              />
            )}
          </div>
        </>
      )}
    </SectionCard>
  )
}

export { LiveStatusSection }
