import { useMemo, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconInbox, IconRefresh, IconTrash } from '@tabler/icons-react'
import toast from 'react-hot-toast'
import {
  DataTable,
  EmptyState,
  InfoBanner,
  JsonViewer,
  RefreshButton,
  SectionTitle,
  SelectionToolbar,
  SideSheet
} from '@/components/common'
import { Button } from '@/components/form'
import { useSelection } from '@/hooks/useSelection'
import { useTheme } from '@/theme'
import {
  UHURA,
  actionHref,
  exportFileName,
  parkedView,
  parkingCount,
  parkingCountTone,
  parkingQueue,
  parkingShown,
  toneColor
} from '../helpers'
import {
  useServicesExportUhuraParking,
  useServicesGetUhuraParking
} from '../services'
import { messageColumns } from './message-columns'

const INFO =
  'Mensagens que esgotaram as tentativas do grupo. Espiar não consome. "Reprocessar" republica na exchange do domínio com o envelope original; "Descartar" apaga de vez; "Exportar" baixa o JSON. Cada ação pede motivo na confirmação.'

interface ParkingSheetProps {
  station: string
  domain: string
  group: string
}

/** Parking de um domínio × grupo: espiar, exportar, reprocessar e descartar. */
const ParkingSheet: FC<ParkingSheetProps> = ({ station, domain, group }) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  const {
    parking,
    parkingError,
    getParking,
    loadingParking,
    refreshingParking
  } = useServicesGetUhuraParking(station, domain, group)
  const { exportParking, exportingParking } = useServicesExportUhuraParking()

  const items = useMemo(
    () => (parking?.messages ?? []).map(parkedView),
    [parking]
  )
  const ids = useMemo(
    () => items.map((item) => item.selectId).filter(Boolean),
    [items]
  )
  const { selected, count, toggle, toggleAll } = useSelection(ids)

  const columns = useMemo(
    () =>
      messageColumns(theme, {
        selectedItems: selected,
        onSelectItem: toggle,
        whenLabel: '1ª morte',
        showDomain: false
      }),
    [theme, selected, toggle]
  )

  const left = parking ? parking.total : null
  const target = { station, domain, group }

  const download = () =>
    toast.promise(
      exportParking(
        station,
        domain,
        group,
        exportFileName(domain, group, new Date())
      ),
      { loading: 'Exportando o parking...', success: 'Parking exportado' }
    )

  return (
    <SideSheet
      open
      title={`Parking · ${domain} × ${group}`}
      subtitle={parkingQueue(domain, group)}
      icon={<IconInbox size={22} />}
      size="full"
      onClose={() => navigate(UHURA)}
    >
      <div className="flex flex-col gap-3">
        <SectionTitle
          title={
            <span style={{ color: toneColor(theme, parkingCountTone(left)) }}>
              {parkingCount(left, count)}
            </span>
          }
          icon={<IconInbox size={20} />}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <RefreshButton
                onClick={() => getParking()}
                loading={loadingParking || refreshingParking}
              />
              <Button
                label="Exportar JSON"
                variant="outline"
                size="sm"
                disabled={!left || exportingParking}
                onClick={download}
              />
              <Button
                label="Descartar todas"
                variant="outline"
                size="sm"
                disabled={!left}
                onClick={() =>
                  navigate(
                    actionHref('parking-descartar', { ...target, all: true })
                  )
                }
              />
              <Button
                label="Reprocessar todas"
                size="sm"
                disabled={!left}
                onClick={() =>
                  navigate(
                    actionHref('parking-reprocessar', { ...target, all: true })
                  )
                }
              />
            </div>
          }
        />
        <InfoBanner variant="info">{INFO}</InfoBanner>

        {parkingError && (
          <InfoBanner variant="error">
            Não foi possível espiar o parking.
          </InfoBanner>
        )}

        {!!items.length && (
          <SelectionToolbar
            total={items.length}
            selectedCount={count}
            onToggleAll={toggleAll}
            actions={[
              {
                key: 'reprocessar',
                icon: <IconRefresh size={18} />,
                label: 'Reprocessar',
                color: 'primary',
                onClick: () =>
                  navigate(
                    actionHref('parking-reprocessar', {
                      ...target,
                      ids: selected
                    })
                  )
              },
              {
                key: 'descartar',
                icon: <IconTrash size={18} />,
                label: 'Descartar',
                color: 'error',
                onClick: () =>
                  navigate(
                    actionHref('parking-descartar', {
                      ...target,
                      ids: selected
                    })
                  )
              }
            ]}
          />
        )}

        {!loadingParking && !items.length ? (
          <EmptyState
            message={
              parking ? 'Nada parado aqui — vazio.' : 'Sem resposta da station.'
            }
          />
        ) : (
          <>
            <DataTable
              data={items}
              loading={loadingParking}
              paginated={false}
              minWidth={760}
              getRowKey={(item) => item.key}
              columns={columns}
              renderExpanded={(item) => (
                <JsonViewer data={item.full} highlight copyable />
              )}
            />
            {left !== null && (
              <span className="text-xs" style={{ color: theme.text.opacity }}>
                {parkingShown(items.length, left)}
              </span>
            )}
          </>
        )}
      </div>
    </SideSheet>
  )
}

export { ParkingSheet }
