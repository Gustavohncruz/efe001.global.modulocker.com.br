import type { FC } from 'react'
import { IconPackage } from '@tabler/icons-react'
import { CodeValue, InfoBanner } from '@/components/common'
import { useTheme } from '@/theme'
import type { ITransactionsResponse } from '@/pages/condominiums/types'
import type { ISeedDeliveryResponse } from '../../types'

interface ResultCardProps {
  result: ISeedDeliveryResponse
  delivery?: ITransactionsResponse
  waiting: boolean
}

const STATE_LABEL: Record<string, string> = {
  JUST_CREATED: 'Criada',
  WAITING_PICKUP: 'Aguardando retirada',
  PICKED: 'Retirada',
  COLLECTED: 'Coletada',
  CANCELED: 'Cancelada',
  FINISHED: 'Concluída',
  PURGED: 'Expurgada',
  EXPIRED: 'Expirada',
  EXCEPTION_ON_DOOR_OPEN: 'Falha ao abrir a porta',
  EXCEPTION_DOOR_LEFT_OPEN: 'Porta deixada aberta',
  EXCEPTION_TAMPERED: 'Violação'
}

const ResultCard: FC<ResultCardProps> = ({ result, delivery, waiting }) => {
  const { theme } = useTheme()

  return (
    <div
      className="flex flex-col gap-3 rounded-xl p-4"
      style={{ backgroundColor: theme.background.secondary }}
    >
      <div className="flex items-center gap-2">
        <IconPackage size={20} color={theme.text.secondary} />
        <span className="text-sm font-semibold uppercase">
          Encomenda semeada na porta {result.port}
        </span>
      </div>

      {delivery ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span style={{ color: theme.text.opacity }}>Número</span>
            <CodeValue valueType="copy">{delivery.code}</CodeValue>
          </div>
          <div className="flex items-center gap-2">
            <span style={{ color: theme.text.opacity }}>Situação</span>
            <span>
              {STATE_LABEL[delivery.transactionState] ??
                delivery.transactionState}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span style={{ color: theme.text.opacity }}>Tamanho</span>
            <span>{delivery.size}</span>
          </div>
        </div>
      ) : waiting ? (
        <InfoBanner variant="info">
          Encomenda criada no equipamento. Aguardando ela subir para o servidor
          para exibir o número...
        </InfoBanner>
      ) : (
        <InfoBanner variant="warning">
          A encomenda foi criada no equipamento, mas ainda não apareceu no
          servidor. Ela sobe sozinha quando o Modulocker tiver rede — confira em
          Encomendas mais tarde.
        </InfoBanner>
      )}

      {result.doorCycleStarted && (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          A porta foi comandada a abrir. O desfecho fica registrado no histórico
          da encomenda.
        </span>
      )}

      <div className="flex items-center gap-2 text-xs">
        <span style={{ color: theme.text.opacity }}>Identificador</span>
        <CodeValue valueType="copy">{result.deliveryId ?? '-'}</CodeValue>
      </div>
    </div>
  )
}

export { ResultCard }
