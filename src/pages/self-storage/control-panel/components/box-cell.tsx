import type { FC, ReactNode } from 'react'
import {
  IconAlertTriangle,
  IconBan,
  IconLock,
  IconLockOpen,
  IconToggleLeft,
  IconToggleRight,
  IconWifi,
  IconWifiOff
} from '@tabler/icons-react'
import { StatusBadge, TdItem, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import { formatPhone } from '@/utils'
import { getBoxStatus } from '../transformers'
import type { IGvHandledBox } from '../types'

const BoxIcon: FC<{ label: string; children: ReactNode }> = ({
  label,
  children
}) => (
  <Tooltip text={label} direction="top">
    <span className="inline-flex">{children}</span>
  </Tooltip>
)

const BoxTagIcons = ({ box }: { box: IGvHandledBox }) => {
  const { theme } = useTheme()
  return (
    <div className="flex items-center gap-1.5">
      <span className="font-semibold">{box.tag}</span>
      <BoxIcon label={box.isAlive ? 'Online' : 'Offline'}>
        {box.isAlive ? (
          <IconWifi size={16} color={theme.text.success} />
        ) : (
          <IconWifiOff size={16} color={theme.text.error} />
        )}
      </BoxIcon>
      <BoxIcon label={box.doorIsOpen ? 'Porta Aberta' : 'Porta Fechada'}>
        {box.doorIsOpen ? (
          <IconLockOpen size={16} color={theme.text.error} />
        ) : (
          <IconLock size={16} color={theme.text.opacity} />
        )}
      </BoxIcon>
      <BoxIcon label={box.isEnrolled ? 'Registrado' : 'Não Registrado'}>
        {box.isEnrolled ? (
          <IconToggleRight size={16} color={theme.text.success} />
        ) : (
          <IconToggleLeft size={16} color={theme.text.error} />
        )}
      </BoxIcon>
      {box.tamperIsActive && (
        <BoxIcon label="Tamper">
          <IconAlertTriangle size={16} color={theme.text.warning} />
        </BoxIcon>
      )}
      {box.locked && (
        <BoxIcon label="Bloqueado">
          <IconBan size={16} color={theme.text.error} />
        </BoxIcon>
      )}
    </div>
  )
}

const BoxCell = ({ box }: { box: IGvHandledBox }) => {
  const hasTransaction = Boolean(box.business?.code)
  const status = getBoxStatus(box)
  return (
    <div className="grid grid-cols-12 gap-2 items-center">
      <TdItem
        attribute="Módulo"
        value={box.address}
        colProps="col-span-4 md:col-span-2 xl:col-span-1"
      />
      <TdItem
        attribute="Box"
        value={<BoxTagIcons box={box} />}
        colProps="col-span-8 md:col-span-4 xl:col-span-3"
      />
      <TdItem
        attribute="Tamanho"
        value={box.size || '-'}
        colProps="col-span-4 md:col-span-2 xl:col-span-1"
      />
      <TdItem
        attribute="Status do Box"
        value={
          <StatusBadge dot tone={status.tone}>
            {status.label}
          </StatusBadge>
        }
        colProps="col-span-8 md:col-span-4 xl:col-span-3"
      />
      <TdItem
        attribute={box.business?.tampered ? 'Transação Violada' : 'Transação'}
        value={
          hasTransaction
            ? `${box.business?.code} | ${formatPhone(box.business?.phone ?? '')}`
            : '-'
        }
        colProps="col-span-12 xl:col-span-4 code"
      />
    </div>
  )
}

export { BoxCell }
