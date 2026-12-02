import * as Yup from 'yup'
import dayjs from 'dayjs'
import { MESSAGES } from '@/constants/messages'
import { PlatformMigrationMode } from '../../types'

export const platformMigrationFormValidationSchema = Yup.object().shape({
  description: Yup.string()
    .trim()
    .max(1000, 'O campo deve ter menos que 1000 caracteres')
    .required(MESSAGES.validation.required),
  evoArtifactId: Yup.string().required(MESSAGES.validation.required),
  devices: Yup.array()
    .of(
      Yup.object().shape({
        serialNumber: Yup.string().trim().required(MESSAGES.validation.required)
      })
    )
    .min(1, 'Selecione ao menos um dispositivo')
    .required('Selecione ao menos um dispositivo')
    // Mesmo padrão de irmãos que o `initAt` usa com `scheduleMode`: no modo de
    // mesmo serial o destino nem chega a existir no payload, então só aqui ele
    // vira obrigatório.
    .when('migrationMode', {
      is: PlatformMigrationMode.newSerial,
      then: (schema) =>
        schema
          .of(
            Yup.object().shape({
              serialNumber: Yup.string()
                .trim()
                .required(MESSAGES.validation.required),
              targetSerialNumber: Yup.string()
                .trim()
                .required('Escolha o dispositivo de destino')
                .notOneOf(
                  [Yup.ref('serialNumber')],
                  'O destino deve ser diferente da origem'
                )
            })
          )
          // Dois itens com o mesmo destino disputariam a mesma identidade no ews008.
          .test(
            'destinos-unicos',
            'Cada destino só pode ser usado uma vez',
            (devices) => {
              const targets = (devices ?? [])
                .map((device) => (device?.targetSerialNumber ?? '').trim())
                .filter(Boolean)

              return new Set(targets).size === targets.length
            }
          )
    }),
  // Só cobra data quando o operador escolhe agendar; no modo imediato o backend
  // agenda sozinho para agora + uma folga curta.
  initAt: Yup.string()
    .nullable()
    .when('scheduleMode', {
      is: 'scheduled',
      then: (schema) =>
        schema
          .required(MESSAGES.validation.required)
          .test('is-future', 'A data deve ser no futuro', (value) =>
            Boolean(value && dayjs(value).isAfter(dayjs()))
          )
    })
})
