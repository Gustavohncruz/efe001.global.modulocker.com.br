import { useEffect, useMemo, useState } from 'react'
import {
  IconArrowsMove,
  IconCheck,
  IconDeviceFloppy,
  IconPlus,
  IconX
} from '@tabler/icons-react'
import classNames from 'classnames'
import {
  Chip,
  IconButton,
  SelectSheet,
  StatusBadge,
  Tooltip,
  type SelectSheetOption
} from '@/components/common'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import type { IPlanBucket, IPlanKindConformance } from '../../types'

type DropTarget = number | 'loose' | 'new'

interface DraggedValue {
  value: string
  from: DropTarget
}

interface ConformanceCanvasProps {
  kind: IPlanKindConformance
  saving: boolean
  onSave: (buckets: IPlanBucket[], loose: string[]) => Promise<void>
  onDirtyChange: (kindId: string, dirty: boolean) => void
}

const targetKey = (target: DropTarget) =>
  typeof target === 'number' ? `bucket:${target}` : target

const targetOf = (key: string): DropTarget =>
  key.startsWith('bucket:') ? Number(key.slice('bucket:'.length)) : (key as DropTarget)

const ConformanceCanvas = ({
  kind,
  saving,
  onSave,
  onDirtyChange
}: ConformanceCanvasProps) => {
  const { theme } = useTheme()

  const [server, setServer] = useState<IPlanKindConformance>(kind)
  const [buckets, setBuckets] = useState<IPlanBucket[]>(kind.buckets)
  const [loose, setLoose] = useState<string[]>(kind.loose ?? [])
  const [dragged, setDragged] = useState<DraggedValue | null>(null)
  const [over, setOver] = useState<DropTarget | null>(null)
  const [renaming, setRenaming] = useState<number | null>(null)

  if (server !== kind) {
    setServer(kind)
    setBuckets(kind.buckets)
    setLoose(kind.loose ?? [])
  }

  const dirty = useMemo(
    () =>
      JSON.stringify({ buckets, loose }) !==
      JSON.stringify({ buckets: kind.buckets, loose: kind.loose ?? [] }),
    [buckets, loose, kind]
  )

  useEffect(() => {
    onDirtyChange(kind.kindId, dirty)
  }, [dirty, kind.kindId, onDirtyChange])

  const move = (value: string, from: DropTarget, to: DropTarget) => {
    if (from === to) return

    const nextBuckets = buckets.map((bucket) => ({
      ...bucket,
      members: bucket.members.filter((member) => member !== value)
    }))

    let nextLoose = loose.filter((member) => member !== value)

    if (to === 'loose') {
      nextLoose = [...nextLoose, value].sort((a, b) => a.localeCompare(b))
    } else if (to === 'new') {
      nextBuckets.push({ value, members: [value] })
    } else {
      nextBuckets[to] = {
        ...nextBuckets[to],
        members: [...nextBuckets[to].members, value]
      }
    }

    setBuckets(nextBuckets.filter((bucket) => bucket.members.length))
    setLoose(nextLoose)
  }

  const handleDrop = (target: DropTarget) => (event: React.DragEvent) => {
    event.preventDefault()
    setOver(null)

    if (dragged) move(dragged.value, dragged.from, target)
    setDragged(null)
  }

  const handleDragOver = (target: DropTarget) => (event: React.DragEvent) => {
    event.preventDefault()
    setOver(target)
  }

  const rename = (index: number, value: string) =>
    setBuckets((current) =>
      current.map((bucket, position) =>
        position === index ? { ...bucket, value } : bucket
      )
    )

  const destinations = (from: DropTarget): SelectSheetOption[] => [
    ...buckets.map((bucket, index) => ({
      value: targetKey(index),
      title: bucket.value,
      subtitle: `${bucket.members.length} grafia(s)`
    })),
    { value: 'new', title: 'Novo grupo', subtitle: 'O valor vira um grupo próprio' },
    { value: 'loose', title: 'Sem grupo', subtitle: 'Tira o valor do grupo atual' }
  ].filter((option) => option.value !== targetKey(from))

  const chip = (value: string, from: DropTarget) => (
    <span
      key={`${String(from)}-${value}`}
      draggable
      onDragStart={() => setDragged({ value, from })}
      onDragEnd={() => setDragged(null)}
      className={classNames(
        'cursor-grab select-none active:cursor-grabbing',
        dragged?.value === value && 'opacity-40'
      )}
    >
      <SelectSheet
        value={targetKey(from)}
        options={destinations(from)}
        onChange={(key) => move(value, from, targetOf(key))}
        sheetTitle={`Mover ${value} para…`}
        searchPlaceholder="Buscar grupo..."
        emptyText="Nenhum grupo encontrado"
        trigger={
          <span
            aria-label={`Mover ${value} para outro grupo`}
            className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium"
            style={{
              backgroundColor: theme.background.secondary,
              color: theme.text.primary,
              border: `1px solid ${theme.border.secondary}`
            }}
          >
            {value}
            <IconArrowsMove size={12} style={{ color: theme.text.opacity }} />
          </span>
        }
      />
    </span>
  )

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto">
          <span
            className="text-sm font-semibold whitespace-nowrap"
            style={{ color: theme.text.primary }}
          >
            {kind.kindName}
          </span>
          <Chip>{`${buckets.length} grupo(s)`}</Chip>
          {!!loose.length && <Chip>{`${loose.length} sem grupo`}</Chip>}
          {dirty && <StatusBadge tone="warning">não salvo</StatusBadge>}
        </div>

        <Button
          size="sm"
          variant="outline"
          label={`Salvar ${kind.kindName.toLowerCase()}`}
          disabled={!dirty || saving}
          icon={<IconDeviceFloppy size={16} />}
          onClick={() => void onSave(buckets, loose).catch(() => undefined)}
        />
      </div>

      {!!loose.length && (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          Arraste cada valor sem grupo para o grupo certo, ou toque nele e
          escolha para onde mover.
        </span>
      )}

      <div
        className="flex flex-wrap gap-3 rounded-lg p-3"
        style={{ backgroundColor: theme.background.primary }}
      >
        {buckets.map((bucket, index) => (
          <div
            key={`${bucket.value}-${index}`}
            onDragOver={handleDragOver(index)}
            onDragLeave={() => setOver(null)}
            onDrop={handleDrop(index)}
            className={classNames(
              'flex min-w-52 flex-col gap-2 rounded-2xl border-2 p-3 transition',
              over === index ? 'border-solid' : 'border-dashed'
            )}
            style={{
              borderColor:
                over === index ? theme.text.opacity : theme.border.secondary,
              backgroundColor: theme.background.secondary
            }}
          >
            {renaming === index ? (
              <div className="flex items-center gap-1">
                <Input
                  name={`bucket-${index}`}
                  aria-label="Valor que vai para o cadastro"
                  autoFocus
                  value={bucket.value}
                  onChange={(event) => rename(index, event.target.value)}
                  onKeyDown={(event) =>
                    event.key === 'Enter' && setRenaming(null)
                  }
                />
                <Tooltip text="Confirmar" direction="top">
                  <IconButton
                    aria-label="Confirmar o nome do grupo"
                    onClick={() => setRenaming(null)}
                  >
                    <IconCheck size={18} color={theme.text.secondary} />
                  </IconButton>
                </Tooltip>
              </div>
            ) : (
              <button
                type="button"
                className="text-left text-sm font-semibold"
                style={{ color: theme.text.primary }}
                onClick={() => setRenaming(index)}
                aria-label={`Corrigir o nome do grupo ${bucket.value}`}
                title="Clique para corrigir o valor que vai para o cadastro"
              >
                {bucket.value}
              </button>
            )}

            <div className="flex flex-wrap gap-1.5">
              {bucket.members.map((member) => chip(member, index))}
            </div>
          </div>
        ))}

        <div
          onDragOver={handleDragOver('new')}
          onDragLeave={() => setOver(null)}
          onDrop={handleDrop('new')}
          className={classNames(
            'flex min-w-40 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed p-3 text-xs',
            over === 'new' && 'border-solid'
          )}
          style={{
            borderColor:
              over === 'new' ? theme.text.opacity : theme.border.secondary,
            color: theme.text.opacity
          }}
        >
          <IconPlus size={16} />
          Solte aqui para criar um grupo
        </div>
      </div>

      <div
        onDragOver={handleDragOver('loose')}
        onDragLeave={() => setOver(null)}
        onDrop={handleDrop('loose')}
        className={classNames(
          'flex min-h-16 flex-wrap items-center gap-1.5 rounded-lg border-2 border-dashed p-3',
          over === 'loose' && 'border-solid'
        )}
        style={{
          borderColor:
            over === 'loose' ? theme.text.opacity : theme.border.secondary
        }}
      >
        {loose.length ? (
          loose.map((value) => chip(value, 'loose'))
        ) : (
          <span
            className="flex items-center gap-1 text-xs"
            style={{ color: theme.text.opacity }}
          >
            <IconX size={14} />
            Nenhum valor sem grupo. Solte aqui para tirar uma grafia de um grupo.
          </span>
        )}
      </div>
    </div>
  )
}

export { ConformanceCanvas }
