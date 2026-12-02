import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { KeyValueGrid, Modal } from '@/components/common'
import { Button } from '@/components/form'
import { OpenBox } from '@/pages/condominiums/commands/functionalities/open-box'
import { useDeviceConsoleStore } from '@/store'
import { useTheme } from '@/theme'
import { BOX_STATUS_LABEL, formatDateTime } from '../../helpers'
import { useServicesParkEvoRestoreDrivers } from '../../services'
import type { BoxDaLeitura } from '../hooks/use-device-console-data'
import { numero, rotuloDoBox, simNao } from '../helpers'
import { DetailModal } from './detail-modal'

interface BoxModalProps {
  serialNumber: string
  boxes: BoxDaLeitura[]
  fetchedAt?: string
}

const BoxModal: FC<BoxModalProps> = ({ serialNumber, boxes, fetchedAt }) => {
  const { theme } = useTheme()
  const { box: state } = useDeviceConsoleStore()
  const { restoreDrivers, restoringDrivers } =
    useServicesParkEvoRestoreDrivers()
  const [acao, setAcao] = useState<'abrir' | null>(null)
  const [confirmando, setConfirmando] = useState(false)

  const box = boxes.find((item) => item.tag === state.openTag)
  if (!box) return null

  const fechar = () => {
    setAcao(null)
    state.closeBox()
  }

  const normalizar = async () => {
    await toast
      .promise(restoreDrivers(serialNumber, [box.tag]), {
        loading: 'Enviando a normalização...',
        success: 'Normalização enviada. O resultado chega no sininho.',
        error: 'Não foi possível enviar a normalização.'
      })
      .catch(() => null)
      .finally(() => setConfirmando(false))
  }

  const comEncomenda = box.status === 'ocupado' || !!box.deliveredAt

  return (
    <DetailModal
      open
      title={`${rotuloDoBox(box)} · ${box.size}`}
      subtitle={
        fetchedAt ? `Leitura de ${formatDateTime(fetchedAt)}` : undefined
      }
      onClose={fechar}
    >
      <div className="flex flex-col gap-4">
        <KeyValueGrid
          rows={[
            ['Estado', BOX_STATUS_LABEL[box.status]],
            ['Tamanho', box.size],
            ['Módulo', numero(box.modulo)],
            ['Tag', numero(box.tag)],
            ['Porta', box.doorClosed ? 'Fechada' : 'Aberta'],
            ['Fechadura', box.alive ? 'Respondendo' : 'Sem resposta'],
            ['Cadastrado na controladora', simNao(box.enrolled, 'Sim', 'Não')],
            ['Bloqueado', simNao(box.blocked, 'Sim', 'Não')],
            ['Violação', simNao(box.tampered, 'Detectada', 'Não')],
            ['Encomenda desde', formatDateTime(box.deliveredAt)]
          ]}
        />

        <div
          className="flex flex-col gap-2 border-t pt-3"
          style={{ borderColor: theme.border.secondary }}
        >
          <span
            className="text-[11px] font-semibold tracking-wide uppercase"
            style={{ color: theme.text.opacity }}
          >
            Ações
          </span>
          <div className="flex flex-wrap gap-2">
            {box.tampered && (
              <Button
                label="Normalizar"
                size="sm"
                variant="primary"
                disabled={restoringDrivers}
                onClick={() => setConfirmando(true)}
              />
            )}
            {!comEncomenda && (
              <Button
                label="Abrir"
                size="sm"
                variant="outline"
                onClick={() => setAcao('abrir')}
              />
            )}
          </div>
        </div>

        {acao === 'abrir' && (
          <OpenBox serialNumber={serialNumber} tag={box.tag} />
        )}
      </div>

      <Modal
        open={confirmando}
        title={`Normalizar ${rotuloDoBox(box)}`}
        size="md"
        onClose={() => setConfirmando(false)}
        onConfirm={normalizar}
        confirmText="Normalizar"
        loading={restoringDrivers}
      >
        <p className="text-[14px]">
          Limpa a marcação de violação do box. Com a porta aberta ou sem
          resposta, o box não normaliza. O resultado chega no sininho.
        </p>
      </Modal>
    </DetailModal>
  )
}

export { BoxModal }
