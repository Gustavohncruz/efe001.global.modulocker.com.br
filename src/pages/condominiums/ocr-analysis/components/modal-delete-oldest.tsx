import type { FC } from 'react'
import { Form, Formik } from 'formik'
import { ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { useTheme } from '@/theme'
import { deleteOldestSchema } from '../schema'

interface ModalDeleteOldestProps {
  open: boolean
  total: number
  loading?: boolean
  onClose: () => void
  onConfirm: (count: number) => void
}

interface DeleteOldestValues {
  count: number | ''
}

const initialValues: DeleteOldestValues = { count: '' }

const ModalDeleteOldest: FC<ModalDeleteOldestProps> = ({
  open,
  total,
  loading = false,
  onClose,
  onConfirm
}) => {
  const { theme } = useTheme()

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={deleteOldestSchema}
      onSubmit={(values, { resetForm }) => {
        onConfirm(Number(values.count))
        resetForm()
      }}
    >
      {({ submitForm, resetForm }) => (
        <ModalContainer
          title="Excluir capturas antigas"
          open={open}
          onClose={() => {
            resetForm()
            onClose()
          }}
          onConfirm={submitForm}
          confirmText="Excluir"
          loading={loading}
        >
          <Form className="flex flex-col gap-4">
            <span className="text-sm" style={{ color: theme.text.primary }}>
              {`Este Modulocker tem ${total} captura${total === 1 ? '' : 's'}. As mais antigas serão excluídas primeiro.`}
            </span>
            <Input
              name="count"
              label="Quantidade a excluir"
              type="number"
              min={1}
              step={1}
              placeholder="Ex.: 10"
              required
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalDeleteOldest }
