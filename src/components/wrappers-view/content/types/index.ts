import type { JSX } from 'react'
import type { BadgeSource } from '@/hooks/useNavigationList'

export interface NavList {
  name: string
  path: string
  Icon?: JSX.Element
  badgeSource?: BadgeSource
  children?: NavList[]
}