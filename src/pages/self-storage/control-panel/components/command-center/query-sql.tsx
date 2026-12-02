import { useState } from 'react'
import {
  FilterButton,
  InfoBanner,
  Modal,
  ResultTable,
  StatusBadge
} from '@/components/common'
import { Button, Input } from '@/components/form'
import { useSelfStorageCommandStore } from '@/store'
import { useTheme } from '@/theme'
import { useServicesQuerySql } from '../../services'

const WARNING_KEYWORDS = ['drop', 'delete']

const QuerySQL = ({ serialNumber }: { serialNumber: string }) => {
  const { theme } = useTheme()
  const [query, setQuery] = useState('')
  const [modalWarning, setModalWarning] = useState(false)

  const { sqlResult, executeSql, loadingExecuteSql } = useServicesQuerySql()
  const { sql: history, addSql } = useSelfStorageCommandStore()

  const hasResult = sqlResult?.result !== undefined
  const error = sqlResult?.errorMessage
  const success = hasResult && !error

  const hasWarning = WARNING_KEYWORDS.some((word) =>
    query.toLowerCase().includes(word)
  )

  const runQuery = () =>
    executeSql({ serialNumber, query })
      .then((response) => {
        if (response?.data?.errorMessage === '') addSql(query)
      })
      .catch(() => undefined)

  const handleExecute = () => {
    if (!query.trim()) return
    if (hasWarning) {
      setModalWarning(true)
      return
    }
    runQuery()
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <InfoBanner variant="error">{error}</InfoBanner>}

      <Input
        name="query"
        rows={3}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Digite aqui sua consulta"
      />

      {history.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {history.map((command) => (
            <FilterButton
              key={command}
              active={command === query}
              onClick={() => setQuery(command)}
            >
              {command}
            </FilterButton>
          ))}
        </div>
      )}

      <div className="flex justify-end">
        <Button
          label="Executar"
          type="button"
          onClick={handleExecute}
          disabled={!query.trim() || loadingExecuteSql}
        />
      </div>

      {hasResult && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 text-sm">
            <StatusBadge dot tone={success ? 'success' : 'error'}>
              {success ? 'Sucesso' : 'Falha'}
            </StatusBadge>
            {sqlResult?.size !== undefined && (
              <span style={{ color: theme.text.opacity }}>
                Linhas: {sqlResult.size}
              </span>
            )}
          </div>
          <ResultTable
            rows={sqlResult?.rows ?? []}
            emptyText="A consulta não retornou linhas."
          />
        </div>
      )}

      <Modal
        open={modalWarning}
        title="Comando sensível via consulta"
        text="Tem certeza que deseja executar o comando?"
        confirmText="Executar"
        onConfirm={() => {
          runQuery()
          setModalWarning(false)
        }}
        onClose={() => setModalWarning(false)}
        loading={loadingExecuteSql}
      />
    </div>
  )
}

export { QuerySQL }
