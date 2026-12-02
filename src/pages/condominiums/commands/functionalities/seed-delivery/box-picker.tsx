import { useMemo, type FC } from 'react'
import { IconDoor } from '@tabler/icons-react'
import { SelectSheet, type SelectSheetOption } from '@/components/common'
import { Label } from '@/components/form'
import type { ISeedBox, SeedBoxReason, SeedDeliveryFlag } from '../../types'

interface BoxPickerProps {
  boxes: ISeedBox[]
  value?: number
  flag?: SeedDeliveryFlag
  loading?: boolean
  onChange: (tag: number) => void
}

const REASON_LABEL: Record<SeedBoxReason, string> = {
  notEnrolled: 'não registrada',
  blocked: 'bloqueada',
  tampered: 'em violação',
  dead: 'sem comunicação',
  doorOpen: 'porta aberta',
  occupied: 'ocupada'
}

const needsThermal = (flag?: SeedDeliveryFlag) =>
  flag === 'food' || flag === 'ifood'

const matchesFlag = (box: ISeedBox, flag?: SeedDeliveryFlag) =>
  box.isThermal === needsThermal(flag)

const boxMeta = (box: ISeedBox): string => {
  if (box.available) return 'disponível'

  const reason = box.reason ? REASON_LABEL[box.reason] : 'indisponível'

  return box.delivery ? `${reason} · encomenda ${box.delivery.code}` : reason
}

const BoxPicker: FC<BoxPickerProps> = ({
  boxes,
  value,
  flag,
  loading,
  onChange
}) => {
  const options = useMemo<SelectSheetOption[]>(
    () =>
      boxes
        .filter((box) => matchesFlag(box, flag))
        .map((box) => ({
          value: String(box.tag),
          title: `Porta ${box.tag}`,
          subtitle: `Tamanho ${box.size}${box.isHandi ? ' · acessível' : ''}`,
          meta: boxMeta(box),
          online: box.available
        })),
    [boxes, flag]
  )

  return (
    <div className="flex flex-col gap-1">
      <Label label="Box" required />
      <SelectSheet
        value={value ? String(value) : undefined}
        options={options}
        onChange={(tag) => onChange(Number(tag))}
        icon={<IconDoor size={22} />}
        sheetTitle="Selecionar box"
        placeholder="Selecione o box"
        searchPlaceholder="Buscar por porta ou tamanho..."
        countLabel={(total) => `${total} portas compatíveis`}
        emptyText="Nenhuma porta compatível com a natureza da encomenda"
        loading={loading}
      />
    </div>
  )
}

export { BoxPicker }
