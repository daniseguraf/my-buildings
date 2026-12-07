import { Injectable, InternalServerErrorException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { v2 as cloudinary } from 'cloudinary'
import { Readable } from 'node:stream'

export type UploadedImage = {
  url: string
  publicId: string
}

@Injectable()
export class FilesService {
  constructor(configService: ConfigService) {
    cloudinary.config({
      cloud_name: configService.getOrThrow<string>('cloudinaryCloudName'),
      api_key: configService.getOrThrow<string>('cloudinaryApiKey'),
      api_secret: configService.getOrThrow<string>('cloudinaryApiSecret'),
    })
  }

  async uploadImage(
    file: Express.Multer.File,
    folder: string
  ): Promise<UploadedImage> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          allowed_formats: ['jpg', 'png', 'webp'],
        },
        (error, result) => {
          if (error || !result) {
            reject(new InternalServerErrorException('Image upload failed'))
            return
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          })
        }
      )

      Readable.from(file.buffer).pipe(stream)
    })
  }

  async uploadImages(
    files: Express.Multer.File[],
    folder: string
  ): Promise<UploadedImage[]> {
    if (files.length === 0) return []

    const results = await Promise.allSettled(
      files.map(file => this.uploadImage(file, folder))
    )

    const uploaded = results.flatMap(result =>
      result.status === 'fulfilled' ? [result.value] : []
    )

    const failed = results.some(result => result.status === 'rejected')

    if (failed) {
      await this.deleteImages(uploaded.map(image => image.publicId))
      throw new InternalServerErrorException('Image upload failed')
    }

    return uploaded
  }

  async deleteImages(publicIds: string[]): Promise<void> {
    if (publicIds.length === 0) return

    try {
      await cloudinary.api.delete_resources(publicIds)
    } catch (error) {
      console.error('Failed to delete Cloudinary images', publicIds, error)
    }
  }
}
