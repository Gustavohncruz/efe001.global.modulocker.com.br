import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { InfoBanner, StatusBadge } from '@/components/common'
import { Switch } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { SelectMlsw } from '../components'
import { useServicesArgus } from './services'

const argusHeader: ContentHeader = commonHeaders.mlsw.argus

/** ~1 fps: é o ritmo em que o device captura, e o frame vive 10 s no cache. */
const FRAME_INTERVAL_MS = 1000

/**
 * Quanto tempo sem quadro novo já significa que a tela parou de chegar. Dois
 * ciclos de captura: menos que isso acusaria falso a cada oscilação de rede.
 */
const STALE_FRAME_MS = 3000

/**
 * Espelhamento remoto de tela.
 *
 * O operador vê a tela do equipamento e toca nela. Três coisas moldam o
 * desenho, e todas vêm do frame ser efêmero:
 *
 * - **O polling só existe enquanto a tela está aberta e o espelhamento ligado.**
 *   É uma imagem em base64 por segundo; deixar rodando numa aba esquecida é
 *   tráfego contínuo por nada.
 * - **Quadro velho é dito, não exibido como se fosse atual.** Frame parado é
 *   indistinguível de equipamento travado, e o operador precisa saber qual dos
 *   dois está vendo.
 * - **O clique é convertido para coordenada normalizada** pela proporção do
 *   elemento renderizado. É o que faz o toque cair no lugar certo
 *   independentemente do tamanho da janela do navegador.
 */
const MlswArgus = () => {
  const { theme } = useTheme()
  const [params] = useSearchParams()

  // O painel de controle manda o serial pela rota.
  const [serial, setSerial] = useState(params.get('serial') ?? '')
  const [mirroring, setMirroring] = useState(false)

  const imageRef = useRef<HTMLImageElement>(null)

  const { frame, toggleMirroring, switching, sendTap } = useServicesArgus(
    serial || undefined,
    { refreshInterval: mirroring ? FRAME_INTERVAL_MS : 0 }
  )

  /**
   * O relógio da tela, que só corre com o espelhamento ligado: a idade do
   * quadro precisa envelhecer sozinha, senão um equipamento que parou de
   * capturar continuaria mostrando o último quadro como se fosse o de agora.
   */
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!mirroring) return

    const timer = setInterval(() => setNow(Date.now()), FRAME_INTERVAL_MS)

    return () => clearInterval(timer)
  }, [mirroring])

  const stale =
    !frame?.receivedAt ||
    now - new Date(frame.receivedAt).getTime() > STALE_FRAME_MS

  // Sair da tela desliga o espelhamento: o equipamento está num local de
  // instalação e não pode ficar capturando porque alguém fechou a aba.
  useEffect(
    () => () => {
      if (mirroring && serial) toggleMirroring(false).catch(() => undefined)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mirroring, serial]
  )

  const handleToggle = async () => {
    try {
      await toggleMirroring(!mirroring)
      setMirroring(!mirroring)
    } catch {
      toast.error('O equipamento não respondeu')
    }
  }

  const handleClick = async (event: React.MouseEvent<HTMLImageElement>) => {
    if (!mirroring || !imageRef.current) return

    const rect = imageRef.current.getBoundingClientRect()

    // Normalizada pela caixa renderizada, e não pelas dimensões do JPEG: o
    // device espera 0..1 sobre a própria janela.
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height

    try {
      await sendTap(Number(x.toFixed(4)), Number(y.toFixed(4)))
    } catch {
      toast.error('Não foi possível enviar o toque')
    }
  }

  return (
    <ContentWrapper contentHeader={argusHeader}>
      <PageContent>
        <div className="flex justify-between flex-wrap items-end gap-3">
          <div className="min-w-[280px] flex-1 sm:max-w-[520px]">
            <SelectMlsw
              serialNumber={serial}
              onChange={(serialNumber) => {
                setSerial(serialNumber)
                setMirroring(false)
              }}
            />
          </div>

          <div className="pb-2">
            <Switch
              label="Espelhar tela"
              checked={mirroring}
              onCheck={handleToggle}
              disabled={!serial || switching}
            />
          </div>

          {mirroring && (
            <StatusBadge dot tone={stale ? 'warning' : 'success'}>
              {stale
                ? 'Sem quadro novo'
                : `Quadro ${frame?.seq} · ${dayjs(frame?.receivedAt).format('HH:mm:ss')}`}
            </StatusBadge>
          )}
        </div>

        {!serial && (
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Escolha um equipamento para espelhar a tela.
          </span>
        )}

        {!!serial && !mirroring && (
          <InfoBanner>
            O espelhamento está desligado. Enquanto estiver assim, o equipamento
            não captura nada — e ele desliga sozinho depois de 15 minutos
            ligado.
          </InfoBanner>
        )}

        {!!serial && mirroring && stale && (
          <InfoBanner variant="warning">
            Nenhum quadro novo chegou. O equipamento pode estar fora do ar ou
            com a tela parada; o que aparece abaixo, se houver, é o último
            quadro recebido — não a tela de agora.
          </InfoBanner>
        )}

        {!!serial && (
          <div
            className="max-w-[900px] rounded-xl border p-3"
            style={{
              borderColor: theme.border.secondary,
              backgroundColor: theme.background.primary
            }}
          >
            {frame?.image ? (
              <img
                ref={imageRef}
                onClick={handleClick}
                src={`data:image/${frame.format ?? 'jpeg'};base64,${frame.image}`}
                alt="Tela do equipamento"
                className="w-full rounded-lg border"
                style={{
                  borderColor: theme.border.secondary,
                  cursor: mirroring ? 'crosshair' : 'default',
                  opacity: stale ? 0.5 : 1
                }}
              />
            ) : (
              <span className="text-sm" style={{ color: theme.text.opacity }}>
                Nenhum quadro disponível.
              </span>
            )}

            {!!frame && (
              <span className="text-xs" style={{ color: theme.text.opacity }}>
                {frame.w}×{frame.h} · clique na imagem para tocar na tela do
                equipamento
              </span>
            )}
          </div>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default MlswArgus
