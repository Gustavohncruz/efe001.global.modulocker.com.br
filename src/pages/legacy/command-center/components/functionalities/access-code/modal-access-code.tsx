import { useMemo, useState } from 'react'
import { IconEraser } from '@tabler/icons-react'
import toast from 'react-hot-toast'
import { IconButton, ModalContainer, Tooltip } from '@/components/common'
import { Input } from '@/components/form'
import { handleCodeWithSeparator } from '@/utils'
import { useServicesCommandCenter } from '../../../services'

interface ModalAccessCodeProps {
  open: boolean
  onClose: () => void
}

const ModalAccessCode = ({ open, onClose }: ModalAccessCodeProps) => {
  const [showPassword, setShowPassword] = useState(false)
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState('')

  const { recoveryPin, postRecoveryPin } = useServicesCommandCenter()

  const resPassword = useMemo(
    () => (showPassword ? recoveryPin?.password : undefined),
    [showPassword],
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPin(handleCodeWithSeparator(e.target.value))
    if (pinError) setPinError('')
  }

  const handleSubmit = () => {
    if (!pin) {
      setPinError('Por favor, insira o código de acesso.')
      return
    }
    toast
      .promise(postRecoveryPin(pin.replace(/[^a-zA-Z0-9]/g, '')), {
        loading: 'Enviando...',
        success: 'Código enviado com sucesso!',
        error: 'Erro ao enviar o código',
      })
      .then(() => setShowPassword(true))
      .catch(() => setShowPassword(false))
  }

  const clearCode = () => {
    setPin('')
    setPinError('')
    setShowPassword(false)
  }

  const handleClose = () => {
    clearCode()
    onClose()
  }

  return (
    <ModalContainer
      title="Código de Acesso"
      open={open}
      onClose={handleClose}
      closeText="Fechar"
      onConfirm={handleSubmit}
      confirmText="Enviar"
      confirmDisabled={!!resPassword}
    >
      <div className="flex justify-center">
        <div className="flex items-center gap-2 py-15">
          {!resPassword ? (
            <div className="flex flex-col">
              <Input
                maxLength={15}
                name="pin"
                placeholder="* - * - * - * - * - * - * - * - * - * - *"
                value={pin}
                onChange={handleChange}
              />
              {pinError && (
                <span className="mt-1 text-xs text-red-500">{pinError}</span>
              )}
            </div>
          ) : (
            <div className="flex gap-2 items-center text-center">
              <div className="font-mono text-lg tracking-wider uppercase">
                {resPassword}
              </div>
              <Tooltip text="Limpar Código">
                <IconButton onClick={clearCode}>
                  <IconEraser size={18} />
                </IconButton>
              </Tooltip>
            </div>
          )}
        </div>
      </div>
    </ModalContainer>
  )
}

export { ModalAccessCode }
