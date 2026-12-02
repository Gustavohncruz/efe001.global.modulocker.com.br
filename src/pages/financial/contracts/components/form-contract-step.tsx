import { useEffect, useMemo } from 'react'
import { useFormikContext } from 'formik'
import {
  IconCalendarEvent,
  IconCash,
  IconFileDescription,
  IconPaperclip
} from '@tabler/icons-react'
import {
  DatePicker,
  FormTitle,
  Input,
  InputFile,
  Select,
  Switch
} from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { centsToInput, inputToCents } from '../helpers/money'
import { contractFormSchema } from '../schema'
import {
  useGetCondominiumsService,
  useGetContractAttachmentsService
} from '../services'
import { ContractAttachmentsList } from './contract-attachments-list'
import type { IContractPayload } from '../../types'

interface FormContractStepProps {
  initialValues: IContractPayload
  loading?: boolean
  status?: string
  onBack: () => void
  onSubmit: (values: IContractPayload) => void
}

const ADJUSTMENT_INDEXES = [
  { label: 'IPCA', value: 'IPCA' },
  { label: 'INPC', value: 'INPC' },
  { label: 'Média IPCA/INPC', value: 'AVG_IPCA_INPC' }
]

const FreeTrialSync = () => {
  const { values, setFieldValue } = useFormikContext<IContractPayload>()
  useEffect(() => {
    if (!values.freeTrial) {
      setFieldValue('freeTrialStartAt', undefined)
      setFieldValue('freeTrialFinishAt', undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.freeTrial])
  return null
}

const ExistingAttachments = ({ contractId }: { contractId: string }) => {
  const { attachments, downloadAttachment } =
    useGetContractAttachmentsService(contractId)

  const handleDownload = (attachmentId: string) => {
    downloadAttachment(attachmentId).then((data) => {
      const blob = new Blob([data], { type: 'application/pdf' })
      window.open(window.URL.createObjectURL(blob), '_blank')
    })
  }

  return (
    <ContractAttachmentsList
      attachments={attachments}
      onDownload={handleDownload}
      emptyText="Nenhum anexo enviado ainda."
    />
  )
}

interface ContractFieldsProps {
  condominiumOptions: { label: string; value: string }[]
  loadingCondominiums: boolean
}

const ContractFields = ({
  condominiumOptions,
  loadingCondominiums
}: ContractFieldsProps) => {
  const { values, setFieldValue } = useFormikContext<IContractPayload>()

  return (
    <>
      <FreeTrialSync />

      <FormTitle title="Vigência" icon={<IconCalendarEvent size={20} />} />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <DatePicker name="startAt" label="Data do Início do Contrato" required />
        <DatePicker name="activatedAt" label="Data de Instalação" required />
      </div>

      <Input
        name="monthsDuration"
        label="Duração do Contrato (meses)"
        type="number"
        required
      />

      <Switch name="freeTrial" label="Período de Teste Gratuito" />

      {values.freeTrial && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <DatePicker
            name="freeTrialStartAt"
            label="Início do Período de Teste"
            required
          />
          <DatePicker
            name="freeTrialFinishAt"
            label="Fim do Período de Teste"
            required
          />
        </div>
      )}

      <FormTitle title="Valores" icon={<IconCash size={20} />} />

      <Select
        name="condominium"
        label="Estabelecimento"
        searchable
        loading={loadingCondominiums}
        options={condominiumOptions}
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Input
          name="price"
          label="Valor"
          required
          value={centsToInput(values.price)}
          onChange={(e) => setFieldValue('price', inputToCents(e.target.value))}
        />
        <Input name="dueDay" label="Dia de Vencimento" type="number" required />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Input
          name="interestPercentage"
          label="Juros Diários (%)"
          type="number"
          disabled
        />
        <Input name="finePercentage" label="Multa (%)" type="number" disabled />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <DatePicker name="lastAdjustmentAt" label="Reajustado em" />
        <Select
          name="adjustmentIndex"
          label="Índice de Reajuste"
          options={ADJUSTMENT_INDEXES}
        />
      </div>

      <FormTitle title="Contrato" icon={<IconFileDescription size={20} />} />

      <Input
        name="obs"
        label="Equipamento(s)"
        rows={3}
        maxLength={200}
        required
        onChange={(e) => setFieldValue('obs', e.target.value.toUpperCase())}
        value={values.obs}
      />

      <Input name="code" label="Número do Contrato" maxLength={30} required />

      <Switch name="autoRenew" label="Prorrogação Automática" />
      <Switch name="signedContract" label="Contrato Assinado" />

      <FormTitle title="Anexos" icon={<IconPaperclip size={20} />} />

      {values.id && <ExistingAttachments contractId={values.id} />}

      <InputFile
        label={values.id ? 'Enviar novos arquivos (PDF)' : 'Arquivos (PDF)'}
        accept=".pdf"
        multiple
        files={values.attachments ?? []}
        onFiles={(attachments) => setFieldValue('attachments', attachments)}
      />
    </>
  )
}

const FormContractStep = ({
  initialValues,
  loading,
  status,
  onBack,
  onSubmit
}: FormContractStepProps) => {
  const { condominiums, loadingCondominiums } = useGetCondominiumsService({
    limit: 9999,
    offset: 0,
    'order[asc]': 'name'
  })

  const condominiumOptions = useMemo(
    () =>
      condominiums.map(({ id, name }) => ({
        label: name,
        value: `${id}/${name}`
      })),
    [condominiums]
  )

  return (
    <FormWrapper<IContractPayload>
      initialValues={initialValues}
      validationSchema={contractFormSchema}
      enableReinitialize
      onSubmit={onSubmit}
      onBack={onBack}
      loading={loading}
      confirmLabel={status === 'WaitingAck' ? 'Confirmar Dados' : 'Salvar'}
    >
      <ContractFields
        condominiumOptions={condominiumOptions}
        loadingCondominiums={loadingCondominiums}
      />
    </FormWrapper>
  )
}

export { FormContractStep }
