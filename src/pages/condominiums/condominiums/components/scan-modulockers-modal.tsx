import { useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { EmptyState, ModalContainer } from '@/components/common'
import { Checkbox } from '@/components/form'
import { useTheme } from '@/theme'
import { useServicesScanModulockers } from '../services'

interface ScanModulockersModalProps {
  open: boolean
  condoId: string
  onClose: () => void
}

/**
 * Habilita e desabilita os modulockers do condomínio na varredura do parque.
 * É operação, não consulta — o modal de Ativação no Modulocker mostra o
 * resultado de uma ativação que já aconteceu e não se mistura com este.
 */
const ScanModulockersModal: FC<ScanModulockersModalProps> = ({
  open,
  condoId,
  onClose
}) => {
  const { theme } = useTheme()

  const {
    scanModulockers,
    refetchScanModulockers,
    putModulockerConnState,
    loadingScanModulockers,
    savingScanModulockers
  } = useServicesScanModulockers(condoId, open)

  // `null` significa "ainda não mexeram": a seleção então é o próprio estado
  // vindo do backend. Voltar para `null` (ao fechar ou após gravar) é o que
  // ressincroniza a tela com os dados recarregados, sem efeito de sincronismo.
  const [touched, setTouched] = useState<string[] | null>(null)

  const onScan = useMemo(
    () =>
      (scanModulockers ?? [])
        .filter((modulocker) => modulocker.connState === 'activeOnScan')
        .map((modulocker) => modulocker.serialNumber),
    [scanModulockers]
  )

  const selected = touched ?? onScan

  const toEnable = useMemo(
    () => selected.filter((serial) => !onScan.includes(serial)),
    [selected, onScan]
  )

  const toDisable = useMemo(
    () => onScan.filter((serial) => !selected.includes(serial)),
    [selected, onScan]
  )

  const unchanged = toEnable.length === 0 && toDisable.length === 0

  const handleToggle = (serial: string) =>
    setTouched(
      selected.includes(serial)
        ? selected.filter((item) => item !== serial)
        : [...selected, serial]
    )

  const handleClose = () => {
    setTouched(null)
    onClose()
  }

  const handleUpdate = () => {
    // Os dois lados da diferença são chamadas distintas: o endpoint grava um
    // `connState` por requisição, para a lista de seriais que recebe.
    const update = async () => {
      if (toEnable.length > 0)
        await putModulockerConnState(toEnable, 'activeOnScan')

      if (toDisable.length > 0)
        await putModulockerConnState(toDisable, 'outOfScan')
    }

    toast
      .promise(update(), {
        loading: 'Atualizando varredura...',
        success: 'Varredura atualizada com sucesso!',
        error: 'Falha ao atualizar a varredura.'
      })
      .then(() => {
        refetchScanModulockers()
        handleClose()
      })
  }

  const hasModulockers = Boolean(scanModulockers?.length)

  return (
    <ModalContainer
      open={open}
      title="Varredura dos Modulockers"
      size="md"
      closeText="Fechar"
      confirmText="Atualizar"
      confirmDisabled={unchanged || !hasModulockers}
      loading={loadingScanModulockers || savingScanModulockers}
      onClose={handleClose}
      onConfirm={handleUpdate}
    >
      {loadingScanModulockers ? (
        <div className="flex justify-center py-6">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#FF6500] border-t-transparent" />
        </div>
      ) : !hasModulockers ? (
        <EmptyState message="Nenhum modulocker cadastrado neste condomínio." />
      ) : (
        <div className="flex flex-col gap-3">
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Marcados entram na varredura de conexão e nos indicadores do parque.
          </span>

          <div className="flex flex-col gap-2">
            {scanModulockers.map((modulocker) => (
              <div
                key={modulocker.serialNumber}
                className="flex items-center justify-between gap-3"
              >
                <Checkbox
                  label={modulocker.description}
                  checked={selected.includes(modulocker.serialNumber)}
                  onCheck={() => handleToggle(modulocker.serialNumber)}
                />
                <span
                  className="text-right text-xs"
                  style={{ color: theme.text.opacity }}
                >
                  {modulocker.serialNumber}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ModalContainer>
  )
}

export { ScanModulockersModal }
