import { type FC, useMemo, useState } from 'react'
import { IconAlertTriangle } from '@tabler/icons-react'
import { DataTable, Tooltip, type DataTableColumn } from '@/components/common'
import { InputSearch } from '@/components/form'
import { useTheme, type Theme } from '@/theme'
import { useGetParkHealth, useGetParkInventory } from '../services'
import {
  compararVersoes,
  dataHora,
  inventarioContem,
  normalizarBusca,
  rotuloDaConexao,
  versaoAtrasada
} from '../helpers'
import type { ParkInventoryItem } from '../types'

interface InventoryTableProps {
  ativo: boolean
}

const columns = (
  theme: Theme,
  versoes: Array<{ versao: string; total: number }>
): DataTableColumn<ParkInventoryItem>[] => [
  {
    id: 'modulocker',
    header: 'Modulocker',
    width: 320,
    cell: (item) => (
      <div className="flex flex-col gap-0.5">
        <span
          className="text-[13px] font-medium whitespace-nowrap"
          style={{ color: theme.text.primary }}
        >
          {item.description || item.serialNumber}
        </span>
        <span
          className="font-mono text-[11px]"
          style={{ color: theme.text.opacity }}
        >
          {item.serialNumber}
        </span>
      </div>
    )
  },
  {
    id: 'versao',
    header: 'Versão',
    cell: (item) => {
      const atrasada = !!item.versao && versaoAtrasada(item.versao, versoes)
      return (
        <div className="flex flex-row items-center gap-1.5">
          <span
            className="font-mono text-xs font-medium"
            style={{ color: theme.text.primary }}
          >
            {item.versao ?? '—'}
          </span>
          {atrasada && (
            <Tooltip text="Atrás da linha de versão mais recente do parque">
              <IconAlertTriangle
                size={14}
                style={{ color: theme.text.warning }}
              />
            </Tooltip>
          )}
        </div>
      )
    }
  },
  {
    id: 'conexao',
    header: 'Conexão',
    cell: (item) => (
      <span className="text-xs" style={{ color: theme.text.primary }}>
        {rotuloDaConexao(item.conexao)}
      </span>
    )
  },
  {
    id: 'operadora',
    header: 'Operadora',
    cell: (item) => (
      <span className="text-xs" style={{ color: theme.text.opacity }}>
        {item.operadora || '—'}
      </span>
    )
  },
  {
    id: 'sinal',
    header: 'Sinal',
    align: 'right',
    cell: (item) => (
      <span
        className="text-xs whitespace-nowrap"
        style={{ color: theme.text.opacity }}
      >
        {item.sinalDbm != null ? `${item.sinalDbm} dBm` : '—'}
      </span>
    )
  },
  {
    id: 'status',
    header: 'Último status',
    cell: (item) => (
      <span className="text-xs" style={{ color: theme.text.opacity }}>
        {dataHora(item.statusAt)}
      </span>
    )
  }
]

const InventoryTable: FC<InventoryTableProps> = ({ ativo }) => {
  const { theme } = useTheme()
  const [busca, setBusca] = useState('')

  const { data, isLoading, isValidating } = useGetParkInventory(ativo)
  const { data: summary } = useGetParkHealth()

  const versoes = useMemo(() => summary?.versoes ?? [], [summary])

  const colunas = useMemo(() => columns(theme, versoes), [theme, versoes])

  const ordenados = useMemo(
    () =>
      [...data].sort((a, b) => {
        if (a.versao && b.versao) {
          const porVersao = compararVersoes(b.versao, a.versao)
          if (porVersao !== 0) return porVersao
        } else if (a.versao || b.versao) {
          return a.versao ? -1 : 1
        }

        return (a.description ?? '').localeCompare(b.description ?? '', 'pt-BR')
      }),
    [data]
  )

  const itens = useMemo(() => {
    const termo = normalizarBusca(busca)

    return termo
      ? ordenados.filter((item) => inventarioContem(item, termo))
      : ordenados
  }, [ordenados, busca])

  return (
    <div className="flex min-h-0 flex-col gap-2">
      <div className="flex flex-col justify-between gap-3 px-1 sm:flex-row sm:items-end">
        <span
          className="text-xs font-semibold tracking-wide uppercase"
          style={{ color: theme.text.opacity }}
        >
          Inventário
        </span>
        <InputSearch
          placeholder="Buscar…"
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          className="sm:w-64"
        />
      </div>

      <div className="min-h-0 flex-1">
        <DataTable<ParkInventoryItem>
          columns={colunas}
          data={itens}
          getRowKey={(item) => item.serialNumber}
          loading={isLoading || isValidating}
          paginated={true}
        />
      </div>
    </div>
  )
}

export { InventoryTable }
