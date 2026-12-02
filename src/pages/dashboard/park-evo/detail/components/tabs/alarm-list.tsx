import type { FC } from 'react'
import {
  IconChevronRight,
  IconCircleCheck,
  IconTool
} from '@tabler/icons-react'
import {
  EmptyState,
  IconButton,
  StatusBadge,
  Tooltip
} from '@/components/common'
import { useTheme } from '@/theme'
import type { DeviceTab } from '../../hooks/use-device-tab'
import type { DeviceTabProps } from './types'

const ABA_DO_ALARME: Record<string, DeviceTab> = {
  'box-violado': 'armario',
  'falha-abertura': 'armario',
  'box-offline': 'armario',
  'box-aberto': 'armario',
  'bridge-offline': 'armario',
  'controladora-indisponivel': 'equipamento'
}

const AlarmList: FC<DeviceTabProps> = ({ data, onTab }) => {
  const { theme } = useTheme()

  if (!data.alertas.length)
    return (
      <EmptyState
        message="Nenhum alarme na última leitura"
        icon={<IconCircleCheck size={32} />}
      />
    )

  return (
    <div
      className="flex flex-col rounded-[13px] border"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      {data.alertas.map((alerta, index) => (
        <div
          key={alerta.chave}
          className="flex flex-wrap items-center gap-3 px-3 py-2.5"
          style={{
            borderTop:
              index > 0 ? `1px solid ${theme.border.secondary}` : undefined
          }}
        >
          <StatusBadge
            tone={alerta.tone === 'critico' ? 'error' : 'warning'}
            dot
          >
            {alerta.tone === 'critico' ? 'Crítico' : 'Atenção'}
          </StatusBadge>
          <span className="min-w-0 flex-1 text-[13px]">
            <strong style={{ color: theme.text.primary }}>
              {alerta.titulo}
            </strong>{' '}
            <span style={{ color: theme.text.opacity }}>
              · {alerta.detalhe}
            </span>
          </span>
          <Tooltip
            text={alerta.chave === 'box-violado' ? 'Normalizar' : 'Ver'}
            direction="left"
          >
            <IconButton
              aria-label={alerta.chave === 'box-violado' ? 'Normalizar' : 'Ver'}
              onClick={() => onTab(ABA_DO_ALARME[alerta.chave] ?? 'energia')}
            >
              {alerta.chave === 'box-violado' ? (
                <IconTool size={18} />
              ) : (
                <IconChevronRight size={18} />
              )}
            </IconButton>
          </Tooltip>
        </div>
      ))}
    </div>
  )
}

export { AlarmList }
