import type { FC } from 'react'
import { Form, Formik } from 'formik'
import dayjs from 'dayjs'
import { ModalContainer } from '@/components/common'
import { DatePicker } from '@/components/form'
import { useTheme } from '@/theme'
import { ocrReportSchema } from '../schema'

interface ModalOcrReportProps {
  open: boolean
  loading?: boolean
  onClose: () => void
  onConfirm: (period: { from: string; to: string }) => void
}

interface OcrReportValues {
  from: Date | ''
  to: Date | ''
}

const DEFAULT_PERIOD_DAYS = 7

const defaultValues = (): OcrReportValues => ({
  from: dayjs()
    .subtract(DEFAULT_PERIOD_DAYS - 1, 'day')
    .startOf('day')
    .toDate(),
  to: dayjs().startOf('day').toDate()
})

const ModalOcrReport: FC<ModalOcrReportProps> = ({
  open,
  loading = false,
  onClose,
  onConfirm
}) => {
  const { theme } = useTheme()

  return (
    <Formik
      initialValues={defaultValues()}
      validationSchema={ocrReportSchema}
      onSubmit={(values) =>
        onConfirm({
          from: dayjs(values.from).startOf('day').toISOString(),
          to: dayjs(values.to).endOf('day').toISOString()
        })
      }
    >
      {({ submitForm, resetForm, values }) => (
        <ModalContainer
          title="Gerar relatório PDF"
          open={open}
          onClose={() => {
            resetForm({ values: defaultValues() })
            onClose()
          }}
          onConfirm={submitForm}
          confirmText="Gerar"
          loading={loading}
        >
          <Form className="flex flex-col gap-4">
            <span className="text-sm" style={{ color: theme.text.primary }}>
              O relatório traz as métricas do período e uma página por captura,
              com a foto. Máximo de 300 capturas por relatório.
            </span>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DatePicker
                name="from"
                label="Data inicial"
                maxDate={new Date()}
                required
              />
              <DatePicker
                name="to"
                label="Data final"
                minDate={values.from || undefined}
                maxDate={new Date()}
                required
              />
            </div>
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalOcrReport }
