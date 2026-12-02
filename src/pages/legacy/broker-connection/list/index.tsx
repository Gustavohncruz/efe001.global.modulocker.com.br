/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  CustomTable,
  InfoBanner,
  type MultiSelectOption
} from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import type { ContentHeader, PaginationInfo } from '@/types/common'
import type {
  BrokerExportType,
  IConnectionLogResponse,
  ILegacyModulockerResponse
} from '../../types'
import {
  useServicesExportBrokerConnectionLog,
  useServicesGetBrokerConnectionLog,
  useServicesGetModulockerList
} from '../services'
import {
  BrokerConnectionToolbar,
  BrokerTimelineCard,
  customColumns,
  splitCsv,
  SERIAL_KEY,
  TYPE_KEY
} from '../components'
import { commonHeaders } from '@/helpers/headers'

const brokerConnectionHeader = {
  ...commonHeaders.legacy.brokerConnection,
  goBack: '/legacy/modulocker'
} as ContentHeader

// Janela do gráfico: mais eventos que a página da tabela, para a timeline ter
// contexto suficiente sem depender da paginação.
const CHART_LIMIT = 500

const omit = (obj: Record<string, any>, keys: string[]) => {
  const result = { ...obj }
  for (const key of keys) delete result[key]
  return result
}

const BrokerConnectionList = () => {
  const { activeFilters } = useListingFilters()

  const selectedSerials = useMemo(
    () => splitCsv(activeFilters[SERIAL_KEY]),
    [activeFilters]
  )
  const hasSelection = selectedSerials.length > 0
  const singleSelection = selectedSerials.length === 1

  const { modulockerList, loadingModulockerList } =
    useServicesGetModulockerList()

  const {
    connectionLog,
    connectionLogInfo,
    getConnectionLog,
    loadingConnectionLog,
    refreshingConnectionLog
  } = useServicesGetBrokerConnectionLog(activeFilters, {
    enabled: hasSelection
  })

  // O gráfico ignora paginação e o filtro de tipo: sem os dois estados não há
  // segmentos para desenhar.
  const { connectionLog: chartLog, loadingConnectionLog: loadingChart } =
    useServicesGetBrokerConnectionLog(
      {
        ...omit(activeFilters, ['limit', 'offset', TYPE_KEY]),
        limit: CHART_LIMIT,
        offset: 0
      },
      { enabled: singleSelection }
    )

  const { exportConnectionLog, loadingExport } =
    useServicesExportBrokerConnectionLog()

  const modulockerOptions = useMemo<MultiSelectOption[]>(
    () =>
      ((modulockerList ?? []) as ILegacyModulockerResponse[]).map(
        ({ mlId, serialNumber, description }) => ({
          value: serialNumber,
          label: `${(description || serialNumber).toUpperCase()} · ${mlId} · ${serialNumber}`
        })
      ),
    [modulockerList]
  )

  // Descrição/mlId por serial — usado no título da timeline.
  const serialInfo = useMemo(() => {
    const map = new Map<string, { description: string; mlId: string }>()
    ;((modulockerList ?? []) as ILegacyModulockerResponse[]).forEach(
      ({ serialNumber, description, mlId }) =>
        map.set(serialNumber, { description, mlId })
    )
    return map
  }, [modulockerList])

  // Sem modulocker selecionado a listagem não se aplica: mesmo que a resposta
  // anterior siga em cache, zera a lista e os contadores da paginação.
  const data = useMemo(() => {
    if (!hasSelection) {
      return {
        list: [] as IConnectionLogResponse[],
        info: { ...connectionLogInfo, size: 0, total: 0 } as PaginationInfo
      }
    }

    return {
      list: (connectionLog ?? []) as IConnectionLogResponse[],
      info: connectionLogInfo
    }
  }, [hasSelection, connectionLog, connectionLogInfo])

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data.list.length ? customColumns(selectedSerials.length > 1) : []),
    [data, selectedSerials]
  )

  const timelineData = useMemo(
    () =>
      ((chartLog ?? []) as IConnectionLogResponse[])
        .map(({ createdAt, isConnected }) => ({
          date: createdAt,
          isConnected
        }))
        .sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        ),
    [chartLog]
  )

  const selectedLabel = useMemo(() => {
    if (!singleSelection) return ''
    const device = serialInfo.get(selectedSerials[0])
    return device
      ? `${device.description} (${device.mlId})`
      : selectedSerials[0]
  }, [singleSelection, selectedSerials, serialInfo])

  const handleExport = (type: BrokerExportType) => {
    const suffix = singleSelection
      ? selectedSerials[0]
      : selectedSerials.length
        ? `${selectedSerials.length}_MODULOCKERS`
        : 'TODOS'
    exportConnectionLog(type, activeFilters, suffix)
  }

  const loading = useMemo(
    () =>
      loadingConnectionLog ||
      refreshingConnectionLog ||
      loadingModulockerList ||
      loadingExport,
    [
      loadingConnectionLog,
      refreshingConnectionLog,
      loadingModulockerList,
      loadingExport
    ]
  )

  return (
    <ContentWrapper contentHeader={brokerConnectionHeader}>
      <PageContent>
        <BrokerConnectionToolbar
          modulockerOptions={modulockerOptions}
          onRefresh={() => getConnectionLog()}
          onExport={handleExport}
          loading={loading}
        />

        {singleSelection ? (
          <BrokerTimelineCard
            title={selectedLabel}
            list={timelineData}
            loading={loadingChart}
          />
        ) : (
          <InfoBanner>
            {selectedSerials.length > 1
              ? 'Gráfico desabilitado na seleção de múltiplos modulockers — os dados seguem tabulados abaixo.'
              : 'Selecione um modulocker para visualizar o gráfico de conexão.'}
          </InfoBanner>
        )}

        <CustomTable
          columns={columns}
          data={data.list}
          loading={loadingConnectionLog || refreshingConnectionLog}
          paginated={true}
          paginationInfo={data.info}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { BrokerConnectionList }
