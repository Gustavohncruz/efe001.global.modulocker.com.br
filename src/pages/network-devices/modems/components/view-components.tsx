import type { FC } from 'react'
import { IconAntenna } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import type { IModemMobile } from '../../types'

interface StackedProps {
  primary?: string | null
  secondary?: string | null
}

const Stacked: FC<StackedProps> = ({ primary, secondary }) => {
  const { theme } = useTheme()

  if (!primary && !secondary) return null

  return (
    <div className="flex flex-col">
      <span>{primary || '-'}</span>
      {secondary ? (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {secondary}
        </span>
      ) : null}
    </div>
  )
}


interface MobileSignalProps {
  mobile: IModemMobile | null
}

/**
 * A leitura da rede móvel no card.
 *
 * Sem telemetria não há o que mostrar, e "sem sinal" seria mentira: aparelho
 * recém-provisionado apenas ainda não reportou. Os indicadores de qualidade que
 * o agente ainda não coleta simplesmente não aparecem, em vez de virarem zero.
 *
 * @param mobile a última amostra, ou `null` se nenhuma chegou
 */
const MobileSignal: FC<MobileSignalProps> = ({ mobile }) => {
  const { theme } = useTheme()

  if (!mobile) return null

  const quality = [
    mobile.rsrp ? `RSRP ${mobile.rsrp}` : null,
    mobile.rsrq ? `RSRQ ${mobile.rsrq}` : null,
    mobile.sinr ? `SINR ${mobile.sinr}` : null,
    mobile.csq ? `CSQ ${mobile.csq}` : null
  ]
    .filter(Boolean)
    .join(' · ')

  const link = [mobile.technology, mobile.band].filter(Boolean).join(' · ')

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center gap-1.5">
        <span style={{ color: theme.text.opacity }}>
          <IconAntenna size={16} />
        </span>
        <span>{link || '-'}</span>
      </div>
      {quality ? (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {quality}
        </span>
      ) : null}
      {mobile.wanIp ? (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          IP {mobile.wanIp}
        </span>
      ) : null}
    </div>
  )
}

export { Stacked, MobileSignal }
