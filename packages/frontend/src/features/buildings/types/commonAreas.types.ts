import type { components } from '@my-buildings/shared/index'

export type CreateCommonAreaDto = components['schemas']['CreateCommonAreaDto']
export type UpdateCommonAreaDto = components['schemas']['UpdateCommonAreaDto']

export type CreateCommonAreaPayload = CreateCommonAreaDto & {
  uploadedImages?: File[]
}

export type UpdateCommonAreaPayload = UpdateCommonAreaDto & {
  uploadedImages?: File[]
}
