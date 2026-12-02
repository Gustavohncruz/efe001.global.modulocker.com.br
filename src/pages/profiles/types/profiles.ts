/* eslint-disable @typescript-eslint/no-empty-object-type */
import type { IPagesResponse } from './pages'

export interface IProfilesResponse {
  id: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
  type: string
}

export interface IProfilePage extends IPagesResponse {}
