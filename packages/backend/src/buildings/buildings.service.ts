import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common'
import { CreateBuildingDto } from './dto/create-building.dto'
import { UpdateBuildingDto } from './dto/update-building.dto'
import { PrismaService } from '../prisma/prisma.service'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client'
import { UserRole } from 'generated/prisma/enums'
import { PaginationDto } from 'src/common/dtos/pagination.dto'
import { FindAllBuildingsResponse } from 'src/common/types/buildings-response.types'

@Injectable()
export class BuildingsService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(createBuildingDto: CreateBuildingDto, userId: number) {
    try {
      return await this.prismaService.building.create({
        data: {
          ...createBuildingDto,
          managerId: userId,
          images: {
            createMany: {
              data:
                createBuildingDto.images?.map(image => ({ url: image })) ?? [],
            },
          },
        },
        include: this.setImages(),
      })
    } catch (error) {
      console.log(error)
      if (error instanceof PrismaClientKnownRequestError) {
        // P2002: Unique constraint violation
        if (error.code === 'P2002') {
          throw new ConflictException('Building with that email already exists')
        }

        // P2003: Foreign key constraint violation
        if (error.code === 'P2003') {
          throw new NotFoundException('User not found')
        }
      }

      throw new InternalServerErrorException('Error creating building')
    }
  }

  async findAll(
    userId: number,
    role: UserRole,
    paginationDto: PaginationDto
  ): Promise<FindAllBuildingsResponse> {
    const { page = 1, limit = 10 } = paginationDto

    const currentPage = page < 1 ? 1 : page

    const skip = (currentPage - 1) * limit

    const where = {
      deletedAt: null,
      managerId: role === UserRole.ADMIN ? undefined : userId,
    }

    const buildings = await this.prismaService.building.findMany({
      where,
      omit: {
        ...this.removeDateFields(),
        amenities: true,
        description: true,
        phoneNumber: true,
        email: true,
        postalCode: true,
        yearBuilt: true,
        province: true,
      },
      include: { ...this.setManager(), ...this.setImages() },
      orderBy: {
        id: 'desc',
      },
      take: Number(limit),
      skip,
    })

    const totalBuildings =
      (await this.prismaService.building.count({ where })) ?? 0

    const totalPages = Math.ceil(totalBuildings / limit)

    return {
      data: buildings,
      pagination: {
        totalPages,
        currentPage,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    }
  }

  async findOne(id: number) {
    const building = await this.prismaService.building.findUnique({
      where: { id },
      omit: {
        deletedAt: true,
      },
      include: {
        ...this.setManager(),
        ...this.setImages(),
        commonAreas: {
          where: { deletedAt: null },
          omit: this.removeDateFields(),
          orderBy: {
            id: 'desc',
          },
        },
      },
    })

    if (!building) {
      throw new NotFoundException(`Building with id ${id} was not found`)
    }

    return building
  }

  async update(id: number, updateBuildingDto: UpdateBuildingDto) {
    await this.findOne(id)

    const { images, ...buildingData } = updateBuildingDto

    try {
      if (images === undefined) {
        return await this.prismaService.building.update({
          where: { id },
          data: buildingData,
          omit: this.removeDateFields(),
          include: this.setImages(),
        })
      }

      return await this.prismaService.$transaction(async tx => {
        const imagesPayload = {
          deleteMany: { deletedAt: null },
          ...(images.length > 0 && {
            create: images.map(url => ({ url })),
          }),
        }
        return tx.building.update({
          where: { id },
          data: {
            ...buildingData,
            images: imagesPayload,
          },
          omit: this.removeDateFields(),
          include: this.setImages(),
        })
      })
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Ya existe un edificio con ese email')
        }

        if (error.code === 'P2025') {
          throw new NotFoundException(`Edificio con id ${id} no encontrado`)
        }

        throw new InternalServerErrorException('Error updating building')
      }
    }
  }

  async remove(id: number) {
    await this.findOne(id)

    try {
      return await this.prismaService.building.update({
        where: { id },
        data: { deletedAt: new Date() },
      })
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`Building with id ${id} not found`)
        }

        throw new InternalServerErrorException('Error deleting building')
      }
    }
  }

  async restore(id: number) {
    const building = await this.prismaService.building.findUnique({
      where: { id },
    })

    if (!building) {
      throw new NotFoundException(`Building with id ${id} not found`)
    }

    if (!building.deletedAt) {
      throw new ConflictException('Building is not deleted')
    }

    try {
      return await this.prismaService.building.update({
        where: { id },
        data: { deletedAt: null },
        omit: this.removeDateFields(),
        include: this.setManager(),
      })
    } catch (error) {
      throw new InternalServerErrorException('Error restoring building')
    }
  }

  private setManager() {
    return {
      manager: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    }
  }

  private removeDateFields() {
    return {
      createdAt: true,
      updatedAt: true,
      deletedAt: true,
    }
  }

  private setImages() {
    return {
      images: {
        where: { deletedAt: null },
        select: { id: true, url: true, publicId: true },
      },
    }
  }
}
