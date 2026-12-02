import { type FC, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconAlertTriangle,
  IconBan,
  IconChecks,
  IconCircleCheck,
  IconCircleX,
  IconClockPause,
  IconMailOpened,
  IconMessages,
  IconPhoneOff,
  IconPlugConnectedX,
  IconSend,
  IconX
} from '@tabler/icons-react'
import { DataTable, Segmented, type SegOption } from '@/components/common'
import { useTheme } from '@/theme'
import {
  janelaDesde,
  PERIODO_FILTER_KEY,
  WPP_STATUS_FILTERS,
  WPP_WINDOW_HOURS,
  wppStatusFilterParams
} from '@/pages/whatsapp/helpers'
import { errorFamilyLabel } from '@/pages/whatsapp/messages/components/status-maps'
import type { WppKpiWindow } from '@/pages/whatsapp/types'
import { useGetWppKpis } from '../services'
import { frescorWpp } from '../helpers'
import {
  ChartCard,
  KpiItem,
  SectionCard
} from '@/pages/dashboard/components'
import { DistributionChart } from '@/pages/dashboard/park-evo/components'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { wppErrorCodeColumns } from './wpp-error-code-columns'

const opcoes = (Object.keys(WPP_WINDOW_HOURS) as WppKpiWindow[]).map(
  (janela) => ({ value: janela, label: janela.toUpperCase() })
) as SegOption<WppKpiWindow>[]

interface WhatsappSectionProps {
  hasSuperAccess?: boolean
}

const WhatsappSection: FC<WhatsappSectionProps> = ({ hasSuperAccess }) => {
  const navigate = useNavigate()
  const { theme } = useTheme()

  const origin = useCurrentPathWithFilters()
  const [window, setWindow] = useState<WppKpiWindow>('24h')

  const { kpis, freshness, breakdown, loadingWppKpis, wppKpisError } =
    useGetWppKpis(window)

  const colunasCodigos = useMemo(() => wppErrorCodeColumns(theme), [theme])

  if (wppKpisError) return null

  const frescor = frescorWpp(freshness)

  const anterior = (previous?: number) =>
    previous !== undefined
      ? `anterior: ${previous.toLocaleString('pt-BR')}`
      : undefined

  const verMensagens = (filtros: Record<string, string> = {}) => {
    const params = new URLSearchParams({
      [PERIODO_FILTER_KEY]: janelaDesde(window),
      ...filtros
    })

    navigate(`/whatsapp/messages?${params}`, { state: { from: origin } })
  }

  /**
   * @param filtros filtros da listagem de mensagens
   * @param total valor do card; zerado não navega
   * @returns `hint` e `onClick` do KpiItem, ou nada sem acesso ou sem mensagens
   */
  const propsVerMensagens = (
    filtros: Record<string, string>,
    total?: number
  ) =>
    hasSuperAccess && total
      ? { hint: 'Ver mensagens', onClick: () => verMensagens(filtros) }
      : {}

  const fatiasCausa = (breakdown?.byErrorFamily ?? []).map((fatia) => ({
    label: errorFamilyLabel(fatia.family) ?? fatia.family,
    total: fatia.current,
    onClick: hasSuperAccess
      ? () =>
          verMensagens(
            wppStatusFilterParams({
              label: fatia.family,
              attribute: 'lastErrorFamily',
              operator: 'eq',
              value: fatia.family
            })
          )
      : undefined
  }))

  return (
    <SectionCard
      title="WhatsApp"
      badge={frescor.texto}
      badgeAlerta={frescor.alerta}
      actions={
        <Segmented value={window} options={opcoes} onChange={setWindow} />
      }
    >
      <KpiItem
        label="Mensagens"
        value={kpis?.messages.current}
        note={anterior(kpis?.messages.previous)}
        icon={<IconMessages size={21} />}
        tone="neutro"
        loading={loadingWppKpis}
        {...propsVerMensagens({}, kpis?.messages.current)}
      />
      <KpiItem
        label="Enviadas"
        value={kpis?.sent.current}
        note={anterior(kpis?.sent.previous)}
        icon={<IconSend size={21} />}
        tone="neutro"
        loading={loadingWppKpis}
        {...propsVerMensagens(
          wppStatusFilterParams(WPP_STATUS_FILTERS.enviadas),
          kpis?.sent.current
        )}
      />
      <KpiItem
        label="Aceitas pela Twilio"
        value={kpis?.attemptsAccepted.current}
        note={anterior(kpis?.attemptsAccepted.previous)}
        icon={<IconCircleCheck size={21} />}
        tone="ok"
        loading={loadingWppKpis}
      />
      <KpiItem
        label="Recusadas pela Twilio"
        value={kpis?.attemptsRejected.current}
        note={anterior(kpis?.attemptsRejected.previous)}
        icon={<IconX size={21} />}
        tone="critico"
        loading={loadingWppKpis}
      />
      <KpiItem
        label="Entregues"
        value={kpis?.delivered.current}
        note={anterior(kpis?.delivered.previous)}
        icon={<IconChecks size={21} />}
        tone="ok"
        loading={loadingWppKpis}
        {...propsVerMensagens(
          wppStatusFilterParams(WPP_STATUS_FILTERS.entregues),
          kpis?.delivered.current
        )}
      />
      <KpiItem
        label="Lidas"
        value={kpis?.read.current}
        note={anterior(kpis?.read.previous)}
        icon={<IconMailOpened size={21} />}
        tone="ok"
        loading={loadingWppKpis}
        {...propsVerMensagens(
          wppStatusFilterParams(WPP_STATUS_FILTERS.lidas),
          kpis?.read.current
        )}
      />
      <KpiItem
        label="Não recebidas"
        value={kpis?.notReceived.current}
        note={anterior(kpis?.notReceived.previous)}
        icon={<IconAlertTriangle size={21} />}
        tone="atencao"
        loading={loadingWppKpis}
        {...propsVerMensagens(
          wppStatusFilterParams(WPP_STATUS_FILTERS.naoRecebidas),
          kpis?.notReceived.current
        )}
      />
      <KpiItem
        label="Sem confirmação"
        value={kpis?.noConfirmation.current}
        note={anterior(kpis?.noConfirmation.previous)}
        icon={<IconClockPause size={21} />}
        tone="atencao"
        loading={loadingWppKpis}
      />
      <KpiItem
        label="Falha no envio"
        value={kpis?.sendError.current}
        note={anterior(kpis?.sendError.previous)}
        icon={<IconCircleX size={21} />}
        tone="critico"
        loading={loadingWppKpis}
        {...propsVerMensagens(
          wppStatusFilterParams(WPP_STATUS_FILTERS.falhaEnvio),
          kpis?.sendError.current
        )}
      />
      <KpiItem
        label="Nunca saíram (erro de formato)"
        value={kpis?.formatError.current}
        note={anterior(kpis?.formatError.previous)}
        icon={<IconBan size={21} />}
        tone="critico"
        loading={loadingWppKpis}
        {...propsVerMensagens(
          wppStatusFilterParams(WPP_STATUS_FILTERS.erroFormato),
          kpis?.formatError.current
        )}
      />
      <KpiItem
        label="Número inválido"
        value={kpis?.invalidNumber.current}
        note={anterior(kpis?.invalidNumber.previous)}
        icon={<IconPhoneOff size={21} />}
        tone="atencao"
        loading={loadingWppKpis}
        {...propsVerMensagens(
          wppStatusFilterParams(WPP_STATUS_FILTERS.numeroInvalido),
          kpis?.invalidNumber.current
        )}
      />
      <KpiItem
        label="Entregues sem callback"
        value={kpis?.deliveryTrailDivergence.current}
        note={anterior(kpis?.deliveryTrailDivergence.previous)}
        icon={<IconPlugConnectedX size={21} />}
        tone="neutro"
        loading={loadingWppKpis}
      />

      <div className="col-span-full grid grid-cols-1 gap-3 md:grid-cols-2">
        <ChartCard
          title="Falhas por causa"
          subtitle="Última falha de cada mensagem na janela, por família de erro"
        >
          <DistributionChart slices={fatiasCausa} loading={loadingWppKpis} />
        </ChartCard>
        <ChartCard
          title="Códigos de erro mais frequentes"
          subtitle="Tentativas com erro da Twilio na janela"
        >
          <DataTable
            columns={colunasCodigos}
            data={breakdown?.byErrorCode ?? []}
            getRowKey={(row) => String(row.code)}
            loading={loadingWppKpis}
            paginated={false}
            minWidth={320}
            emptyMessage="Nenhum erro na janela"
          />
        </ChartCard>
      </div>
    </SectionCard>
  )
}

export { WhatsappSection }
