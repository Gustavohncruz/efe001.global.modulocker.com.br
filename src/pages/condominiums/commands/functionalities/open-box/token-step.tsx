import { useEffect, useState, type FC } from 'react'
import { IconKey, IconSend } from '@tabler/icons-react'
import { IconTextButton, InfoBanner } from '@/components/common'
import { FormTitle, InputCode } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'

const TOKEN_LENGTH = 8

interface TokenStepProps {
  managerName: string
  expiresAt: string
  token: string
  attemptsLeft: number
  error?: string
  locked: boolean
  confirming: boolean
  resending: boolean
  onTokenChange: (token: string) => void
  onExpire: () => void
  onResend: () => void
  onBack: () => void
  onConfirm: () => void
}

/**
 * @param expiresAt instante ISO em que o token deixa de valer
 * @returns milissegundos que faltam, nunca negativo
 */
const remainingMs = (expiresAt: string) =>
  Math.max(0, new Date(expiresAt).getTime() - Date.now())

const formatClock = (ms: number) => {
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

const attemptsLabel = (attempts: number) => {
  if (attempts <= 0) return 'Nenhuma tentativa restante'
  return attempts === 1
    ? '1 tentativa restante'
    : `${attempts} tentativas restantes`
}

const TokenStep: FC<TokenStepProps> = ({
  managerName,
  expiresAt,
  token,
  attemptsLeft,
  error,
  locked,
  confirming,
  resending,
  onTokenChange,
  onExpire,
  onResend,
  onBack,
  onConfirm
}) => {
  const { theme } = useTheme()
  const [left, setLeft] = useState(() => remainingMs(expiresAt))

  useEffect(() => {
    const tick = () => {
      const ms = remainingMs(expiresAt)
      setLeft(ms)
      if (!ms) {
        clearInterval(timer)
        onExpire()
      }
    }

    const timer = setInterval(tick, 1000)
    tick()

    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt])

  const complete = new RegExp(`^\\d{${TOKEN_LENGTH}}$`).test(token)

  return (
    <FormWrapper
      initialValues={{}}
      onSubmit={onConfirm}
      onConfirm={onConfirm}
      onBack={onBack}
      backLabel="Trocar gestor"
      confirmLabel="OK"
      confirmDisabled={!complete || locked || !left}
      loading={confirming || resending}
    >
      <FormTitle
        title="Digite o token informado pelo gestor"
        icon={<IconKey size={20} />}
      />

      <InfoBanner
        variant="success"
        appearance="soft"
        Icon={<IconSend size={18} className="shrink-0" />}
        aside={
          <span className="font-mono tabular-nums">
            {left ? `expira em ${formatClock(left)}` : 'expirado'}
          </span>
        }
      >
        <span>
          Token enviado por WhatsApp para <strong>{managerName}</strong>
        </span>
      </InfoBanner>

      <div className="flex flex-col gap-2">
        <InputCode
          value={token}
          onChange={onTokenChange}
          length={TOKEN_LENGTH}
          groupSize={4}
          error={!!error}
          disabled={locked || confirming}
          autoFocus
        />
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {attemptsLabel(attemptsLeft)}
        </span>
      </div>

      {error && (
        <InfoBanner variant="error" appearance="soft">
          {error}
        </InfoBanner>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <IconTextButton
          icon={<IconSend size={16} />}
          label="Enviar outro token"
          disabled={resending || confirming}
          onClick={onResend}
        />
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          (o anterior deixa de valer)
        </span>
      </div>
    </FormWrapper>
  )
}

export { TokenStep }
