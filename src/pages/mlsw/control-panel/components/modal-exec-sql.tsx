import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { IconSql } from '@tabler/icons-react'
import { BottomSheet, ResultTable } from '@/components/common'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import type { IMlswSqlResult } from '../../types'
import { useServicesExecSql } from '../services'

const TABLE_NAMES = [
  'tbl_001_rental',
  'tbl_002_users',
  'tbl_003_events',
  'tbl_005_rental_event',
  'tbl_006_rental_event_step',
  'tbl_007_ml_settings',
  'tbl_008_ml_module',
  'tbl_009_ml_box'
]

interface ModalExecSqlProps {
  open: boolean
  serialNumber: string
  deviceLabel: string
  online: boolean
  onClose: () => void
}

const ModalExecSql: FC<ModalExecSqlProps> = ({
  open,
  serialNumber,
  deviceLabel,
  online,
  onClose
}) => {
  const { theme } = useTheme()

  const [query, setQuery] = useState('')
  const [result, setResult] = useState<IMlswSqlResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { execSql, executingSql } = useServicesExecSql(serialNumber)

  const handleExecute = async () => {
    if (!query.trim()) {
      toast.error('É necessária uma query para executar o comando.')
      return
    }

    setError(null)

    try {
      setResult(await execSql(query.trim()))
    } catch (err) {
      setResult(null)
      setError(
        err instanceof Error ? err.message : 'O equipamento recusou a consulta'
      )
    }
  }

  return (
    <BottomSheet
      open={open}
      size="full"
      title="SQL no banco"
      subtitle={deviceLabel}
      icon={<IconSql size={20} />}
      onClose={onClose}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {TABLE_NAMES.map((table) => (
            <div
              key={table}
              onClick={() =>
                setQuery((current) => (current ? `${current} ${table}` : table))
              }
              className="cursor-pointer select-none rounded-lg border px-2 py-0.5 font-mono text-[11px] transition-opacity hover:opacity-75"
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
          rows={3}
          value={query}
          disabled={!online}
          placeholder="select * from tbl_001_rental limit 20"
          onChange={(event) => setQuery(event.target.value)}
        />

        <div className="flex">
          <Button
            label={executingSql ? 'Executando...' : 'Executar'}
            variant="primary"
            disabled={!online || executingSql}
            onClick={handleExecute}
          />
        </div>

        {!!result && (
          <span className="text-sm" style={{ color: theme.text.secondary }}>
            {result.count} registro(s) retornado(s).
          </span>
        )}

        {!!result?.rows && <ResultTable rows={result.rows} />}

        {!!error && (
          <span
            className="text-base font-semibold"
            style={{ color: theme.text.error }}
          >
            Error: {error}
          </span>
        )}
      </div>
    </BottomSheet>
  )
}

export { ModalExecSql }
