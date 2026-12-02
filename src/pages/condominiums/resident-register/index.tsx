import { useMemo, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { IconAlertTriangle } from '@tabler/icons-react'
import { EmptyState, Loading } from '@/components/common'
import { ModulockerLogo } from '@/components/modulocker-logo'
import { useTheme } from '@/theme'
import { RESIDENT_REGISTER_TEXTS as T } from './constants/texts'
import { useGetInfo, useGetValidate } from './services'
import { buildRegisterInfo, RegisterInfoProvider, toResidents } from './helpers'
import { FormRegisterDesktop, FormRegisterMobile } from './components'

/** Casca da página pública: fundo, logo e conteúdo centralizado. */
const PageShell = ({ children }: { children: ReactNode }) => {
  const { theme } = useTheme()
  return (
    <div
      className="min-h-screen w-full"
      style={{ backgroundColor: theme.background.secondary }}
    >
      <div className="mx-auto flex justify-center items-center w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
        <ModulockerLogo width="200px" />
        {children}
      </div>
    </div>
  )
}

/**
 * Cadastro público de moradores (resident-enroll). Acessado por um token de
 * convite (`/resident-enroll/:token`), sem login. Fluxo: valida o token e busca
 * as informações da sessão → renderiza o formulário (master-detail no desktop,
 * passo a passo no mobile).
 */
const CondoResidentRegister = () => {
  const { token = '' } = useParams<{ token: string }>()
  const { isMobile } = useTheme()

  const { validation, loadingValidation } = useGetValidate(token)

  const isValid = validation?.valid

  const { info, loadingInfo } = useGetInfo(token, !loadingValidation)

  const registerInfo = useMemo(() => buildRegisterInfo(info), [info])
  // Depende do registerInfo: os valores da unidade vêm como rótulo e são
  // convertidos para o id da opção usando os unitFields do buildingInfo.
  const initialResidents = useMemo(
    () => toResidents(info?.residents, registerInfo.unitFields),
    [info, registerInfo]
  )

  if (loadingValidation) {
    return (
      <PageShell>
        <Loading active />
      </PageShell>
    )
  }

  if (!isValid) {
    return (
      <PageShell>
        <div className="flex flex-1 items-center justify-center py-10">
          <EmptyState
            className="w-full max-w-md"
            icon={<IconAlertTriangle size={32} />}
            message={T.page.invalidToken}
          />
        </div>
      </PageShell>
    )
  }

  if (loadingInfo || !info) {
    return (
      <PageShell>
        <Loading active />
      </PageShell>
    )
  }

  return (
    <PageShell>
      <RegisterInfoProvider value={registerInfo}>
        {isMobile ? (
          <FormRegisterMobile
            token={token}
            initialResidents={initialResidents}
          />
        ) : (
          <FormRegisterDesktop
            token={token}
            initialResidents={initialResidents}
          />
        )}
      </RegisterInfoProvider>
    </PageShell>
  )
}

export default CondoResidentRegister
