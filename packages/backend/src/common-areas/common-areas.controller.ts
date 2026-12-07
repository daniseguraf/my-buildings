import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common'
import { CommonAreasService } from './common-areas.service'
import { CreateCommonAreaDto } from './dto/create-common-area.dto'
import { UpdateCommonAreaDto } from './dto/update-common-area.dto'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { UserRole } from 'generated/prisma/enums'
import { ApiBody, ApiConsumes } from '@nestjs/swagger'
import { FilesInterceptor } from '@nestjs/platform-express'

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
        images: { type: 'array', items: { type: 'string', format: 'binary' } },
      },
    },
  })
  @UseInterceptors(
    FilesInterceptor('images', 3),
    ParseCommonAreaBodyInterceptor
  )
  create(@Body() createCommonAreaDto: CreateCommonAreaDto) {
    return this.commonAreasService.create(createCommonAreaDto)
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
  update(
    @Param('commonAreaId') commonAreaId: string,
    @Body() updateCommonAreaDto: UpdateCommonAreaDto
  ) {
    return this.commonAreasService.update(
      Number(commonAreaId),
      updateCommonAreaDto
    )
  }

  @Delete(':commonAreaId')
  remove(@Param('commonAreaId') commonAreaId: string) {
    return this.commonAreasService.remove(Number(commonAreaId))
  }
}
