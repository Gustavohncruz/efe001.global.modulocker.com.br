import { useState } from 'react'
import { IconEye, IconEyeOff } from '@tabler/icons-react'

const DeliveryPassword = ({ password }: { password?: string }) => {
  const [visible, setVisible] = useState(false)

  if (!password) return <span>Não definida</span>

  return (
    <span className="inline-flex items-center gap-1">
      {visible ? password : '*****'}
      <span
        className="cursor-pointer"
        onClick={() => setVisible((prev) => !prev)}
      >
        {visible ? <IconEyeOff size={16} /> : <IconEye size={16} />}
      </span>
    </span>
  )
}

export { DeliveryPassword }
