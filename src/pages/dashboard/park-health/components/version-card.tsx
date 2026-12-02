import {
  type CSSProperties,
  type FC,
  type ReactNode,
  useMemo,
  useState
} from 'react'
import {
  IconAlertTriangle,
  IconChevronRight,
  IconHelpCircle
} from '@tabler/icons-react'
import { ProgressBar, Tooltip } from '@/components/common'
import { useTheme, withAlpha } from '@/theme'
import { SectionCard } from '@/pages/dashboard/components'
import { PARK_VERSION_NONE, type ParkHealthSummary } from '../types'
import { versaoAtrasada } from '../helpers'

const VISIVEIS = 6

interface VersionCardProps {
  summary?: ParkHealthSummary
  loading?: boolean
  /** Abre a lista de modulockers da versão. Recebe `sem-versao` na linha final. */
  onSelect?: (versao: string) => void
}

interface LinhaProps {
  rotulo: ReactNode
  total: number
  /** Fração da barra, já normalizada pela maior contagem do card. */
  proporcao: number
  cor?: string
  aviso?: ReactNode
  onClick?: () => void
  ariaLabel: string
}

/**
 * Linha de uma versão.
 *
 * `button` e não `div onClick`: o alvo inteiro passa a ser focável por teclado
 * e responde a Enter/Espaço sem que seja preciso reimplementar nada.
 */
const Linha: FC<LinhaProps> = ({
  rotulo,
  total,
  proporcao,
  cor,
  aviso,
  onClick,
  ariaLabel
}) => {
  const { theme } = useTheme()

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-label={ariaLabel}
      // O chevron só se anuncia no hover/foco: em repouso a leitura da seção é
      // a distribuição, não a navegação.
      className="group flex w-full flex-row items-center gap-3 -mx-1 px-1 py-1.5 rounded-lg border-0 bg-transparent text-left outline-none transition-colors enabled:cursor-pointer enabled:hover:bg-(--park-row-hover) enabled:focus-visible:bg-(--park-row-hover)"
      style={
        {
          '--park-row-hover': withAlpha(theme.decoration.main, 0.06)
        } as CSSProperties
      }
    >
      <span className="shrink-0" style={{ width: 92 }}>
        {rotulo}
      </span>

      <ProgressBar
        value={proporcao * 100}
        color={cor}
        height={8}
        className="flex-1"
      />

      <span
        className="shrink-0 text-right text-xs font-semibold"
        style={{ width: 48, color: theme.text.primary }}
      >
        {total.toLocaleString('pt-BR')}
      </span>

      <span className="shrink-0" style={{ width: 20 }}>
        {aviso}
      </span>

      {onClick && (
        <IconChevronRight
          size={16}
          className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          style={{ color: theme.text.opacity }}
        />
      )}
    </button>
  )
}

/** Seção "Versões": distribuição de firmware no parque. */
const VersionCard: FC<VersionCardProps> = ({ summary, loading, onSelect }) => {
  const { theme } = useTheme()
  const [expandido, setExpandido] = useState(false)

  const versoes = useMemo(() => summary?.versoes ?? [], [summary])
  const semVersao = summary?.semVersao ?? 0

  // A escala inclui `semVersao`: ele pode ser maior que a versão mais comum, e
  // aí a barra estouraria os 100%.
  const maior = Math.max(versoes[0]?.total ?? 0, semVersao, 1)

  const visiveis = useMemo(
    () => (expandido ? versoes : versoes.slice(0, VISIVEIS)),
    [versoes, expandido]
  )

  const atrasados = useMemo(
    () =>
      versoes
        .filter(({ versao }) => versaoAtrasada(versao, versoes))
        .reduce((acc, { total }) => acc + total, 0),
    [versoes]
  )

  return (
    <SectionCard
      title="Versões"
      badge={
        versoes.length
          ? `${versoes.length} versões · ${atrasados} atrás da linha atual`
          : undefined
      }
    >
      <div className="col-span-full text-left">
        <div className="flex flex-col gap-1">
          {visiveis.map(({ versao, total }) => {
            const atrasada = versaoAtrasada(versao, versoes)

            return (
              <Linha
                key={versao}
                rotulo={
                  <span
                    className="text-xs font-medium font-mono"
                    style={{ color: theme.text.primary }}
                  >
                    {versao}
                  </span>
                }
                total={total}
                proporcao={total / maior}
                cor={atrasada ? theme.text.warning : theme.decoration.main}
                aviso={
                  atrasada && (
                    <Tooltip text="Atrás da linha de versão mais recente do parque">
                      <IconAlertTriangle
                        size={16}
                        style={{ color: theme.text.warning }}
                      />
                    </Tooltip>
                  )
                }
                onClick={onSelect ? () => onSelect(versao) : undefined}
                ariaLabel={`Ver os ${total} modulockers na versão ${versao}`}
              />
            )
          })}

          {/*
            Quem não reporta versão não entra em `versoes` (o ews005 conta à
            parte, em `semVersao`). Fica separado por divisor e fora da conta de
            "atrás da linha atual": não estar versionado não é estar desatualizado.
          */}
          {semVersao > 0 && (
            <>
              <hr
                className="my-1 border-0 border-t"
                style={{ borderColor: theme.border.secondary }}
              />

              <Linha
                rotulo={
                  <span className="flex flex-row items-center gap-1">
                    <span
                      className="text-xs font-medium"
                      style={{ color: theme.text.opacity }}
                    >
                      sem versão
                    </span>
                    <Tooltip text="Não reportaram versão no último status — normalmente devices sem resposta da controladora">
                      <IconHelpCircle
                        size={13}
                        style={{ color: theme.text.opacity }}
                      />
                    </Tooltip>
                  </span>
                }
                total={semVersao}
                proporcao={semVersao / maior}
                cor={withAlpha(theme.text.primary, 0.35)}
                onClick={onSelect ? () => onSelect(PARK_VERSION_NONE) : undefined}
                ariaLabel={`Ver os ${semVersao} modulockers sem versão reportada`}
              />
            </>
          )}

          {versoes.length > VISIVEIS && (
            <button
              onClick={() => setExpandido((atual) => !atual)}
              className="self-start border-0 bg-transparent cursor-pointer p-0 mt-1 text-xs font-medium"
              style={{ color: theme.text.secondary }}
            >
              {expandido
                ? 'mostrar menos'
                : `mostrar as outras ${versoes.length - VISIVEIS}`}
            </button>
          )}

          {!versoes.length && !loading && (
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              Sem informação de versão.
            </span>
          )}
        </div>
      </div>
    </SectionCard>
  )
}

export { VersionCard }
