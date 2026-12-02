import { type FC, useState } from 'react'
import toast from 'react-hot-toast'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { IconTrash } from '@tabler/icons-react'
import { Modal } from '@/components/common'
import { Button, Checkbox, DatePicker, Select } from '@/components/form'
import { useTheme } from '@/theme'
import type { DataDaysSettings } from '../types'
import {
  buildISODateTime,
  formatDateDisplay,
  formatTimeDisplay
} from '../transformers'

interface ScheduleSettingProps {
  errorValidation?: boolean
  scheduleSetting: DataDaysSettings[]
  setScheduleSetting: (value: DataDaysSettings[]) => void
}

const toOptions = (length: number) =>
  Array.from({ length }, (_, i) => {
    const v = String(i).padStart(2, '0')
    return { value: v, label: v }
  })

const hourOptions = toOptions(24)
const minuteOptions = toOptions(60)

const validationSchema = Yup.object({
  startDate: Yup.string().when('allDays', {
    is: false,
    then: (s) => s.required('Data de início obrigatória')
  }),
  endDate: Yup.string().when('allDays', {
    is: false,
    then: (s) => s.required('Data de fim obrigatória')
  })
})

const ScheduleSetting: FC<ScheduleSettingProps> = ({
  errorValidation = false,
  scheduleSetting,
  setScheduleSetting
}) => {
  const { theme } = useTheme()
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null)

  const today = new Date().toISOString().split('T')[0]

  const initialValues = {
    allDays: false,
    startDate: '',
    startHour: '00',
    startMinute: '00',
    endDate: '',
    endHour: '23',
    endMinute: '59'
  }

  const handleAdd = (values: typeof initialValues, resetForm: () => void) => {
    const {
      allDays,
      startDate,
      startHour,
      startMinute,
      endDate,
      endHour,
      endMinute
    } = values

    if (!allDays && (!startDate || !endDate)) {
      toast.error('Informe as datas de início e fim')
      return
    }

    const start = allDays
      ? buildISODateTime(today, startHour, startMinute)
      : buildISODateTime(startDate, startHour, startMinute)
    const end = allDays
      ? buildISODateTime(today, endHour, endMinute)
      : buildISODateTime(endDate, endHour, endMinute)

    if (new Date(start) >= new Date(end)) {
      toast.error('A data/hora de início deve ser anterior ao fim')
      return
    }

    const duplicate = scheduleSetting.some(
      (s) => s.start === start && s.end === end && s.allDays === allDays
    )
    if (duplicate) {
      toast.error('Já existe este período de operação')
      return
    }

    setScheduleSetting([...scheduleSetting, { allDays, start, end }])
    resetForm()
  }

  const confirmDelete = () => {
    if (deleteIndex === null) return
    const updated = [...scheduleSetting]
    updated.splice(deleteIndex, 1)
    setScheduleSetting(updated)
    setDeleteIndex(null)
  }

  const borderColor = errorValidation ? '#ef4444' : theme.border.secondary

  return (
    <>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={() => {}}
      >
        {({ values, setFieldValue, resetForm }) => (
          <Form>
            <div
              className="rounded-lg p-4 flex flex-col gap-4"
              style={{
                backgroundColor: theme.border.secondary + '30',
                border: `1px solid ${errorValidation ? '#ef4444' : 'transparent'}`
              }}
            >
              <Checkbox
                label="Todos os dias"
                checked={values.allDays}
                onCheck={() => {
                  const checked = !values.allDays
                  setFieldValue('allDays', checked)
                  if (checked) {
                    setFieldValue('startDate', '')
                    setFieldValue('endDate', '')
                  }
                }}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <span
                    className="text-sm font-semibold"
                    style={{ color: theme.text.secondary }}
                  >
                    Início
                  </span>
                  <DatePicker
                    value={values.startDate}
                    onChange={(v) => setFieldValue('startDate', v)}
                    minDate={today}
                    disabled={values.allDays}
                  />
                  <div className="flex items-center gap-2">
                    <Select
                      value={values.startHour}
                      onChange={(v) => setFieldValue('startHour', v)}
                      options={hourOptions}
                    />
                    <span style={{ color: theme.text.secondary }}>:</span>
                    <Select
                      value={values.startMinute}
                      onChange={(v) => setFieldValue('startMinute', v)}
                      options={minuteOptions}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span
                    className="text-sm font-semibold"
                    style={{ color: theme.text.secondary }}
                  >
                    Fim
                  </span>
                  <DatePicker
                    value={values.endDate}
                    onChange={(v) => setFieldValue('endDate', v)}
                    minDate={values.startDate || today}
                    disabled={values.allDays}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Select
                        value={values.endHour}
                        onChange={(v) => setFieldValue('endHour', v)}
                        options={hourOptions}
                      />
                      <span style={{ color: theme.text.secondary }}>:</span>
                      <Select
                        value={values.endMinute}
                        onChange={(v) => setFieldValue('endMinute', v)}
                        options={minuteOptions}
                      />
                    </div>
                    <Button
                      label="Incluir"
                      type="button"
                      size="md"
                      onClick={() => handleAdd(values, resetForm)}
                    />
                  </div>
                </div>
              </div>

              {scheduleSetting.length > 0 && (
                <div
                  className="rounded-lg overflow-hidden"
                  style={{
                    border: `1px solid ${borderColor}`,
                    backgroundColor: errorValidation ? '#fef2f2' : 'transparent'
                  }}
                >
                  <div
                    className="grid grid-cols-12 px-3 py-2 text-xs font-semibold uppercase"
                    style={{ color: theme.text.opacity }}
                  >
                    <div className="col-span-5">Início</div>
                    <div className="col-span-5">Fim</div>
                    <div className="col-span-2" />
                  </div>
                  {scheduleSetting.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 px-3 py-2 items-center text-sm"
                      style={{
                        borderTopWidth: 1,
                        borderTopColor: theme.border.secondary,
                        color: theme.text.primary
                      }}
                    >
                      <div className="col-span-5">
                        <div>
                          {item.allDays
                            ? 'Todos os dias'
                            : formatDateDisplay(item.start)}
                        </div>
                        <div
                          className="text-xs"
                          style={{ color: theme.text.opacity }}
                        >
                          {formatTimeDisplay(item.start)}
                        </div>
                      </div>
                      <div className="col-span-5">
                        <div>
                          {item.allDays
                            ? 'Todos os dias'
                            : formatDateDisplay(item.end)}
                        </div>
                        <div
                          className="text-xs"
                          style={{ color: theme.text.opacity }}
                        >
                          {formatTimeDisplay(item.end)}
                        </div>
                      </div>
                      <div className="col-span-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setDeleteIndex(idx)}
                          className="p-1 rounded text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                          title="Excluir período"
                        >
                          <IconTrash size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {errorValidation && (
              <span className="mt-1 text-xs text-red-500">
                É obrigatório incluir ao menos um período de operação
              </span>
            )}
          </Form>
        )}
      </Formik>

      <Modal
        open={deleteIndex !== null}
        title="Excluir período de operação"
        text="Confirma a exclusão do período de operação?"
        confirmText="Excluir"
        onClose={() => setDeleteIndex(null)}
        onConfirm={confirmDelete}
      />
    </>
  )
}

export { ScheduleSetting }
