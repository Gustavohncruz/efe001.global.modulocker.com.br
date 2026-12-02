import type { FC } from 'react'
import { IconLogout } from '@tabler/icons-react'
import { Button } from '@/components/form'
import { RESIDENT_REGISTER_TEXTS as T } from '../constants/texts'

const SessionActions: FC = () => (
  <Button
    label={T.sessionActions.exit}
    variant="outline"
    fullWidth
    icon={<IconLogout size={18} className="-scale-x-100" />}
    iconPosition="left"
    onClick={() => window.close()}
  />
)

export { SessionActions }
