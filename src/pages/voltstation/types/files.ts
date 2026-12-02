export interface IVoltsFileMetadata {
  size: number
  encoding: string
  thumbnail: string
  description: string
  originalName: string
}

export interface IVoltsFileOwner {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  name: string
  phone: string
  userId: string
}

export interface IVoltsFileResponse {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  file: string
  metadata: IVoltsFileMetadata
  description: string
  uploadedAt: string
  owner: IVoltsFileOwner
}

export interface IVoltsFileEdit {
  mediaId: string
  description: string
}

export interface IVoltsFileUploadFormValues {
  ownerId?: string
  file: string
  description: string
}

export interface IVoltsFileEditFormValues {
  mediaId: string
  description: string
}
