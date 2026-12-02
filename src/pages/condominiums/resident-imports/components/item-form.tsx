import { useState } from 'react'
import { InfoBanner } from '@/components/common'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import type {
  ICondominiumKindUnit,
  IResidentImportItem,
  IResidentImportRow
} from '../../types'
import { normalizeImportPhone } from '../helpers/build-import-payload'
import { validateRow } from '../helpers/validate-rows'

interface ItemFormProps {
  item: IResidentImportItem
  unitKinds: ICondominiumKindUnit[]
  saving: boolean
  onSave: (row: IResidentImportRow) => void
}

const ItemForm = ({ item, unitKinds, saving, onSave }: ItemFormProps) => {
  const { theme } = useTheme()

  const [phone, setPhone] = useState(item.phone)
  const [name, setName] = useState(item.name)
  const [units, setUnits] = useState<Record<string, string>>(() =>
    Object.fromEntries(item.units.map((unit) => [unit.kindId, unit.value]))
  )

  // O complemento é campo livre, e não um select da árvore do condomínio: a
  // importação cria a unidade que ainda não existe, então limitar às unidades
  // já cadastradas impediria justamente a correção que o operador precisa fazer.
  const row: IResidentImportRow = {
    phone: normalizeImportPhone(phone),
    name: name.trim().toUpperCase(),
    units: unitKinds
      .map((kind) => ({ kindId: kind.id, value: (units[kind.id] ?? '').trim() }))
      .filter((unit) => unit.value !== '')
  }

  const errors = validateRow(row)

  return (
    <div className="flex flex-col gap-6">
      {item.errorMessage && (
        <InfoBanner variant="error">{item.errorMessage}</InfoBanner>
      )}

      <div className="flex flex-col gap-3">
        <h3
          className="text-lg font-semibold"
          style={{ color: theme.text.primary }}
        >
          Morador
        </h3>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 md:col-span-6">
            <Input
              name="phone"
              label="Telefone"
              required
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>

          <div className="col-span-12 md:col-span-6">
            <Input
              name="name"
              label="Nome"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3
          className="text-lg font-semibold"
          style={{ color: theme.text.primary }}
        >
          Unidade
        </h3>

        <div className="grid grid-cols-12 gap-3">
          {unitKinds.map((kind) => (
            <div className="col-span-12 md:col-span-6" key={kind.id}>
              <Input
                name={`unit-${kind.id}`}
                label={kind.value}
                value={units[kind.id] ?? ''}
                onChange={(event) =>
                  setUnits((current) => ({
                    ...current,
                    [kind.id]: event.target.value
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>

      {errors.length > 0 && (
        <InfoBanner variant="error">{errors.join(' · ')}</InfoBanner>
      )}

      <div className="flex justify-end">
        <Button
          label="Salvar correção"
          disabled={errors.length > 0 || saving}
          onClick={() => onSave(row)}
        />
      </div>
    </div>
  )
}

export { ItemForm }
