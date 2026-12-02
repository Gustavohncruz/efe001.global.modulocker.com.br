import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { IconDeviceDesktopAnalytics } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { DataTable, EmptyState, RefreshButton } from '@/components/common'
import { InputSearch } from '@/components/form'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ParkEvoFilter } from '@/pages/dashboard/types'
import { deviceColumns } from '../components'
import { useServicesGetParkEvoDevices } from '../services'
import { PARK_EVO_FILTERS, filterDevices, isParkEvoFilter } from '../helpers'

const ParkEvoDeviceList = () => {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const { tipo } = useParams()

  const [busca, setBusca] = useState('')

  const filtro: ParkEvoFilter | undefined = isParkEvoFilter(tipo)
    ? tipo
    : undefined

  const { devicesData, loadingDevices, refreshingDevices, refreshDevices } =
    useServicesGetParkEvoDevices()
  const fetchingDevices = loadingDevices || refreshingDevices

  const recorte = useMemo(
    () => (filtro ? filterDevices(devicesData, filtro) : devicesData),
    [devicesData, filtro]
  )

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    if (!termo) return recorte

    return recorte.filter(
      (device) =>
        device.serialNumber.toLowerCase().includes(termo) ||
        (device.description ?? '').toLowerCase().includes(termo)
    )
  }, [recorte, busca])

  const columns = useMemo(() => deviceColumns(theme), [theme])

  const definicao = filtro ? PARK_EVO_FILTERS[filtro] : undefined

  const header = childHeader(commonHeaders.dashboard.parkEvo, {
    title: definicao?.titulo ?? 'Dispositivos do parque',
    goBack: '/dashboards/park-evo',
    extraCrumbs: [definicao?.titulo ?? 'Dispositivos']
  })

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-row flex-wrap items-center justify-between gap-3">
              <span className="text-sm" style={{ color: theme.text.opacity }}>
                {definicao?.descricao ?? 'Todos os dispositivos do parque'} ·{' '}
                {visiveis.length.toLocaleString('pt-BR')} de{' '}
                {devicesData.length.toLocaleString('pt-BR')}
              </span>
              <RefreshButton
                onClick={() => refreshDevices()}
                loading={fetchingDevices}
              />
            </div>

            <InputSearch
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              placeholder="Buscar por serial ou descrição"
            />

            {!loadingDevices && !visiveis.length ? (
              <EmptyState
                message="Nenhum dispositivo neste recorte"
                icon={<IconDeviceDesktopAnalytics size={32} />}
              />
            ) : (
              <DataTable
                data={visiveis}
                loading={fetchingDevices}
                minWidth={1280}
                getRowKey={(device) => device.serialNumber}
                columns={columns}
                onRowClick={(device) =>
                  navigate(
                    `/dashboards/park-evo/dispositivos/${device.serialNumber}`
                  )
                }
              />
            )}
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default ParkEvoDeviceList
