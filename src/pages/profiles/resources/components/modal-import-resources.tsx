import { useState } from 'react'
import toast from 'react-hot-toast'
import { IconFileImport } from '@tabler/icons-react'
import { Modal } from '@/components/common'
import { InputFile } from '@/components/form'
import type { ImportReport } from '../services'

interface ModalImportResourcesProps {
  open: boolean
  onClose: () => void
  onImport: (file: File) => Promise<ImportReport>
}

/**
 * @param report resultado da importação
 * @returns uma linha por grupo, só com os que têm itens
 */
const reportLines = (report: ImportReport) => [
  ...(report.created.length ? [`Criados: ${report.created.join(', ')}`] : []),
  ...(report.updated.length
    ? [`Atualizados: ${report.updated.join(', ')}`]
    : []),
  ...report.missing.map(
    ({ name, items }) => `${name} — não existe no destino: ${items.join(', ')}`
  ),
  ...(report.failed.length ? [`Recusados: ${report.failed.join(', ')}`] : [])
]

const ModalImportResources = ({
  open,
  onClose,
  onImport
}: ModalImportResourcesProps) => {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState<ImportReport | null>(null)

  const handleClose = () => {
    setFile(null)
    setReport(null)
    onClose()
  }

  const handleConfirm = async () => {
    if (report) return handleClose()

    if (!file) {
      toast.error('Selecione um arquivo JSON')
      return
    }

    setLoading(true)
    try {
      setReport(await onImport(file))
    } catch {
      toast.error('Arquivo de resources inválido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title="Importar resources"
      text={
        report
          ? 'Importação concluída.'
          : 'Selecione o arquivo exportado de outro ambiente. Resources com o mesmo nome são atualizados; rotas, páginas e roles que não existirem aqui ficam de fora.'
      }
      open={open}
      size="md"
      loading={loading}
      confirmText={report ? 'Fechar' : 'Importar'}
      Icon={<IconFileImport size={24} />}
      onClose={handleClose}
      onConfirm={handleConfirm}
    >
      {report ? (
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
          {reportLines(report).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : (
        <InputFile
          accept=".json,application/json"
          maxSizeMb={5}
          file={file}
          onFile={setFile}
        />
      )}
    </Modal>
  )
}

export { ModalImportResources }
