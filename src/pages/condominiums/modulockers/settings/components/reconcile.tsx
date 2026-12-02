import { useEffect, useRef } from 'react'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { IconRefresh } from '@tabler/icons-react'
import { Button } from '@/components/form'
import { StatusBadge, Tooltip } from '@/components/common'
import { useDeviceSettingsReconcileService } from '../services'
import { withFinishNotice } from '@/helpers/platform-notifications'

interface ReconcileButtonProps {
  serialNumber: string
  /** Chamado quando um pedido acompanhado na tela termina com sucesso */
  onDone: () => void
}

const formatDate = (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm')

/**
 * Reconciliação das configurações: o servidor lê do dispositivo as que não são
 * de identidade e passa a refletir o que está lá. A leitura é assíncrona, e
 * com o dispositivo fora do ar as tentativas seguem por alguns minutos.
 */
const ReconcileButton = ({ serialNumber, onDone }: ReconcileButtonProps) => {
  const { reconcile, getReconcile, postReconcile, loadingReconcile } =
    useDeviceSettingsReconcileService(serialNumber)

  const status = reconcile?.status
  const pending = status === 'pending'

  // Só recarrega as configurações quando o pedido terminou nesta tela, e não
  // ao abrir a página com um pedido antigo já concluído.
  const previousStatus = useRef(status)
  useEffect(() => {
    if (previousStatus.current === 'pending' && status === 'done') onDone()
    previousStatus.current = status
  }, [status, onDone])

  const handleReconcile = () => {
    toast
      .promise(postReconcile(), {
        loading: 'Enviando...',
        success: withFinishNotice(
          'Pedido enviado. Lendo as configurações do dispositivo.'
        ),
        error: 'Falha ao pedir a reconciliação.'
      })
      .then(() => getReconcile())
  }

  return (
    <Button
      label={pending ? 'Lendo o dispositivo...' : 'Reconciliar'}
      variant="outline"
      icon={<IconRefresh size={16} className={pending ? 'animate-spin' : ''} />}
      onClick={handleReconcile}
      disabled={pending || loadingReconcile}
    />
  )
}

/** Resultado do pedido de reconciliação mais recente. */
const ReconcileStatus = ({ serialNumber }: { serialNumber: string }) => {
  const { reconcile } = useDeviceSettingsReconcileService(serialNumber)

  if (reconcile?.status === 'failed') {
    return (
      <StatusBadge tone="error" dot>
        {`Reconciliação de ${formatDate(reconcile.createdAt)} falhou: o dispositivo não respondeu`}
      </StatusBadge>
    )
  }

  if (reconcile?.status !== 'done') return null

  const changes = reconcile.changed

  return (
    <Tooltip
      disabled={!changes.length}
      direction="bottom"
      text={
        <ul className="text-xs font-mono text-left">
          {changes.map((change) => (
            <li key={change.key}>
              {change.from === null
                ? `${change.key}: nova, com "${change.to}"`
                : `${change.key}: de "${change.from}" para "${change.to}"`}
            </li>
          ))}
        </ul>
      }
    >
      <StatusBadge tone="success" dot>
        {`Reconciliado em ${formatDate(reconcile.updatedAt)}: ` +
          `${changes.length} alterada(s)`}
      </StatusBadge>
    </Tooltip>
  )
}

export { ReconcileButton, ReconcileStatus }
