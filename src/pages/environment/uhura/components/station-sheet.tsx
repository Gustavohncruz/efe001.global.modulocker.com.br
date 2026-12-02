import { useMemo, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconPlayerPause,
  IconPlayerPlay,
  IconSend,
  IconServer,
  IconTrash
} from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  IconButton,
  InfoBanner,
  JsonViewer,
  SectionTitle,
  SelectionToolbar,
  SideSheet,
  SkeletonCard,
  StatusBadge,
  Tooltip
} from '@/components/common'
import { Button } from '@/components/form'
import { useSelection } from '@/hooks/useSelection'
import type { UhuraSnapshot } from '@/pages/environment/types'
import { useTheme } from '@/theme'
import {
  UHURA,
  actionHref,
  pendingView,
  statTone,
  stationCount,
  stationCountTone,
  stationEmptyText,
  stationView,
  toneColor
} from '../helpers'
import { useServicesGetUhuraOutbox } from '../services'
import { FieldsGrid } from './fields-grid'
import { messageColumns } from './message-columns'

const INFO =
  'Pendentes do outbox: gravados no banco da station e ainda não publicados pelo relay. "Republicar" força o relay; descartar a mensagem venenosa move a linha para uhura_outbox_dead com o motivo, para ela não travar as demais.'
const INFO_OFF =
  'O overview desta station não respondeu na última leitura — sem dados de outbox.'

interface StationSheetProps {
  name: string
  snapshot?: UhuraSnapshot
  loadingSnapshot: boolean
  now: number
}

/** Station: outbox pendente e relay. Cada ação abre a confirmação. */
const StationSheet: FC<StationSheetProps> = ({
  name,
  snapshot,
  loadingSnapshot,
  now
}) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  const row = snapshot?.stations.find((station) => station.name === name)
  const reachable = row ? row.health !== 'unreachable' : false
  const station = useMemo(
    () => (row ? stationView(row, now) : null),
    [row, now]
  )

  const { outbox, outboxError, loadingOutbox } = useServicesGetUhuraOutbox(
    reachable ? name : undefined
  )
  const items = useMemo(
    () => (outbox?.items ?? []).map((item) => pendingView(item, now)),
    [outbox, now]
  )
  const ids = useMemo(() => items.map((item) => item.selectId), [items])
  const { selected, count, toggle, toggleAll } = useSelection(ids)

  const columns = useMemo(
    () =>
      messageColumns(theme, {
        selectedItems: selected,
        onSelectItem: toggle,
        whenLabel: 'Criado há',
        showDomain: true
      }),
    [theme, selected, toggle]
  )

  const pending = row?.outboxPending ?? null

  const content = () => {
    if (loadingSnapshot && !snapshot) return <SkeletonCard mode="section" />
    if (!station)
      return <EmptyState message="Station não encontrada (UHURA_STATIONS)." />

    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <SectionTitle
            title="Station"
            icon={<IconServer size={20} />}
            action={
              station.relayPaused ? (
                <Button
                  label="Retomar relay"
                  size="sm"
                  onClick={() =>
                    navigate(actionHref('relay-retomar', { station: name }))
                  }
                />
              ) : (
                <Button
                  label="Pausar relay"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate(actionHref('relay-pausar', { station: name }))
                  }
                />
              )
            }
          />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone={statTone[station.tone]} dot>
              {station.state}
            </StatusBadge>
            {station.relayPaused && (
              <StatusBadge tone="warning" icon={<IconPlayerPause size={14} />}>
                RELAY PAUSADO
              </StatusBadge>
            )}
          </div>
          <FieldsGrid fields={station.fields} />
        </div>

        <div className="flex flex-col gap-3">
          <SectionTitle
            title={
              <span
                style={{ color: toneColor(theme, stationCountTone(pending)) }}
              >
                {stationCount(pending)}
              </span>
            }
            icon={<IconSend size={20} />}
            action={
              <Button
                label="Republicar todos"
                size="sm"
                disabled={!items.length}
                onClick={() =>
                  navigate(
                    actionHref('outbox-republicar', {
                      station: name,
                      all: true
                    })
                  )
                }
              />
            }
          />
          <InfoBanner variant="info">{reachable ? INFO : INFO_OFF}</InfoBanner>

          {outboxError && (
            <InfoBanner variant="error">
              Não foi possível ler o outbox desta station.
            </InfoBanner>
          )}

          {!!items.length && (
            <SelectionToolbar
              total={items.length}
              selectedCount={count}
              onToggleAll={toggleAll}
              actions={[
                {
                  key: 'republicar',
                  icon: <IconPlayerPlay size={18} />,
                  label: 'Republicar selecionados',
                  color: 'primary',
                  onClick: () =>
                    navigate(
                      actionHref('outbox-republicar', {
                        station: name,
                        ids: selected
                      })
                    )
                }
              ]}
            />
          )}

          {!loadingOutbox && !items.length ? (
            <EmptyState message={stationEmptyText(reachable)} />
          ) : (
            <DataTable
              data={items}
              loading={loadingOutbox}
              paginated={false}
              minWidth={760}
              getRowKey={(item) => item.key}
              columns={columns}
              renderExpanded={(item) => (
                <JsonViewer data={item.full} highlight copyable />
              )}
              renderRowAction={(item) => (
                <Tooltip text="Descartar mensagem venenosa">
                  <IconButton
                    onClick={() =>
                      navigate(
                        actionHref('outbox-descartar', {
                          station: name,
                          id: Number(item.selectId)
                        })
                      )
                    }
                  >
                    <IconTrash size={18} color={theme.text.error} />
                  </IconButton>
                </Tooltip>
              )}
            />
          )}
        </div>
      </div>
    )
  }

  return (
    <SideSheet
      open
      title={`Station ${name}`}
      subtitle={row?.deployment ?? `uhura-station-${name}`}
      icon={<IconServer size={22} />}
      size="full"
      onClose={() => navigate(UHURA)}
    >
      {content()}
    </SideSheet>
  )
}

export { StationSheet }
