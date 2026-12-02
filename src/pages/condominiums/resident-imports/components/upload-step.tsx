import { InputFile } from '@/components/form'
import { MAX_IMPORT_ROWS } from '../helpers/validate-rows'

interface UploadStepProps {
  file: File | null
  onFile: (file: File | null) => void
  error?: string
}

const UploadStep = ({ file, onFile, error }: UploadStepProps) => (
  <InputFile
    label="Planilha de moradores"
    accept=".xlsx,.xls,.csv"
    maxSizeMb={20}
    hint={`Arquivo .xlsx, .xls ou .csv, com at\u00e9 ${MAX_IMPORT_ROWS} linhas de moradores`}
    file={file}
    onFile={onFile}
    error={error}
  />
)

export { UploadStep }
