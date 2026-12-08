import type { LightboxSlideData } from '@mantine/lightbox'
import type { CommonArea } from '@my-buildings/shared/index'

export type CommonAreaCardProps = Omit<
  CommonArea,
  'buildingId' | 'updatedAt' | 'deletedAt' | 'createdAt' | 'images'
> & {
  onDelete?: () => void
  onEdit?: () => void
  withActions?: boolean
  images?: LightboxSlideData[]
}
