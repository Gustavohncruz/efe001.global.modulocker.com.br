import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

const { validation } = MESSAGES

export const transferDevicesSchema = Yup.object().shape({
  currentOwnerId: Yup.string().required(validation.required),
  newOwnerId: Yup.string()
    .required(validation.required)
    .notOneOf(
      [Yup.ref('currentOwnerId')],
      'Selecione um administrador diferente do atual'
    )
})
