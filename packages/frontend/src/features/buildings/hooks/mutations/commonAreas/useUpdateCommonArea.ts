import { commonAreasService } from '@features/buildings/services/commonAreas.service'
import type { UpdateCommonAreaPayload } from '@features/buildings/types/commonAreas.types'
import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'

type UpdateCommonAreaParams = {
  commonAreaId: number
  updatePayload: UpdateCommonAreaPayload
}

export const useUpdateCommonArea = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ commonAreaId, updatePayload }: UpdateCommonAreaParams) => {
      return commonAreasService.update(commonAreaId, updatePayload)
    },
    mutationKey: ['commonAreas', 'update'],
    onSuccess: data => {
      queryClient.invalidateQueries({
        queryKey: ['buildings', 'detail', data.buildingId],
      })

      notifications.show({
        message: 'Common area updated successfully',
        color: 'green',
      })
    },
    onError: error => {
      notifications.show({
        title: 'Error updating common area',
        message: error.message,
        color: 'red',
      })
    },
  })
}
