import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common'
import { CreateCommonAreaDto } from './dto/create-common-area.dto'
import { UpdateCommonAreaDto } from './dto/update-common-area.dto'
import { PrismaService } from 'src/prisma/prisma.service'
import { PrismaClientKnownRequestError } from 'generated/prisma/internal/prismaNamespace'
import { FilesService } from 'src/files/files.service'

@Injectable()
export class CommonAreasService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly filesService: FilesService
  ) {}

  async create(
    createCommonAreaDto: CreateCommonAreaDto,
    images: Express.Multer.File[]
  ) {
    const { openTime, closeTime, ...commonAreaData } = createCommonAreaDto

    const openTimeDate = new Date(`1970-01-01T${openTime}Z`)
    const closeTimeDate = new Date(`1970-01-01T${closeTime}Z`)

    const uploadedImages = await this.filesService.uploadImages(
      images,
      'common-areas'
    )

    try {
      return await this.prismaService.commonArea.create({
        data: {
          ...commonAreaData,
          openTime: openTimeDate,
          closeTime: closeTimeDate,
          ...(uploadedImages.length > 0 && {
            images: {
              createMany: {
                data: uploadedImages.map(img => ({
                  url: img.url,
                  publicId: img.publicId,
                })),
              },
            },
          }),
        },
        include: {
          images: {
            where: { deletedAt: null },
            select: { id: true, url: true, publicId: true },
          },
        },
      })
    } catch (error) {
      await this.filesService.deleteImages(
        uploadedImages.map(img => img.publicId)
      )
      throw new InternalServerErrorException('Error creating common area')
    }
  }

  async findAllByBuildingId(buildingId: number) {
    return await this.prismaService.commonArea.findMany({
      where: { buildingId, deletedAt: null },
      orderBy: {
        id: 'desc',
      },
      // include: {
      //   images: {
      //     where: { deletedAt: null },
      //     select: { id: true, url: true, publicId: true },
      //   },
      // },
    })
  }

  async findOne(id: number) {
    return await this.prismaService.commonArea.findUnique({
      where: { id, deletedAt: null },
      // include: {
      //   images: {
      //     where: { deletedAt: null },
      //     select: { id: true, url: true, publicId: true },
      //   },
      // },
    })
  }

  async update(
    commonAreaId: number,
    updateCommonAreaDto: UpdateCommonAreaDto,
    images: Express.Multer.File[] = []
  ) {
    const existing = await this.prismaService.commonArea.findUnique({
      where: { id: commonAreaId, deletedAt: null },
      include: {
        images: { where: { deletedAt: null }, select: { id: true } },
      },
    })

    if (!existing) {
      throw new NotFoundException(
        `Common area with id ${commonAreaId} was not found`
      )
    }

    const currentCount = existing.images.length
    if (currentCount + images.length > 5) {
      throw new BadRequestException(
        `Cannot add ${images.length} image(s): maximum is 5 (${currentCount} already)`
      )
    }

    const { openTime, closeTime, ...commonAreaData } = updateCommonAreaDto

    const uploadedImages = await this.filesService.uploadImages(
      images,
      'common-areas'
    )

    try {
      return await this.prismaService.commonArea.update({
        where: { id: commonAreaId },
        data: {
          ...commonAreaData,
          ...(openTime !== undefined && {
            openTime: new Date(`1970-01-01T${openTime}Z`),
          }),
          ...(closeTime !== undefined && {
            closeTime: new Date(`1970-01-01T${closeTime}Z`),
          }),
          ...(uploadedImages.length > 0 && {
            images: {
              createMany: {
                data: uploadedImages.map(img => ({
                  url: img.url,
                  publicId: img.publicId,
                })),
              },
            },
          }),
        },
        include: {
          images: {
            where: { deletedAt: null },
            select: { id: true, url: true, publicId: true },
          },
        },
      })
    } catch (error) {
      await this.filesService.deleteImages(
        uploadedImages.map(img => img.publicId)
      )

      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(
            `Common area with id ${commonAreaId} not found`
          )
        }
      }

      throw new InternalServerErrorException('Error updating common area')
    }
  }

  async remove(commonAreaId: number) {
    await this.findOne(commonAreaId)

    try {
      return await this.prismaService.commonArea.update({
        where: { id: commonAreaId },
        data: { deletedAt: new Date() },
      })
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(
            `Common area with id ${commonAreaId} not found`
          )
        }

        throw new InternalServerErrorException('Error deleting common area')
      }
    }
  }
}
