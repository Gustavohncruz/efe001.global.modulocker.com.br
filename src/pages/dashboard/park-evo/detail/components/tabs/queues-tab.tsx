import type { FC } from 'react'
import { IconAlertTriangle } from '@tabler/icons-react'
import { EmptyState, RefreshButton } from '@/components/common'
import { SectionCard } from '@/pages/dashboard/components'
import { numero } from '../../helpers'
import { DeviceSyncActions } from '../device-sync-actions'
import { QueueKpis } from './queue-kpis'
import type { DeviceTabProps } from './types'

const QueuesTab: FC<DeviceTabProps> = (props) => {
  const { data } = props
  const { queues, errorQueues, refreshingQueues, refreshQueues } = data.queues
  const problemas = queues.reduce(
    (soma, indicador) => soma + (indicador.total ?? 0),
    0
  )

  return (
    <>
      <SectionCard
        title="Inbox e outbox"
        badge={
          queues.length
            ? `${numero(problemas)} item(ns) com problema`
            : undefined
        }
        badgeAlerta={problemas > 0}
        actions={
          <RefreshButton
            onClick={() => refreshQueues()}
            loading={refreshingQueues}
          />
        }
      >
        {errorQueues ? (
          <div className="col-span-full">
            <EmptyState
              message="Não foi possível ler o inbox e o outbox deste Modulocker."
              icon={<IconAlertTriangle size={32} />}
            />
          </div>
        ) : (
          <QueueKpis {...props} />
        )}
      </SectionCard>

      <SectionCard title="Sincronização dos destinatários">
        <div className="col-span-full">
          <DeviceSyncActions serialNumber={data.serialNumber} />
        </div>
      </SectionCard>
    </>
  )
}

export { QueuesTab }
