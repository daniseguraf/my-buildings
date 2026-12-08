import { buildingsService } from '@features/buildings/services/buildings.service'
import type { UpdateBuildingPayload } from '@features/buildings/types/building.types'
import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'

type UpdateBuildingParams = {
  id: number
  payload: UpdateBuildingPayload
}

export const useUpdateBuilding = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: UpdateBuildingParams) => {
      return buildingsService.update(id, payload)
    },
    mutationKey: ['buildings', 'update'],
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({
        queryKey: ['buildings', 'detail', id],
      })
      queryClient.invalidateQueries({ queryKey: ['buildings', 'list'] })

      notifications.show({
        message: 'Building updated successfully',
        color: 'green',
      })
    },
    onError: error => {
      notifications.show({
        title: 'Error updating building',
        message: error.message,
        color: 'red',
      })
    },
  })
}
