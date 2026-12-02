import type { FC } from 'react'
import {
  IconChevronDown,
  IconChevronUp,
  IconStack2
} from '@tabler/icons-react'
import { Collapse, IconButton, SectionTitle } from '@/components/common'
import { useTheme } from '@/theme'
import type { IPlanBucket, IPlanKindConformance } from '../../types'
import { ConformanceCanvas } from './conformance-canvas'

interface ConformanceSectionProps {
  conformance: IPlanKindConformance[]
  open: boolean
  onToggle: () => void
  saving: boolean
  onSave: (
    kindId: string
  ) => (buckets: IPlanBucket[], loose: string[]) => Promise<void>
  onDirtyChange: (kindId: string, dirty: boolean) => void
}

const ConformanceSection: FC<ConformanceSectionProps> = ({
  conformance,
  open,
  onToggle,
  saving,
  onSave,
  onDirtyChange
}) => {
  const { theme } = useTheme()

  if (!conformance.length) return null

  const groups = conformance.reduce(
    (total, kind) => total + kind.buckets.length,
    0
  )

  const loose = conformance.reduce(
    (total, kind) => total + (kind.loose?.length ?? 0),
    0
  )

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle
        title="Grupos da unidade"
        icon={<IconStack2 size={20} />}
        action={
          <IconButton
            aria-label={open ? 'Recolher os grupos' : 'Mostrar os grupos'}
            aria-expanded={open}
            onClick={onToggle}
          >
            {open ? <IconChevronUp size={18} /> : <IconChevronDown size={18} />}
          </IconButton>
        }
      />

      {!open && (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {`${groups} grupo(s) em ${conformance
            .map((kind) => kind.kindName)
            .join(', ')}. ${
            loose ? `${loose} valor(es) sem grupo.` : 'Nenhum valor sem grupo.'
          }`}
        </span>
      )}

      <Collapse open={open}>
        <div className="flex flex-col gap-6" inert={!open}>
          {conformance.map((kind) => (
            <ConformanceCanvas
              key={kind.kindId}
              kind={kind}
              saving={saving}
              onSave={onSave(kind.kindId)}
              onDirtyChange={onDirtyChange}
            />
          ))}
        </div>
      </Collapse>
    </section>
  )
}

export { ConformanceSection }
