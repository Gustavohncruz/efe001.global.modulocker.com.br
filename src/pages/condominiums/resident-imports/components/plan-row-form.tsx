import { useState } from 'react'
import { Modal } from '@/components/common'
import { Input } from '@/components/form'
import type { IPlanRow } from '../../types'

interface PlanRowFormProps {
  row: IPlanRow | null
  kindNames: string[]
  saving: boolean
  onClose: () => void
  onSave: (patch: {
    name: string
    phone: string
    location: Record<string, string>
  }) => Promise<void>
}

/**
 * A correção de uma linha lida da planilha.
 *
 * O telefone vai como o operador digitar: quem normaliza é o servidor, com a
 * mesma função do lote — duas normalizações para o mesmo campo é como se criam
 * duas contas para a mesma pessoa.
 */
const PlanRowForm = ({
  row,
  kindNames,
  saving,
  onClose,
  onSave
}: PlanRowFormProps) => {
  const [editing, setEditing] = useState(row)
  const [name, setName] = useState(row?.name ?? '')
  const [phone, setPhone] = useState(row?.phone ?? '')
  const [location, setLocation] = useState<Record<string, string>>({
    ...(row?.location ?? {})
  })

  // Trocar a linha em edição recomeça o formulário. O ajuste é na renderização,
  // e não num efeito: o efeito só rodaria depois de o campo já ter aparecido
  // com o valor da linha anterior.
  if (editing !== row) {
    setEditing(row)
    setName(row?.name ?? '')
    setPhone(row?.phone ?? '')
    setLocation({ ...(row?.location ?? {}) })
  }

  if (!row) return null

  return (
    <Modal
      open
      title={`Linha ${row.rowIndex}`}
      loading={saving}
      confirmText="Salvar linha"
      onClose={onClose}
      onConfirm={() => void onSave({ name, phone, location })}
    >
      <div className="flex flex-col gap-3">
        <Input
          name="name"
          label="Nome"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

        <Input
          name="phone"
          label="Telefone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />

        {kindNames.map((kind) => (
          <Input
            key={kind}
            name={`location-${kind}`}
            label={kind}
            value={location[kind] ?? ''}
            onChange={(event) =>
              setLocation((current) => ({
                ...current,
                [kind]: event.target.value
              }))
            }
          />
        ))}
      </div>
    </Modal>
  )
}

export { PlanRowForm }
