import dayjs from 'dayjs'
import { JsonViewer, ModalContainer, TdItem } from '@/components/common'
import type { IVoltsEventsResponse } from '../../types'
import { getVoltsEventLabel } from './event-labels'

interface ModalEventDetailProps {
  open: boolean
  onClose: () => void
  data: IVoltsEventsResponse
}

const ModalEventDetail = ({ open, onClose, data }: ModalEventDetailProps) => {
  const hasArgs = !!data.args && Object.keys(data.args).length > 0

  return (
    <ModalContainer
      title="Detalhes do Evento"
      open={open}
      onClose={onClose}
      size="2xl"
    >
      <div className="grid grid-cols-12 gap-2">
        <TdItem
          attribute="Dispositivo"
          value={data.voltstations?.description}
          colProps="col-span-6"
        />
        <TdItem
          attribute="Número de Série"
          value={data.voltstations?.serialNumber ?? '-'}
          colProps="col-span-6 code"
        />
        <TdItem
          attribute="Evento"
          value={getVoltsEventLabel(data.event)}
          colProps="col-span-6"
        />
        <TdItem
          attribute="Data/Hora"
          value={dayjs(data.ocurredAt).format('DD/MM/YYYY HH:mm:ss')}
          colProps="col-span-6"
        />
        <TdItem attribute="ID" value={data.id} colProps="col-span-12 code" />
        {hasArgs && (
          <div className="col-span-12">
            <JsonViewer title="Args" data={JSON.stringify(data?.args ?? {})} />
          </div>
        )}
      </div>
    </ModalContainer>
  )
}

export { ModalEventDetail }
