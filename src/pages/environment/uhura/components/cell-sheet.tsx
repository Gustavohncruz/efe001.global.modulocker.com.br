import type { FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconStack2 } from '@tabler/icons-react'
import {
  EmptyState,
  InfoBanner,
  SectionTitle,
  SideSheet,
  SkeletonCard,
  StatusBadge
} from '@/components/common'
import { Button } from '@/components/form'
import type { UhuraSnapshot } from '@/pages/environment/types'
import {
  UHURA,
  actionHref,
  count,
  parkingHref,
  plural,
  queueName,
  type Field
} from '../helpers'
import { FieldsGrid } from './fields-grid'

const INFO_RUN =
  'Pausar faz cada réplica do grupo parar de consumir este domínio (comando em uhura.control; o estado fica em uhura_control e vale também para quem subir depois). Esvaziar apaga as mensagens prontas desta fila.'
const INFO_PAUSED =
  'Consumo pausado: as réplicas do grupo fizeram basic.cancel via uhura.control e a fila está acumulando. Retome quando o consumidor estiver pronto.'

interface CellSheetProps {
  domain: string
  group: string
  snapshot?: UhuraSnapshot
  loadingSnapshot: boolean
}

/** Uma célula domínio × grupo: pausar ou retomar o consumo, esvaziar a fila. */
const CellSheet: FC<CellSheetProps> = ({
  domain,
  group,
  snapshot,
  loadingSnapshot
}) => {
  const navigate = useNavigate()

  const row =
    snapshot?.matrix.find(
      (item) => item.domain === domain && item.group === group
    ) ?? null
  const station = row?.stations[0] ?? snapshot?.stations[0]?.name ?? ''
  const target = { station, domain, group }
  const orphan =
    !!row && (row.ready ?? 0) > 0 && row.consumers === 0 && !row.paused

  const content = () => {
    if (loadingSnapshot && !snapshot) return <SkeletonCard mode="section" />
    if (!row) return <EmptyState message="Esta fila não existe no broker." />

    const fields: Field[] = [
      {
        label: 'Prontas',
        value: count(row.ready),
        tone: row.paused || orphan ? 'danger' : undefined
      },
      { label: 'Sem ack', value: count(row.unacked) },
      {
        label: 'Consumidores',
        value: count(row.consumers),
        tone: row.consumers === 0 ? 'danger' : undefined
      },
      {
        label: 'Parking',
        value: count(row.parking),
        tone: row.parking ? 'danger' : undefined
      },
      {
        label: 'Ligação',
        value:
          row.bound === false
            ? 'sem ligação à exchange'
            : `uhura.${row.domain} → ${row.group}`,
        tone: row.bound === false ? 'danger' : undefined
      }
    ]

    return (
      <div className="flex flex-col gap-3">
        <SectionTitle
          title={
            row.ready === null
              ? 'prontas: sem métrica'
              : plural(row.ready, 'pronta', 'prontas')
          }
          icon={<IconStack2 size={20} />}
          action={
            <div className="flex flex-wrap items-center gap-2">
              {row.parking > 0 && (
                <Button
                  label="Ver parking"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate(parkingHref(station, row.domain, row.group))
                  }
                />
              )}
              <Button
                label="Esvaziar fila"
                variant="outline"
                size="sm"
                disabled={!row.ready}
                onClick={() => navigate(actionHref('fila-esvaziar', target))}
              />
              {row.paused ? (
                <Button
                  label="Retomar consumo"
                  size="sm"
                  onClick={() => navigate(actionHref('fila-retomar', target))}
                />
              ) : (
                <Button
                  label="Pausar consumo"
                  size="sm"
                  onClick={() => navigate(actionHref('fila-pausar', target))}
                />
              )}
            </div>
          }
        />
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            tone={row.paused ? 'warning' : orphan ? 'error' : 'success'}
            dot
          >
            {row.paused
              ? 'Consumo pausado'
              : orphan
                ? 'Sem consumidor'
                : 'Consumindo'}
          </StatusBadge>
        </div>
        <FieldsGrid fields={fields} />
        <InfoBanner variant="info">
          {row.paused ? INFO_PAUSED : INFO_RUN}
        </InfoBanner>
      </div>
    )
  }

  return (
    <SideSheet
      open
      title={`${domain} × ${group}`}
      subtitle={row?.queue ?? queueName(domain, group)}
      icon={<IconStack2 size={22} />}
      size="lg"
      onClose={() => navigate(UHURA)}
    >
      {content()}
    </SideSheet>
  )
}

export { CellSheet }
