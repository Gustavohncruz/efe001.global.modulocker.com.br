import { StatusBadge, type DataTableColumn } from '@/components/common'
import { Checkbox } from '@/components/form'
import type { Theme } from '@/theme'
import type { MessageView } from '../helpers'

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

interface MessageColumnsOptions {
  selectedItems: string[]
  onSelectItem: (id: string) => void
  /** Rótulo da coluna de tempo: "1ª morte" no parking, "Criado há" no outbox. */
  whenLabel: string
  /** O outbox agrupa por domínio; no parking a fila já é de um domínio só. */
  showDomain: boolean
}

export const messageColumns = (
  theme: Theme,
  options: MessageColumnsOptions
): DataTableColumn<MessageView>[] => [
  {
    id: 'selecao',
    header: '',
    width: 48,
    cell: (message) =>
      message.selectId ? (
        <div onClick={(event) => event.stopPropagation()}>
          <Checkbox
            checked={options.selectedItems.includes(message.selectId)}
            onCheck={() => options.onSelectItem(message.selectId)}
          />
        </div>
      ) : null
  },
  {
    id: 'mensagem',
    header: 'Mensagem',
    cell: (message) => (
      <div className="flex min-w-0 flex-col items-start gap-1 text-left">
        <span className="truncate text-sm font-semibold" style={MONO}>
          {message.title}
        </span>
        <StatusBadge tone="error">{message.badge}</StatusBadge>
        {message.reason && (
          <span
            className="text-xs break-words"
            style={{ ...MONO, color: theme.text.error }}
          >
            {message.reason}
          </span>
        )}
      </div>
    )
  },
  ...(options.showDomain
    ? [
        {
          id: 'dominio',
          header: 'Domínio',
          width: 170,
          cell: (message: MessageView) => (
            <span className="text-xs" style={MONO}>
              {message.domain}
            </span>
          )
        }
      ]
    : []),
  {
    id: 'evento',
    header: 'Evento',
    width: 170,
    cell: (message) => (
      <span className="text-xs break-all" style={MONO}>
        {message.event}
      </span>
    )
  },
  {
    id: 'partition',
    header: 'Partition key',
    width: 150,
    cell: (message) => (
      <span className="text-xs break-all" style={MONO}>
        {message.partitionKey}
      </span>
    )
  },
  {
    id: 'quando',
    header: options.whenLabel,
    width: 130,
    cell: (message) => (
      <span
        className="text-xs whitespace-nowrap"
        style={{ color: theme.text.opacity }}
      >
        {message.when}
      </span>
    )
  }
]
