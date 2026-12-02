import { useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import { ResultTable } from '@/components/common'
import { useCondominiumsCommandStore } from '@/store'
import { useServicesCommands } from '../../services'
import { QueryHistory } from './query-history'

const TABLE_NAMES = [
  'tbl_001_delivery',
  'tbl_002_delivery_step',
  'tbl_003_delivery_box_operation',
  'tbl_004_delivery_password',
  'tbl_007_ml_settings',
  'tbl_008_ml_module',
  'tbl_009_ml_box',
  'tbl_010_log_tag_config',
  'tbl_011_network_snapshot',
  'tbl_012_events',
  'tbl_013_ezvault_ticket',
  'tbl_014_unit_kind',
  'tbl_015_unit_kind_value',
  'tbl_016_unit',
  'tbl_017_resident',
  'tbl_018_resident_alias',
  'tbl_019_resident_unit',
  'tbl_020_face_user',
  'tbl_021_face_embedding'
]

const ExecSQL: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const [query, setQuery] = useState('')
  const { theme } = useTheme()

  const { execSqlData, postExecSql, commandsLoading } = useServicesCommands()
  const { addSql } = useCondominiumsCommandStore()

  const response = useMemo(
    () =>
      execSqlData?.response
        ? {
            count: execSqlData.response.count,
            rows: execSqlData.response.rows ?? []
          }
        : { error: execSqlData?.message ?? undefined },
    [execSqlData]
  )

  const handleExecute = () => {
    if (serialNumber && query) {
      addSql(query)
      postExecSql({ serialNumber, query })
      return
    }
    toast.error('É necessária uma query para executar o comando.')
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-3">
      <div className="flex justify-end">
        <QueryHistory onSelect={setQuery} />
      </div>

      <div className="flex flex-wrap gap-2">
        {TABLE_NAMES.map((table) => (
          <div
            key={table}
            onClick={() => setQuery((q) => (q ? `${q} ${table}` : table))}
            className="cursor-pointer rounded-lg border px-2 py-0.5 font-mono text-[11px] transition-opacity select-none hover:opacity-75"
            style={{
              borderColor: theme.decoration.main,
              backgroundColor: theme.decoration.opacity,
              color: theme.decoration.main
            }}
          >
            {table}
          </div>
        ))}
      </div>

      <Input
        name="query"
        rows={4}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Digite aqui sua query"
      />

      <Button
        label={commandsLoading ? 'Executando...' : 'Execute'}
        variant="primary"
        onClick={handleExecute}
        disabled={!query || commandsLoading}
      />

      {'count' in response && (response.count ?? 0) > 0 && (
        <div className="text-sm" style={{ color: theme.text.secondary }}>
          {response.count} registro(s) retornado(s).
        </div>
      )}
      {'rows' in response && (
        <div className="min-h-0 flex-1 overflow-auto">
          <ResultTable rows={response.rows ?? []} />
        </div>
      )}
      {'error' in response && response.error && (
        <div
          className="my-4 text-base font-semibold"
          style={{ color: theme.text.error }}
        >
          Error:{' '}
          {Array.isArray(response.error)
            ? response.error.join(', ')
            : String(response.error)}
        </div>
      )}
    </div>
  )
}

export { ExecSQL }
