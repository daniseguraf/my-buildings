import { useBuildings } from '@features/buildings/hooks/queries/buildings/useBuildings'
import {
  ActionIcon,
  Avatar,
  Badge,
  Button,
  Container,
  Group,
  Pagination,
  Paper,
  Table,
  Text,
  Title,
} from '@mantine/core'
import { Link, useSearchParams } from 'react-router'
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus'
import { useDisclosure } from '@mantine/hooks'
import { EyeIcon } from '@phosphor-icons/react/dist/csr/Eye'
import { TrashIcon } from '@phosphor-icons/react/dist/ssr/Trash'
import { useDeleteBuilding } from '@features/buildings/hooks/mutations/buildings/useDeleteBuilding'
import { lazy, Suspense, useState } from 'react'
import { TableSkeleton } from '@features/buildings/components/TableSkeleton'
import { BuildingsEmptyState } from '@features/buildings/components/BuildingsEmptyState'
import { useQueryClient } from '@tanstack/react-query'
import { buildingsService } from '@features/buildings/services/buildings.service'

const BuildingForm = lazy(async () => {
  const { BuildingForm } = await import(
    /* webpackChunkName: "building-form" */
    '@features/buildings/components/BuildingForm/BuildingForm'
  )

  return { default: BuildingForm }
})

const Modal = lazy(async () => {
  const { Modal } = await import('@mantine/core')
  return { default: Modal }
})

export const BuildingsListPage = () => {
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get('page')) || 1

  const { isPending, data: buildingsResponse } = useBuildings(page)

  const [opened, { open, close }] = useDisclosure(false)
  const [
    deleteModalOpened,
    { open: openDeleteModal, close: closeDeleteModal },
  ] = useDisclosure(false)
  const [buildingIdToDelete, setBuildingIdToDelete] = useState<number | null>(
    null
  )

  const { mutate: deleteBuilding, isPending: isDeletingBuilding } =
    useDeleteBuilding()

  const { data: buildings, pagination } = buildingsResponse ?? {}
  console.log('buildings', buildings)

  const isEmptyBuildings = buildings?.length === 0

  const handleOpenDeleteModal = (buildingId: number) => {
    setBuildingIdToDelete(buildingId)
    openDeleteModal()
  }

  const handleDeleteBuilding = () => {
    if (buildingIdToDelete) {
      deleteBuilding(buildingIdToDelete, {
        onSuccess: () => {
          closeDeleteModal()
          setBuildingIdToDelete(null)
        },
      })
    }
  }

  const handlePageChange = (page: number) => {
    setSearchParams({ page: page.toString() })
  }

  const prefetchBuilding = (selectedBuildingId: number) => {
    queryClient.prefetchQuery({
      queryKey: ['buildings', 'detail', selectedBuildingId],
      queryFn: () => buildingsService.getById(selectedBuildingId),
      staleTime: 1000 * 60 * 1, // 1 minute
    })
  }

  return (
    <>
      <Container size="xl">
        <Group justify="space-between" align="center" mb="md">
          <Title order={1} size="h2">
            Buildings List
          </Title>

          {!isEmptyBuildings && (
            <Button
              leftSection={<PlusIcon size={20} />}
              size="md"
              onClick={open}
            >
              Create new building
            </Button>
          )}
        </Group>

        <Paper>
          {isEmptyBuildings ? (
            <BuildingsEmptyState onCreateBuilding={open} />
          ) : (
            <Table.ScrollContainer minWidth={800}>
              <Table
                verticalSpacing="xs"
                highlightOnHover
                withTableBorder
                striped
                withColumnBorders
              >
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>ID</Table.Th>
                    <Table.Th>Building</Table.Th>
                    <Table.Th>Address</Table.Th>
                    <Table.Th>Manager</Table.Th>
                    <Table.Th>Type</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>

                {isPending ? (
                  <TableSkeleton />
                ) : (
                  <Table.Tbody>
                    {buildings?.map(
                      ({
                        id,
                        name,
                        address,
                        city,
                        manager,
                        floors,
                        propertyType,
                        district,
                        image,
                      }) => (
                        <Table.Tr
                          key={id}
                          onMouseEnter={() => prefetchBuilding(id)}
                        >
                          <Table.Td>
                            <Text size="sm">{id}</Text>
                          </Table.Td>

                          <Table.Td>
                            <Group>
                              <Avatar
                                radius="md"
                                name={name}
                                color="blue"
                                src={image?.url}
                                size="lg"
                              />
                              <div>
                                <Text>{name}</Text>
                                <Text size="sm" c="dimmed">
                                  {floors} floors
                                </Text>
                              </div>
                            </Group>
                          </Table.Td>

                          <Table.Td>
                            <Text size="sm" fw={500} lineClamp={2}>
                              {address}
                            </Text>
                            <Text size="sm" c="dimmed">
                              {district}, {city}
                            </Text>
                          </Table.Td>

                          <Table.Td>
                            <Text size="sm" fw={500} lineClamp={2}>
                              {manager?.firstName} {manager?.lastName}
                            </Text>
                            <Text size="sm" c="dimmed">
                              {manager?.email}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Badge color="blue">{propertyType}</Badge>
                          </Table.Td>

                          <Table.Td>
                            <Group gap="xs" justify="center">
                              <ActionIcon
                                variant="subtle"
                                component={Link}
                                to={`/buildings/${id}`}
                              >
                                <EyeIcon size={20} />
                              </ActionIcon>

                              <ActionIcon
                                variant="subtle"
                                onClick={() => handleOpenDeleteModal(id)}
                              >
                                <TrashIcon size={20} />
                              </ActionIcon>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      )
                    )}
                  </Table.Tbody>
                )}
              </Table>
            </Table.ScrollContainer>
          )}
        </Paper>

        <Group justify="center" py="md">
          <Pagination
            value={page}
            total={pagination?.totalPages ?? 0}
            onChange={handlePageChange}
          />
        </Group>
      </Container>

      <Suspense fallback={null}>
        <BuildingForm opened={opened} onClose={close} />
      </Suspense>

      <Suspense fallback={null}>
        <Modal
          title="Delete this building?"
          opened={deleteModalOpened}
          onClose={closeDeleteModal}
        >
          Are you sure you want to delete this building? This action cannot be
          undone.
          <Group mt="lg" justify="flex-end">
            <Button
              onClick={closeDeleteModal}
              variant="default"
              disabled={isDeletingBuilding}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteBuilding}
              color="red"
              loading={isDeletingBuilding}
            >
              Delete
            </Button>
          </Group>
        </Modal>
      </Suspense>
    </>
  )
}
