import type { FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconMailbox } from '@tabler/icons-react'
import { Button } from '@/components/form'
import { useTheme, withAlpha } from '@/theme'

interface TransactionsListingCtaProps {
  path?: string
  from?: string
}

/**
 * @param path listagem de destino; sem ela, a listagem geral do legado
 * @param from origem enviada no `state`, para o voltar da listagem
 */
const LegacyTransactionsListingCta: FC<TransactionsListingCtaProps> = ({
  path = '/legacy/transactions',
  from
}) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex items-center gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
          style={{
            backgroundColor: withAlpha(theme.text.warning, 0.125),
            color: theme.text.warning
          }}
        >
          <IconMailbox size={22} />
        </span>
        <div className="flex flex-col">
          <span
            className="text-sm font-semibold"
            style={{ color: theme.text.primary }}
          >
            Ver listagem detalhada de transações
          </span>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Filtros, busca e ações por transação
          </span>
        </div>
      </div>

      <Button
        label="Abrir listagem"
        onClick={() => navigate(path, from ? { state: { from } } : undefined)}
      />
    </div>
  )
}

export { LegacyTransactionsListingCta }
