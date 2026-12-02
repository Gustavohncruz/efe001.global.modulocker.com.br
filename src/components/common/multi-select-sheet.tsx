import { useEffect, useMemo, useState } from 'react'
import { useTheme } from '@/theme'
import { Button, Checkbox, InputSearch } from '@/components/form'
import { BottomSheet } from './bottom-sheet'

export interface MultiSelectOption {
  label: string
  value: string
}

interface MultiSelectSheetProps {
  open: boolean
  title?: string
  options: MultiSelectOption[]
  selected: string[]
  searchPlaceholder?: string
  emptyText?: string
  confirmText?: string
  onClose: () => void
  onConfirm: (selected: string[]) => void
}

const MultiSelectSheet = ({
  open,
  title = 'Selecionar',
  options,
  selected,
  searchPlaceholder = 'Buscar...',
  emptyText = 'Nenhum item encontrado',
  confirmText = 'Confirmar',
  onClose,
  onConfirm,
}: MultiSelectSheetProps) => {
  const { theme } = useTheme()
  const [draft, setDraft] = useState<string[]>(selected)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (open) {
      setDraft(selected)
      setSearch('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const filtered = useMemo(
    () =>
      search
        ? options.filter((option) =>
            option.label.toLowerCase().includes(search.toLowerCase()),
          )
        : options,
    [options, search],
  )

  const toggle = (value: string) =>
    setDraft((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    )

  return (
    <BottomSheet
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            {draft.length} selecionado(s)
          </span>
          <Button label={confirmText} onClick={() => onConfirm(draft)} />
        </div>
      }
    >
      <div className="flex flex-col gap-3 pb-2">
        <InputSearch
          placeholder={searchPlaceholder}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex flex-col">
          {filtered.length === 0 ? (
            <span
              className="py-6 text-center text-sm"
              style={{ color: theme.text.opacity }}
            >
              {emptyText}
            </span>
          ) : (
            filtered.map((option) => (
              <div
                key={option.value}
                className="py-3"
                style={{ borderBottom: `1px solid ${theme.border.secondary}` }}
              >
                <Checkbox
                  checked={draft.includes(option.value)}
                  onCheck={() => toggle(option.value)}
                  label={option.label}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </BottomSheet>
  )
}

export { MultiSelectSheet }
