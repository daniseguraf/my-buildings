import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  BadRequestException,
  Query,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  UploadedFiles,
} from '@nestjs/common'
import { BuildingsService } from './buildings.service'
import { CreateBuildingDto } from './dto/create-building.dto'
import { UpdateBuildingDto } from './dto/update-building.dto'
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger'
import { Building } from 'src/buildings/entities/building.entity'
import {
  ApiDeleteOperation,
  ApiFindAllOperation,
  ApiFindOneOperation,
  ApiUpdateOperation,
} from 'src/common/decorators/api-responses.decorator'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { UserRole } from 'generated/prisma/client'
import { GetUser } from 'src/common/decorators/get-user.decorator'
import { PaginationDto } from 'src/common/dtos/pagination.dto'
import { FilesInterceptor } from '@nestjs/platform-express'
import { ParseBuildingBodyInterceptor } from 'src/buildings/interceptors/parse-building-body.interceptor'

@ApiTags('Buildings')
@Controller('buildings')
export class BuildingsController {
  constructor(private readonly buildingsService: BuildingsService) {}

  @Post()
  @Auth(UserRole.ADMIN, UserRole.MANAGER)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['building'],
      properties: {
        building: { type: 'string' },
        images: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  @UseInterceptors(FilesInterceptor('images', 3), ParseBuildingBodyInterceptor)
  create(
    @Body() createBuildingDto: CreateBuildingDto,
    @UploadedFiles(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 4 }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png)$/ }),
        ],
      })
    )
    files: Express.Multer.File[] = [],
    @GetUser('id') userId: number
  ) {
    return this.buildingsService.create(createBuildingDto, files, userId)
  }

  @Get()
  @Auth(UserRole.ADMIN, UserRole.MANAGER)
  @ApiFindAllOperation('Get all buildings', 'buildings', Building)
  findAll(
    @GetUser('id') userId: number,
    @GetUser('role') role: UserRole,
    @Query() paginationDto: PaginationDto
  ) {
    return this.buildingsService.findAll(userId, role, paginationDto)
  }

  @Get(':id')
  @Auth(UserRole.ADMIN, UserRole.MANAGER)
  @ApiFindOneOperation('Get a building by id', 'building', Building)
  findOne(@Param('id', ParseIntPipe) id: number) {
    if (id <= 0) {
      throw new BadRequestException('ID must be a positive number')
    }

    return this.buildingsService.findOne(id)
  }

  @Patch(':id')
  @Auth(UserRole.ADMIN, UserRole.MANAGER)
  @ApiUpdateOperation('Update a building by id', 'building', Building)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBuildingDto: UpdateBuildingDto
  ) {
    return this.buildingsService.update(id, updateBuildingDto)
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN)
  @ApiDeleteOperation('Delete a building by id', 'building', Building)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.buildingsService.remove(id)
  }

  @Patch(':id/restore')
  @Auth(UserRole.ADMIN)
  @ApiUpdateOperation('Restore a deleted building', 'building', Building)
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.buildingsService.restore(id)
  }
}
