import dayjs from 'dayjs'
import { EmptyState, ModalContainer, TdItem } from '@/components/common'
import type { IGvOffEventsResponse } from '../../types'

interface ModalEventStepsProps {
  open: boolean
  onClose: () => void
  data: IGvOffEventsResponse
}

const ModalEventSteps = ({ open, onClose, data }: ModalEventStepsProps) => {
  const steps = data.steps ?? []

  return (
    <ModalContainer
      title="Steps do Evento"
      open={open}
      onClose={onClose}
      size="2xl"
    >
      {steps.length ? (
        <div className="grid grid-cols-12 gap-3">
          {steps.map((step, index) => (
            <div
              key={index}
              className="col-span-12 grid grid-cols-12 gap-2"
            >
              <TdItem
                attribute="Data/Hora"
                value={dayjs(step.createAt).format('DD/MM/YYYY HH:mm:ss')}
                colProps="col-span-6"
              />
              <TdItem
                attribute="Evento"
                value={step.stepEvent}
                colProps="col-span-6"
              />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState message="Nenhum step registrado para este evento." />
      )}
    </ModalContainer>
  )
}

export { ModalEventSteps }
