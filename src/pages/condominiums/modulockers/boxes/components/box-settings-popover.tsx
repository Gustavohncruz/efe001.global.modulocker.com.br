import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { OVERLAY_LAYERS } from '@/components/common'
import { useScrollLock } from '@/hooks/useScrollLock'
import { IconRuler2, IconTag } from '@tabler/icons-react'
import { Button, Switch } from '@/components/form'
import { useTheme } from '@/theme'
import type { ICondoBoxSettings, ICondoModulockerBox } from '../../../types'

interface BoxSettingsPopoverProps {
  open: boolean
  box: ICondoModulockerBox
  position: { x: number; y: number }
  loading?: boolean
  onClose: () => void
  onExited?: () => void
  onSave: (values: ICondoBoxSettings) => void
}

const POPOVER_WIDTH = 288

const switchFields: { key: keyof ICondoBoxSettings; label: string }[] = [
  { key: 'isThermal', label: 'Térmico' },
  { key: 'isHandicap', label: 'Acessível' },
  { key: 'isExclusiveForHandicap', label: 'Exclusivo Acessibilidade' },
  { key: 'isTamper', label: 'Alarme de Violação' }
]

const toSettings = (box: ICondoModulockerBox): ICondoBoxSettings => ({
  isThermal: box.isThermal ?? false,
  isHandicap: box.isHandicap ?? false,
  isExclusiveForHandicap: box.isExclusiveForHandicap ?? false,
  isTamper: box.isTamper ?? false
})

const BoxSettingsPopover = ({
  open,
  box,
  position,
  loading = false,
  onClose,
  onExited,
  onSave
}: BoxSettingsPopoverProps) => {
  const { theme } = useTheme()

  const cardRef = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<ICondoBoxSettings>(() => toSettings(box))
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [placement, setPlacement] = useState({ left: 0, top: 0, up: false })

  useScrollLock(mounted)

  useEffect(() => {
    setValues(toSettings(box))
  }, [box])

  // Posiciona o popover perto do clique, abrindo para cima quando não há espaço
  // suficiente abaixo (e fazendo clamp para não sair da viewport).
  useLayoutEffect(() => {
    if (!mounted) return
    const margin = 12
    const gap = 8
    const height = cardRef.current?.offsetHeight ?? 0
    const width = cardRef.current?.offsetWidth ?? POPOVER_WIDTH

    const left = Math.max(
      margin,
      Math.min(position.x, window.innerWidth - width - margin)
    )

    const spaceBelow = window.innerHeight - position.y
    const spaceAbove = position.y

    let top: number
    let up = false
    if (spaceBelow >= height + gap + margin) {
      top = position.y + gap
    } else if (spaceAbove >= height + gap + margin) {
      top = position.y - height - gap
      up = true
    } else {
      top = Math.max(margin, window.innerHeight - height - margin)
    }

    setPlacement({ left, top, up })
  }, [mounted, position, box])

  useEffect(() => {
    if (open) {
      setMounted(true)
      const frame = requestAnimationFrame(() =>
        requestAnimationFrame(() => setVisible(true))
      )
      return () => cancelAnimationFrame(frame)
    }
    setVisible(false)
  }, [open])

  // O switch "Térmico" só se aplica a boxes tamanho M (regra do legado).
  const isThermalDisabled = box.size !== 'M'

  const InfoItem = ({
    Icon,
    label,
    value
  }: {
    Icon: typeof IconTag
    label: string
    value: string | number
  }) => (
    <div className="flex flex-col gap-0.5">
      <span
        className="flex items-center gap-1 text-xs uppercase"
        style={{ color: theme.text.opacity }}
      >
        <Icon size={14} /> {label}
      </span>
      <span
        className="font-semibold uppercase"
        style={{ color: theme.text.primary }}
      >
        {value}
      </span>
    </div>
  )

  if (!mounted) return null

  return createPortal(
    <>
      <div
        className="fixed inset-0 touch-none overscroll-none transition-opacity duration-200 ease-out"
        style={{ opacity: visible ? 1 : 0, zIndex: OVERLAY_LAYERS.popover }}
        onClick={onClose}
      />
      <div
        ref={cardRef}
        className="fixed rounded-xl border p-4 shadow-xl transition-[opacity,transform] duration-200 ease-out"
        style={{
          zIndex: OVERLAY_LAYERS.popover,
          left: placement.left,
          top: placement.top,
          width: POPOVER_WIDTH,
          transformOrigin: placement.up ? 'bottom left' : 'top left',
          backgroundColor: theme.background.secondary,
          borderColor: theme.border.secondary,
          opacity: visible ? 1 : 0,
          transform: visible
            ? 'scale(1) translateY(0)'
            : `scale(0.95) translateY(${placement.up ? '6px' : '-6px'})`
        }}
        onClick={(e) => e.stopPropagation()}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && !open) {
            setMounted(false)
            onExited?.()
          }
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <InfoItem Icon={IconTag} label="Tag" value={box.tag} />
          <InfoItem Icon={IconRuler2} label="Tamanho" value={box.size} />
        </div>

        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          <span
            className="rounded-md px-2 py-0.5"
            style={{
              color: box.enrolled ? theme.text.success : theme.text.opacity,
              backgroundColor: theme.background.primary
            }}
          >
            {box.enrolled ? 'Registrado' : 'Não Registrado'}
          </span>
          <span
            className="rounded-md px-2 py-0.5"
            style={{
              color: box.locked ? theme.text.error : theme.text.success,
              backgroundColor: theme.background.primary
            }}
          >
            {box.locked ? 'Bloqueado' : 'Desbloqueado'}
          </span>
        </div>

        <hr
          className="my-3"
          style={{ borderColor: theme.border.secondary, opacity: 0.5 }}
        />

        <div className="flex flex-col gap-3">
          {switchFields.map(({ key, label }) => {
            const disabled = key === 'isThermal' && isThermalDisabled
            return (
              <div key={key} className="flex items-center justify-between gap-2">
                <span
                  className="text-sm"
                  style={{
                    color: disabled ? theme.text.opacity : theme.text.primary
                  }}
                >
                  {label}
                </span>
                <span
                  className={
                    disabled
                      ? 'pointer-events-none inline-flex opacity-50'
                      : 'inline-flex'
                  }
                >
                  <Switch
                    checked={values[key]}
                    onCheck={() =>
                      setValues((prev) => ({ ...prev, [key]: !prev[key] }))
                    }
                  />
                </span>
              </div>
            )
          })}
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button
            label="Cancelar"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            label="Enviar"
            variant="primary"
            size="sm"
            onClick={() => onSave(values)}
            disabled={loading}
          />
        </div>
      </div>
    </>,
    document.body
  )
}

export { BoxSettingsPopover }
