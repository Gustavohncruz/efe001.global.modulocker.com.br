import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconArrowLeft,
  IconExternalLink,
  IconRefresh,
  IconServer2
} from '@tabler/icons-react'
import { IconTextButton, InfoBanner, SkeletonBlock } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { appDataStore } from '@/store'

const NOC_PATH = '/noc/'
const NOC_SESSION_PATH = '/noc/session'
const TIMEOUT_MS = 12_000
const RENOVACAO_ANTECIPADA_MS = 60_000

type Falha = 'sem-permissao' | 'indisponivel'

type Resultado = { falha?: Falha; expiresIn?: number }

const NocFrame = () => {
  const navigate = useNavigate()
  const { theme } = useTheme()

  const [autorizado, setAutorizado] = useState(false)
  const [falha, setFalha] = useState<Falha>()
  const [carregando, setCarregando] = useState(true)
  const [expirou, setExpirou] = useState(false)
  const [recarga, setRecarga] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  /**
   * @returns `expiresIn` em segundos quando a sessão abriu, ou a falha que impediu
   */
  const abrirSessao = useCallback(async (): Promise<Resultado> => {
    const { tk } = appDataStore.getState()

    if (!tk) return { falha: 'sem-permissao' }

    try {
      const resposta = await fetch(NOC_SESSION_PATH, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tk}`
        },
        credentials: 'same-origin'
      })

      if (resposta.status === 401 || resposta.status === 403) {
        return { falha: 'sem-permissao' }
      }

      if (!resposta.ok) return { falha: 'indisponivel' }

      const { expiresIn } = await resposta.json()

      return { expiresIn }
    } catch {
      return { falha: 'indisponivel' }
    }
  }, [])

  useEffect(() => {
    let ativo = true
    let renovacao: ReturnType<typeof setTimeout>

    const aplicar = ({ falha: recusa, expiresIn }: Resultado) => {
      if (!ativo) return

      if (recusa) {
        setFalha(recusa)
        return
      }

      setFalha(undefined)
      setAutorizado(true)

      if (!expiresIn) return

      const emMs = Math.max(expiresIn * 1000 - RENOVACAO_ANTECIPADA_MS, 30_000)
      renovacao = setTimeout(() => abrirSessao().then(aplicar), emMs)
    }

    abrirSessao().then(aplicar)

    return () => {
      ativo = false
      clearTimeout(renovacao)
    }
  }, [abrirSessao])

  useEffect(() => {
    if (!autorizado) return

    timer.current = setTimeout(() => {
      setCarregando((atual) => {
        if (atual) setExpirou(true)
        return false
      })
    }, TIMEOUT_MS)

    return () => clearTimeout(timer.current)
  }, [autorizado, recarga])

  const recarregar = () => {
    setCarregando(true)
    setExpirou(false)
    setRecarga((n) => n + 1)
  }

  const aoCarregar = () => {
    clearTimeout(timer.current)
    setCarregando(false)
    setExpirou(false)
  }

  const header = childHeader(commonHeaders.dashboard.parkHealth, {
    title: 'Sistema · NOC',
    goBack: '/dashboards/park',
    Icon: <IconServer2 size={26} />
  })

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="w-full text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <IconTextButton
              icon={<IconArrowLeft size={16} />}
              label="Voltar ao Status do Parque"
              color="secondary"
              onClick={() => navigate('/dashboards/park')}
              className="self-start"
            />

            <div className="flex flex-row gap-3 justify-end">
              <IconTextButton
                icon={<IconRefresh size={16} />}
                label="Recarregar"
                color="secondary"
                onClick={recarregar}
              />
              <IconTextButton
                icon={<IconExternalLink size={16} />}
                label="Abrir em nova aba"
                color="secondary"
                iconAlign="right"
                disabled={!autorizado}
                onClick={() =>
                  window.open(NOC_PATH, '_blank', 'noopener,noreferrer')
                }
              />
            </div>
          </div>

          {falha === 'sem-permissao' && (
            <div className="mb-3">
              <InfoBanner variant="warning">
                Seu perfil não tem acesso ao NOC.
              </InfoBanner>
            </div>
          )}

          {falha === 'indisponivel' && (
            <div className="mb-3">
              <InfoBanner variant="error">
                Não foi possível abrir a sessão do NOC. Tente novamente em
                instantes.
              </InfoBanner>
            </div>
          )}

          {expirou && (
            <div className="mb-3">
              <InfoBanner variant="warning">
                O NOC não respondeu a tempo. Use “Recarregar” para tentar de
                novo.
              </InfoBanner>
            </div>
          )}

          {!falha && (
            <div
              className="relative rounded-xl overflow-hidden border"
              style={{
                borderColor: theme.border.secondary,
                height: 'calc(100vh - 240px)',
                minHeight: 420
              }}
            >
              {(carregando || !autorizado) && (
                <SkeletonBlock className="absolute inset-0 animate-pulse rounded-none" />
              )}

              {autorizado && (
                <iframe
                  key={recarga}
                  src={NOC_PATH}
                  onLoad={aoCarregar}
                  title="NOC"
                  className="w-full h-full block"
                  style={{ border: 0 }}
                />
              )}
            </div>
          )}

          <p className="text-[11px] mt-2" style={{ color: theme.text.opacity }}>
            Conteúdo do NOC servido pela própria aplicação
          </p>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export { NocFrame }
export default NocFrame
