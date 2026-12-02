import { useState, type FC } from 'react'
import {
  Accordion,
  CodeValue,
  Spinner,
  StepsTimeline,
  TdItem
} from '@/components/common'
import { useTheme } from '@/theme'
import { BOX_SIZES } from '../../modulockers/components'
import type { IMlswRentRow } from '../../types'
import { useServicesRentDetail } from '../services'
import { formatRentDateTime, syncHint } from './helpers'
import { RENT_STEP_LABELS } from './rent-labels'

interface RentTrailProps {
  rent: IMlswRentRow
}

/**
 * A trilha do que aconteceu no equipamento, aberta no lugar.
 *
 * O detalhe só é buscado quando alguém abre — uma página de reservas são vinte
 * linhas, e carregar a trilha das vinte para mostrar uma é gastar vinte
 * requisições e trazer vinte senhas para a tela.
 */
const RentTrail: FC<RentTrailProps> = ({ rent }) => {
  const { theme } = useTheme()

  const [opened, setOpened] = useState(false)

  const { rentDetail, loadingDetail } = useServicesRentDetail(
    opened ? rent.id : undefined
  )

  const steps = rentDetail?.steps ?? []

  return (
    <Accordion
      title="Detalhes da reserva"
      open={opened}
      onToggle={setOpened}
      className="mt-2"
    >
      <Spinner active={loadingDetail} />

      {!loadingDetail && !!rentDetail && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Box"
              value={`${rentDetail.box} · ${BOX_SIZES[rentDetail.size] ?? '-'}`}
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Documento"
              value={rentDetail.userDoc}
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Código"
              value={rentDetail.code ?? '-'}
              colProps="col-span-6 md:col-span-3 code"
            />
            <TdItem
              attribute="Senha"
              value={
                <CodeValue valueType="password">
                  {rentDetail.password ?? '-'}
                </CodeValue>
              }
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Início"
              value={formatRentDateTime(rentDetail.startedAt)}
              colProps="col-span-6 md:col-span-4"
            />
            <TdItem
              attribute="Fim"
              value={formatRentDateTime(rentDetail.finishedAt)}
              colProps="col-span-6 md:col-span-4"
            />
            <TdItem
              attribute="Chegou ao servidor"
              value={formatRentDateTime(rentDetail.receivedAt)}
              colProps="col-span-12 md:col-span-4"
            />
          </div>

          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {syncHint(rentDetail.startedAt, rentDetail.receivedAt)}
          </span>

          {!steps.length ? (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              Esta reserva ainda não tem passos sincronizados. O equipamento
              pode estar sem rede — o que já aconteceu chega quando ele
              reconectar.
            </span>
          ) : (
            <StepsTimeline
              steps={steps.map((step) => ({
                step: RENT_STEP_LABELS[step.step] ?? step.step,
                description: formatRentDateTime(step.at)
              }))}
            />
          )}
        </div>
      )}
    </Accordion>
  )
}

export { RentTrail }
