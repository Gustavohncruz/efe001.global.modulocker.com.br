import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { Modal } from '@/components/common'
import { Button } from '@/components/form'
import { useServicesParkEvoDeviceSync } from '../../services'

type Confirmacao = 'usuarios' | 'unidades'

const DeviceSyncActions: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null)
  const { syncResidents, syncingResidents, fullResync, resyncing } =
    useServicesParkEvoDeviceSync()

  const confirmar = async () => {
    const pedido =
      confirmacao === 'usuarios'
        ? toast.promise(syncResidents(serialNumber), {
            loading: 'Enviando a sincronização...',
            success: 'Sincronização de usuários enviada.',
            error: 'Não foi possível sincronizar os usuários.'
          })
        : toast.promise(fullResync(serialNumber), {
            loading: 'Enviando...',
            success: 'Apagar unidades e sincronizar enviado.',
            error: 'Não foi possível apagar e sincronizar.'
          })

    await pedido.catch(() => null).finally(() => setConfirmacao(null))
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        label="Sincronizar usuários"
        size="sm"
        variant="outline"
        onClick={() => setConfirmacao('usuarios')}
      />
      <Button
        label="Apagar unidades e sincronizar"
        size="sm"
        variant="outline"
        onClick={() => setConfirmacao('unidades')}
      />

      <Modal
        open={confirmacao !== null}
        title={
          confirmacao === 'usuarios'
            ? 'Sincronizar usuários'
            : 'Apagar unidades e sincronizar'
        }
        size="md"
        onClose={() => setConfirmacao(null)}
        onConfirm={confirmar}
        confirmText={
          confirmacao === 'usuarios' ? 'Sincronizar' : 'Apagar e sincronizar'
        }
        loading={syncingResidents || resyncing}
      >
        {confirmacao === 'usuarios' ? (
          <p className="text-[14px]">
            Reenvia para {serialNumber} todos os destinatários ativos das
            unidades que ele atende.
          </p>
        ) : (
          <>
            <p className="text-[14px]">
              Apaga no {serialNumber} as unidades, os destinatários e os
              vínculos entre eles, e reenvia tudo a partir do cadastro. As
              encomendas no armário não são tocadas.
            </p>
            <p className="mt-2 text-[14px]">
              Enquanto o reenvio não termina, o equipamento não encontra os
              moradores na tela.
            </p>
          </>
        )}
      </Modal>
    </div>
  )
}

export { DeviceSyncActions }
