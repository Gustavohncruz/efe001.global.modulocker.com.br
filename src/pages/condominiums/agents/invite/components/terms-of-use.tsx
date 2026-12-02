import { useState } from 'react'
import { IconInfoCircle } from '@tabler/icons-react'
import { Button, Checkbox } from '@/components/form'
import { Loading } from '@/components/common'
import { ModulockerLogo } from '@/components/modulocker-logo'
import { useTheme } from '@/theme'

interface TermsOfUseProps {
  terms?: string
  loading?: boolean
  onAgree: () => void
}

const TermsOfUse = ({ terms, loading = false, onAgree }: TermsOfUseProps) => {
  const { theme } = useTheme()
  const [agree, setAgree] = useState(false)

  return (
    <>
      <Loading active={loading} />
      <div
        className="min-h-screen w-full"
        style={{ backgroundColor: theme.background.secondary }}
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
          <ModulockerLogo width="200px" />

          <div className="flex items-center gap-2">
            <IconInfoCircle
              size={22}
              style={{ color: theme.decoration.main }}
            />
            <span
              className="text-md font-semibold"
              style={{ color: theme.text.primary }}
            >
              Leia e aceite os termos de uso para seguir com o cadastro
            </span>
          </div>

          {/* Termos completos, sem rolagem própria: o usuário rola a página */}
          <div
            className="terms-of-use text-sm leading-relaxed"
            style={{ color: theme.text.primary }}
            dangerouslySetInnerHTML={{ __html: terms ?? '' }}
          />

          <Checkbox
            checked={agree}
            onCheck={() => setAgree((prev) => !prev)}
            label="Eu li e concordo com os termos de uso"
          />

          <Button
            label="Confirmar"
            variant="primary"
            onClick={onAgree}
            disabled={!agree}
          />
        </div>
      </div>
    </>
  )
}

export { TermsOfUse }
