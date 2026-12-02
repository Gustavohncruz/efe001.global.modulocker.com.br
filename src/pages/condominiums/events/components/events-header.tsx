import { type FC, useEffect, useState } from 'react'
import { useTheme } from '@/theme'

interface Props {
  count: number
  total: number
  /** Muda para resetar o contador "atualizado há Ns" (refresh/troca de filtro). */
  resetKey: number
  onRefresh: () => void
}

/** Cabeçalho da tela: contagem + pílula ao vivo. */
export const EventsHeader: FC<Props> = ({
  count,
  total,
  resetKey,
  onRefresh
}) => {
  const { theme } = useTheme()
  const [secs, setSecs] = useState(0)

  // Zera o contador quando resetKey muda (reset de estado durante o render).
  const [prevReset, setPrevReset] = useState(resetKey)
  if (prevReset !== resetKey) {
    setPrevReset(resetKey)
    setSecs(0)
  }

  // Contador puramente visual (sem refetch); tica uma vez por segundo.
  useEffect(() => {
    const t = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [])

  const refreshText = secs < 3 ? 'atualizado agora' : `atualizado há ${secs}s`

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Mostrando{' '}
          <b style={{ color: theme.text.primary }}>
            {count.toLocaleString('pt-BR')}
          </b>{' '}
          de{' '}
          <b style={{ color: theme.text.primary }}>
            {total.toLocaleString('pt-BR')}
          </b>{' '}
          eventos do hardware
        </span>

        <button
          type="button"
          onClick={onRefresh}
          title="Atualizar agora"
          className="inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1"
          style={{ backgroundColor: '#E5F5EC' }}
        >
          <span className="ml-live-dot h-2 w-2 rounded-full bg-[#1F9D57]" />
          <span className="text-[11px] font-medium" style={{ color: '#177A43' }}>
            Ao vivo · {refreshText}
          </span>
          <style>{`
            @keyframes ml-live-pulse {
              0% { box-shadow: 0 0 0 0 rgba(31,157,87,.5); }
              70% { box-shadow: 0 0 0 6px rgba(31,157,87,0); }
              100% { box-shadow: 0 0 0 0 rgba(31,157,87,0); }
            }
            .ml-live-dot { animation: ml-live-pulse 2s infinite; }
          `}</style>
        </button>
      </div>
    </div>
  )
}
