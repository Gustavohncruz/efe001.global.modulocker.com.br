import dayjs from 'dayjs'
import { ModalContainer, TdItem, JsonViewer } from '@/components/common'
import type { ILegacyEventsResponse } from '../../types'

interface ModalEventDetailProps {
  open: boolean
  onClose: () => void
  data: ILegacyEventsResponse
}

const ModalEventDetail = ({ open, onClose, data }: ModalEventDetailProps) => {
  return (
    <ModalContainer
      title="Detalhes do Evento"
      open={open}
      onClose={onClose}
      size="xl"
    >
      <div className="grid grid-cols-12 gap-2">
        <TdItem
          attribute="Número de Série"
          value={data.serialNumber}
          colProps="col-span-6 code"
        />
        <TdItem
          attribute="Data/Hora"
          value={dayjs(data.createdAt).format('DD/MM/YYYY HH:mm:ss')}
          colProps="col-span-6"
        />
        <TdItem attribute="Código" value={data.mcmid} colProps="col-span-4" />
        <TdItem attribute="Box" value={data.tag} colProps="col-span-4" />
        <TdItem attribute="Arg" value={data.arg} colProps="col-span-4" />
        <TdItem
          attribute="NotifCode"
          value={data.notifCode}
          colProps="col-span-6"
        />
        <TdItem
          attribute="NotifTag"
          value={data.notifTag}
          colProps="col-span-6"
        />
        {data.obj && (
          <div className="col-span-12">
            <JsonViewer title="Objeto" data={data.obj} />
          </div>
        )}
      </div>
    </ModalContainer>
  )
}

export { ModalEventDetail }
