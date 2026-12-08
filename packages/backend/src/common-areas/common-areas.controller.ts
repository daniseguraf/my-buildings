import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFiles,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common'
import { CommonAreasService } from './common-areas.service'
import { CreateCommonAreaDto } from './dto/create-common-area.dto'
import { UpdateCommonAreaDto } from './dto/update-common-area.dto'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { UserRole } from 'generated/prisma/enums'
import { ApiBody, ApiConsumes } from '@nestjs/swagger'
import { FilesInterceptor } from '@nestjs/platform-express'
import { ParseCommonAreaBodyInterceptor } from 'src/common-areas/interceptors/parse-common-area-body.interceptor'
import { ParseCommonAreaUpdateBodyInterceptor } from 'src/common-areas/interceptors/parse-common-area-update-body.interceptor'

@Auth(UserRole.MANAGER)
@Controller('common-areas')
export class CommonAreasController {
  constructor(private readonly commonAreasService: CommonAreasService) {}

  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['commonArea'],
      properties: {
        commonArea: { type: 'string' },
        images: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          maxItems: 5,
        },
      },
    },
  })
  @UseInterceptors(
    FilesInterceptor('images', 5),
    ParseCommonAreaBodyInterceptor
  )
  create(
    @Body() createCommonAreaDto: CreateCommonAreaDto,
    @UploadedFiles(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 4 }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
        ],
      })
    )
    images: Express.Multer.File[] = []
  ) {
    return this.commonAreasService.create(createCommonAreaDto, images)
  }

  @Get('building/:buildingId')
  findAllByBuildingId(@Param('buildingId') buildingId: string) {
    return this.commonAreasService.findAllByBuildingId(Number(buildingId))
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.commonAreasService.findOne(Number(id))
  }

  @Patch(':commonAreaId')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        commonArea: {
          type: 'string',
          description: 'Partial common area JSON',
        },
        images: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          maxItems: 5,
        },
      },
    },
  })
  @UseInterceptors(
    FilesInterceptor('images', 5),
    ParseCommonAreaUpdateBodyInterceptor
  )
  update(
    @Param('commonAreaId') commonAreaId: string,
    @Body() updateCommonAreaDto: UpdateCommonAreaDto,
    @UploadedFiles(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 4 }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
        ],
      })
    )
    images: Express.Multer.File[] = []
  ) {
    return this.commonAreasService.update(
      Number(commonAreaId),
      updateCommonAreaDto,
      images
    )
  }

  @Delete(':commonAreaId')
  remove(@Param('commonAreaId') commonAreaId: string) {
    return this.commonAreasService.remove(Number(commonAreaId))
  }
}
