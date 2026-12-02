import type { FC } from 'react'
import toast from 'react-hot-toast'
import { Modal } from '@/components/common'
import { useTheme } from '@/theme'
import type { ICorreiosCredentialResponse } from '../../types'

interface PostmanPasswordProps {
  open: boolean
  onClose: () => void
  credential?: ICorreiosCredentialResponse
  loading?: boolean
}

const CredentialDigits: FC<{ label: string; value: string }> = ({
  label,
  value
}) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col gap-2">
      <span
        className="text-sm font-semibold"
        style={{ color: theme.text.secondary }}
      >
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {value.split('').map((char, idx) => (
          <div
            key={`${label}-${idx}`}
            className="flex h-14 min-w-[44px] items-center justify-center rounded-lg border-2 text-2xl font-semibold"
            style={{
              borderColor: theme.decoration.main,
              backgroundColor: theme.decoration.opacity,
              color: theme.decoration.main
            }}
          >
            {char}
          </div>
        ))}
      </div>
    </div>
  )
}

const PostmanPassword: FC<PostmanPasswordProps> = ({
  open,
  onClose,
  credential,
  loading = false
}) => {
  const { theme } = useTheme()

  const handleCopy = () => {
    if (!credential) return
    navigator.clipboard.writeText(
      JSON.stringify({
        matricula: credential.matricula,
        senha: credential.senha
      })
    )
    toast.success('Credencial copiada!')
  }

  return (
    <Modal
      open={open}
      title="Senha do Carteiro"
      size="lg"
      onClose={onClose}
      onConfirm={handleCopy}
      confirmText="Copiar"
      closeText="Fechar"
      loading={loading || !credential}
    >
      {credential ? (
        <div className="flex flex-col gap-5">
          <span className="text-sm" style={{ color: theme.text.secondary }}>
            Credencial de teste de entrega — válida para {credential.date}.
          </span>
          <CredentialDigits label="Matrícula" value={credential.matricula} />
          <CredentialDigits label="Senha" value={credential.senha} />
        </div>
      ) : (
        <span className="text-sm" style={{ color: theme.text.secondary }}>
          Carregando credencial...
        </span>
      )}
    </Modal>
  )
}

export { PostmanPassword }
