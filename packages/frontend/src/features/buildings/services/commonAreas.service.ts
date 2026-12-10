import type {
  CreateCommonAreaPayload,
  UpdateCommonAreaPayload,
} from '@features/buildings/types/commonAreas.types'
import { api } from '@lib/axios'
import type { CommonArea } from '@my-buildings/shared/index'

const buildCommonAreaFormData = (
  commonArea: Record<string, unknown>,
  images: File[] = []
): FormData => {
  const formData = new FormData()
  formData.append('commonArea', JSON.stringify(commonArea))
  for (const file of images) {
    formData.append('images', file)
  }
  return formData
}
const multipartConfig = {
  timeout: 30_000,
  transformRequest: (
    payload: unknown,
    headers: { setContentType: (v: false) => void }
  ) => {
    if (payload instanceof FormData) {
      headers.setContentType(false)
      return payload
    }
    return payload
  },
} as const

export const commonAreasService = {
  create: async (
    createPayload: CreateCommonAreaPayload
  ): Promise<CommonArea> => {
    const { uploadedImages, ...commonArea } = createPayload

    const formData = buildCommonAreaFormData(commonArea, uploadedImages ?? [])

    const response = await api.post('/common-areas', formData, multipartConfig)

    return response.data
  },

  update: async (
    commonAreaId: number,
    updatePayload: UpdateCommonAreaPayload
  ): Promise<CommonArea> => {
    const { uploadedImages, ...commonArea } = updatePayload

    const formData = buildCommonAreaFormData(commonArea, uploadedImages ?? [])

    const response = await api.patch(
      `/common-areas/${commonAreaId}`,
      formData,
      multipartConfig
    )

    return response.data
  },

  delete: async (commonAreaId: number): Promise<CommonArea> => {
    const response = await api.delete(`/common-areas/${commonAreaId}`)

    return response.data.buildingId
  },
}
