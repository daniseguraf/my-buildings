import { api } from '@lib/axios'
import type { Building, User } from '@my-buildings/shared'
import type {
  CreateBuildingPayload,
  UpdateBuildingPayload,
} from '@features/buildings/types/building.types'

// TODO: Move to shared package
export type Pagination = {
  totalPages: number
  currentPage: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

// TODO: Move to shared package
export type FindAllBuildingsResponse = {
  data: (Pick<
    Building,
    | 'id'
    | 'name'
    | 'propertyType'
    | 'address'
    | 'district'
    | 'city'
    | 'floors'
    | 'isActive'
    | 'managerId'
    | 'image'
  > & {
    manager: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>
  })[]
  pagination: Pagination
}

const buildFormData = (
  building: Record<string, unknown>,
  image?: File | null
): FormData => {
  const formData = new FormData()
  formData.append('building', JSON.stringify(building))
  if (image) {
    formData.append('image', image)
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

export const buildingsService = {
  getAll: async (page: number): Promise<FindAllBuildingsResponse> => {
    // await sleep(3000)
    const { data } = await api.get<FindAllBuildingsResponse>('/buildings', {
      params: {
        page,
      },
    })

    return data
  },

  getById: async (id: number): Promise<Building> => {
    // await sleep(3000)
    const { data } = await api.get<Building>(`/buildings/${id}`)

    return data
  },

  create: async (payload: CreateBuildingPayload): Promise<Building> => {
    const { image, ...building } = payload

    const formData = buildFormData(building, image)

    const { data } = await api.post<Building>(
      '/buildings',
      formData,
      multipartConfig
    )

    return data
  },

  update: async (
    id: number,
    payload: UpdateBuildingPayload
  ): Promise<Building> => {
    const { image, ...building } = payload

    const hasScalarChanges = Object.keys(building).length > 0
    const hasImage = image instanceof File
    if (!hasScalarChanges && !hasImage) {
      return buildingsService.getById(id)
    }
    const formData = buildFormData(
      hasScalarChanges ? building : {},
      image ?? undefined
    )

    const { data } = await api.patch<Building>(
      `/buildings/${id}`,
      formData,
      multipartConfig
    )
    return data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/buildings/${id}`)
  },
}
