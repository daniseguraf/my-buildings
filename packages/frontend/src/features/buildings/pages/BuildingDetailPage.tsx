import { useParams, useNavigate } from 'react-router'
import {
  Container,
  Button,
  Group,
  Text,
  Grid,
  Tabs,
  ThemeIcon,
  Card,
  Title,
  List,
  Alert,
} from '@mantine/core'
import {
  BuildingOfficeIcon,
  CaretDoubleLeftIcon,
  CheckIcon,
  PencilIcon,
  HouseIcon,
  InfoIcon,
} from '@phosphor-icons/react'

import { useBuilding } from '@features/buildings/hooks/queries/buildings/useBuilding'
import { BuildingForm } from '@features/buildings/components/BuildingForm/BuildingForm'

import { useDisclosure } from '@mantine/hooks'
import { amenitiesDictionary } from '@utils/amenities.dictionary'
import { CommonAreas } from '@features/buildings/components/CommonAreas/CommonAreas'
import { GeneralInformation } from '@features/buildings/components/GeneralInformation/GeneralInformation'
import { BuildingCardInfo } from '@components/BuildingCardInfo/BuildingCardInfo'
import { NoElementsAvailable } from '@components/NoElementsAvailable'
import { BuildingDetailPageSkeleton } from '@features/buildings/components/BuildingDetailPageSkeleton'

export const BuildingDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [opened, { open, close }] = useDisclosure(false)

  const formattedId = Number(id)
  const isValidId = !isNaN(formattedId) && formattedId > 0

  const { isPending, data: building } = useBuilding(
    isValidId ? formattedId : -1
  )

  if (isPending) return <BuildingDetailPageSkeleton />

  if (!building) {
    return (
      <Alert icon={<InfoIcon size={20} />} color="yellow" radius="md">
        <Text size="sm" mb="sm">
          The building you are looking for is not available
        </Text>
        <Button onClick={() => navigate('/')}>Back to buildings</Button>
      </Alert>
    )
  }

  const {
    id: buildingId,
    name,
    propertyType,
    isActive,
    address,
    district,
    city,
    province,
    description,
    floors,
    yearBuilt,
    manager,
    amenities = [],
    commonAreas = [],
    phoneNumber,
    email,
    image,
  } = building

  const isAmenitiesEmpty = amenities.length === 0

  return (
    <>
      <Container size="xl">
        <Group justify="space-between" mb="xl">
          <Button
            variant="light"
            leftSection={<CaretDoubleLeftIcon size={20} />}
            onClick={() => navigate('/')}
          >
            Back to list
          </Button>
          <Button leftSection={<PencilIcon size={20} />} onClick={open}>
            Edit Building
          </Button>
        </Group>

        <BuildingCardInfo
          id={buildingId}
          propertyType={propertyType}
          isActive={isActive}
          name={name}
          address={address}
          district={district}
          city={city}
          province={province}
          description={description}
          imageUrl={image?.url ?? ''}
        />

        {/* Tabs */}
        <Tabs defaultValue="commonAreas" variant="outline">
          <Tabs.List mb="xl">
            <Tabs.Tab value="commonAreas" leftSection={<HouseIcon size={18} />}>
              Common Areas
            </Tabs.Tab>

            <Tabs.Tab value="amenities" leftSection={<CheckIcon size={18} />}>
              Amenities
            </Tabs.Tab>

            <Tabs.Tab
              value="general"
              leftSection={<BuildingOfficeIcon size={18} />}
            >
              General Information
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="commonAreas">
            <CommonAreas commonAreas={commonAreas} />
          </Tabs.Panel>

          <Tabs.Panel value="amenities">
            {isAmenitiesEmpty ? (
              <NoElementsAvailable message="No amenities available for this building." />
            ) : (
              <Grid>
                <Grid.Col span={{ base: 12, md: 6 }}>
                  <Card shadow="sm" padding="lg" radius="md" withBorder>
                    <Title order={3} mb="lg">
                      Available Amenities
                    </Title>
                    {amenities?.length > 0 && (
                      <>
                        <List
                          spacing="md"
                          icon={
                            <ThemeIcon color="teal" size={24} radius="xl">
                              <CheckIcon size={16} />
                            </ThemeIcon>
                          }
                        >
                          {amenities.map(amenity => (
                            <List.Item key={amenity}>
                              <Text>{amenitiesDictionary[amenity]}</Text>
                            </List.Item>
                          ))}
                        </List>
                      </>
                    )}
                  </Card>
                </Grid.Col>
              </Grid>
            )}
          </Tabs.Panel>

          <Tabs.Panel value="general">
            <GeneralInformation
              floors={floors}
              yearBuilt={yearBuilt}
              manager={manager}
              phoneNumber={phoneNumber}
              email={email}
            />
          </Tabs.Panel>
        </Tabs>
      </Container>

      <BuildingForm
        opened={opened}
        onClose={close}
        building={building}
        isEdit
      />
    </>
  )
}
