import { useMemo, useState } from 'react'
import { useFormikContext } from 'formik'
import { IconTrash } from '@tabler/icons-react'
import {
  IconButton,
  Modal,
  SelectionToolbar,
  Tooltip
} from '@/components/common'
import { Button, Checkbox, Label, Select } from '@/components/form'
import { useTheme } from '@/theme'
import {
  buildLocalModulocker,
  EMPTY_MODULOCKER_ROW,
  toAvailableModulockerOptions,
  toOperationOptions,
  validateModulockerRow,
  type ModulockerRow
} from '../transformers'
import type {
  LocalFormValues,
  LocalModulocker,
  OwnerModulockerItem,
  OwnerOperationItem
} from '../types'

interface LocalModulockersFieldProps {
  operations: OwnerOperationItem[]
  modulockerOptions: OwnerModulockerItem[]
  disabled?: boolean
}

/**
 * Vínculo de modulockers a um local. Gerencia a lista em `values.modulockers`
 * do Formik: adiciona linhas (modulocker + descrição + operação) e remove em
 * lote ou individualmente.
 */
const LocalModulockersField = ({
  operations,
  modulockerOptions,
  disabled = false
}: LocalModulockersFieldProps) => {
  const { theme } = useTheme()
  const { values, setFieldValue } = useFormikContext<LocalFormValues>()

  const selected = useMemo(() => values.modulockers ?? [], [values.modulockers])

  const [row, setRow] = useState<ModulockerRow>(EMPTY_MODULOCKER_ROW)
  const [errors, setErrors] = useState<Partial<ModulockerRow>>({})
  const [checked, setChecked] = useState<string[]>([])
  const [toDelete, setToDelete] = useState<string[] | null>(null)

  const availableModulockers = useMemo(
    () => toAvailableModulockerOptions(modulockerOptions, selected),
    [modulockerOptions, selected]
  )

  const operationOptions = useMemo(
    () => toOperationOptions(operations),
    [operations]
  )

  const setModulockers = (next: LocalModulocker[]) =>
    setFieldValue('modulockers', next)

  const handleAdd = () => {
    const nextErrors = validateModulockerRow(row)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setModulockers([
      ...selected,
      buildLocalModulocker(row, modulockerOptions, operations)
    ])
    setRow(EMPTY_MODULOCKER_ROW)
    setErrors({})
  }

  const toggleCheck = (id: string) =>
    setChecked((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )

  const toggleCheckAll = () =>
    setChecked((prev) =>
      prev.length === selected.length ? [] : selected.map(({ mlId }) => mlId)
    )

  const confirmDelete = () => {
    if (!toDelete) return
    setModulockers(selected.filter(({ mlId }) => !toDelete.includes(mlId)))
    setChecked((prev) => prev.filter((id) => !toDelete.includes(id)))
    setToDelete(null)
  }

  return (
    <div
      className="flex flex-col gap-4 rounded-md border border-solid p-4"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-4">
          <Select
            label="Modulocker"
            required
            searchable
            disabled={disabled}
            placeholder="Selecionar modulocker..."
            options={availableModulockers}
            value={row.modulocker}
            onChange={(value) =>
              setRow((prev) => ({ ...prev, modulocker: value }))
            }
          />
          {errors.modulocker && (
            <span className="mt-1 text-xs text-red-500">
              {errors.modulocker}
            </span>
          )}
        </div>
        <div className="sm:col-span-3">
          <Label label="Descrição" required />
          <input
            type="text"
            maxLength={150}
            disabled={disabled}
            value={row.description}
            onChange={(e) =>
              setRow((prev) => ({ ...prev, description: e.target.value }))
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm transition duration-300 outline-none focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
            style={{ color: disabled ? undefined : theme.text.primary }}
          />
          {errors.description && (
            <span className="mt-1 text-xs text-red-500">
              {errors.description}
            </span>
          )}
        </div>
        <div className="sm:col-span-3">
          <Select
            label="Operação"
            required
            searchable
            disabled={disabled}
            placeholder="Selecionar operação..."
            options={operationOptions}
            value={row.operation}
            onChange={(value) =>
              setRow((prev) => ({ ...prev, operation: value }))
            }
          />
          {errors.operation && (
            <span className="mt-1 text-xs text-red-500">
              {errors.operation}
            </span>
          )}
        </div>
        <div className="sm:col-span-2">
          <Button
            label="Incluir"
            type="button"
            fullWidth
            onClick={handleAdd}
            disabled={disabled}
          />
        </div>
      </div>

      {selected.length > 0 && (
        <div className="flex flex-col gap-2">
          <SelectionToolbar
            total={selected.length}
            selectedCount={checked.length}
            onToggleAll={toggleCheckAll}
            actions={[
              {
                key: 'delete',
                icon: <IconTrash size={18} />,
                label: 'Excluir',
                color: 'error',
                onClick: () => setToDelete(checked)
              }
            ]}
          />

          <div
            className="grid grid-cols-12 gap-2 border-b border-solid pb-2 text-xs uppercase"
            style={{
              color: theme.text.opacity,
              borderColor: theme.border.secondary
            }}
          >
            <span className="col-span-1" />
            <span className="col-span-3">Modulocker</span>
            <span className="col-span-2">Nr. de Série</span>
            <span className="col-span-3">Descrição</span>
            <span className="col-span-2">Operação</span>
            <span className="col-span-1" />
          </div>

          {selected.map((item) => (
            <div
              key={item.mlId}
              className="grid grid-cols-12 items-center gap-2 border-b border-solid py-1 text-sm"
              style={{ borderColor: theme.border.secondary }}
            >
              <span className="col-span-1">
                <Checkbox
                  checked={checked.includes(item.mlId)}
                  onCheck={() => toggleCheck(item.mlId)}
                />
              </span>
              <span className="col-span-3 truncate">{item.modulocker}</span>
              <span className="col-span-2 truncate">{item.serialNumber}</span>
              <span className="col-span-3 truncate">{item.description}</span>
              <span className="col-span-2 truncate">{item.operation}</span>
              <span className="col-span-1 flex justify-end">
                <Tooltip text="Excluir">
                  <IconButton onClick={() => setToDelete([item.mlId])}>
                    <IconTrash
                      size={16}
                      style={{ color: theme.text.opacity }}
                    />
                  </IconButton>
                </Tooltip>
              </span>
            </div>
          ))}
        </div>
      )}

      {toDelete && (
        <Modal
          open
          title={
            toDelete.length > 1 ? 'Excluir Modulockers' : 'Excluir Modulocker'
          }
          text={
            toDelete.length > 1
              ? 'Confirma a exclusão dos modulockers?'
              : 'Confirma a exclusão do modulocker?'
          }
          confirmText="Excluir"
          onClose={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  )
}

export { LocalModulockersField }
