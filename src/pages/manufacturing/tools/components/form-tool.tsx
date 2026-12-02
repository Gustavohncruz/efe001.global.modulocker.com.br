import { useState } from 'react'
import { useFormikContext } from 'formik'
import { IconArchive, IconCpu, IconInfoCircle } from '@tabler/icons-react'
import { SelectSheet, type SelectSheetOption } from '@/components/common'
import {
  FieldError,
  FormTitle,
  Input,
  InputFile,
  Label
} from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { BOARD_TYPE_LABELS, ManufacturedBoardType } from '../../types'
import { toolFormValidationSchema } from '../schema'

export interface IToolFormValues {
  boardType: string
  version: string
  description: string
  // Só o nome do arquivo, para o Yup exigir o anexo; o File mora no estado abaixo.
  file: string
}

interface FormToolProps {
  formSubmit: (data: FormData) => void
  loading?: boolean
  onCancel?: () => void
  initialBoardType?: string
}

const boardTypeOptions: SelectSheetOption[] = Object.values(
  ManufacturedBoardType
).map((value) => ({
  value,
  title: BOARD_TYPE_LABELS[value]
}))

const ToolFields = ({
  file,
  onFile
}: {
  file: File | null
  onFile: (file: File | null) => void
}) => {
  const { values, errors, touched, setFieldValue, setFieldTouched } =
    useFormikContext<IToolFormValues>()

  return (
    <>
      <FormTitle title="Tipo de placa" icon={<IconCpu size={20} />} />
      <div>
        <Label label="Tipo de placa" required />
        <SelectSheet
          value={values.boardType}
          options={boardTypeOptions}
          onChange={(value) => {
            setFieldValue('boardType', value)
            setFieldTouched('boardType', true, false)
          }}
          icon={<IconCpu size={18} />}
          sheetTitle="Selecionar tipo de placa"
          placeholder="Selecione o tipo de placa"
        />
        <FieldError
          message={touched.boardType ? (errors.boardType as string) : undefined}
        />
      </div>

      <FormTitle title="Informações" icon={<IconInfoCircle size={20} />} />
      <Input
        name="version"
        label="Versão"
        placeholder="1.0.0"
        maxLength={64}
        required
      />
      <Input
        name="description"
        label="Descrição"
        placeholder="O que o pacote contém (opcional)"
        rows={2}
        maxLength={1000}
      />

      <FormTitle title="Arquivo (.zip)" icon={<IconArchive size={20} />} />
      <InputFile
        name="file"
        label="Pacote"
        required
        accept=".zip"
        maxSizeMb={500}
        hint="Pacote .zip com as ferramentas da placa (até 500 MB)"
        file={file}
        onFile={onFile}
      />
    </>
  )
}

const FormTool = ({
  formSubmit,
  loading,
  onCancel,
  initialBoardType
}: FormToolProps) => {
  const [file, setFile] = useState<File | null>(null)

  const initialValues: IToolFormValues = {
    boardType: initialBoardType ?? '',
    version: '',
    description: '',
    file: ''
  }

  return (
    <FormWrapper<IToolFormValues>
      initialValues={initialValues}
      validationSchema={toolFormValidationSchema}
      onCancel={onCancel}
      confirmLabel="Enviar pacote"
      loading={loading}
      onSubmit={(values) => {
        if (!file) return

        const data = new FormData()
        data.append('file', file)
        data.append('boardType', values.boardType)
        data.append('version', values.version.trim())
        if (values.description.trim())
          data.append('description', values.description.trim())

        formSubmit(data)
      }}
    >
      <ToolFields file={file} onFile={setFile} />
    </FormWrapper>
  )
}

export { FormTool }
