import { useFormikContext } from 'formik'
import { Select, Switch } from '@/components/form'
import type { IPolicyRules } from '../types'

const APPROVAL_OPTIONS = [
  { value: 'MANUAL', label: 'Manual' },
  { value: 'AUTOMATICA', label: 'Automática' }
]

const SITUATIONS = [
  { key: 'firstAssociation', label: 'Primeira Associação' },
  { key: 'unitAddition', label: 'Adição à Unidade' },
  { key: 'iddAddition', label: 'Adição ao IDD' }
] as const

const SELF_SERVICE = [
  { key: 'app', label: 'App' },
  { key: 'whatsapp', label: 'WhatsApp' }
] as const

/**
 * @param disabled bloqueia todos os campos
 */
const PolicyRulesFields = ({ disabled = false }: { disabled?: boolean }) => {
  const { values } = useFormikContext<{ rules: IPolicyRules }>()

  return (
    <div className="grid grid-cols-12 gap-3">
      {SELF_SERVICE.map((modality) => (
        <div key={modality.key} className="col-span-12 grid grid-cols-12 gap-3">
          <div className="col-span-12">
            <Switch name={`rules.${modality.key}.allowed`} label={`${modality.label} permitido`} disabled={disabled} />
          </div>
          {SITUATIONS.map((situation) => (
            <div key={situation.key} className="col-span-12 md:col-span-4">
              <Select
                name={`rules.${modality.key}.approval.${situation.key}`}
                label={`Aprovação na ${situation.label}`}
                options={APPROVAL_OPTIONS}
                disabled={disabled || !values.rules?.[modality.key]?.allowed}
              />
            </div>
          ))}
        </div>
      ))}
      <div className="col-span-12 md:col-span-4">
        <Switch name="rules.admin.allowed" label="Admin permitido" disabled={disabled} />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Switch name="rules.file.allowed" label="Arquivo permitido" disabled={disabled} />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Switch name="rules.profileEditAllowed" label="Editar perfil permitido" disabled={disabled} />
      </div>
    </div>
  )
}

export { PolicyRulesFields }
