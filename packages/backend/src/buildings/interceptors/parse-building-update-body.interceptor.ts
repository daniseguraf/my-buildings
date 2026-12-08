import {
  BadRequestException,
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common'

@Injectable()
export class ParseBuildingUpdateBodyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context
      .switchToHttp()
      .getRequest<{ body: Record<string, unknown> }>()
    const raw: unknown = request.body?.building

    if (raw === undefined || raw === null || raw === '') {
      request.body = {}
    } else if (typeof raw !== 'string') {
      throw new BadRequestException('Building data must be a JSON string')
    } else {
      try {
        request.body = JSON.parse(raw) as Record<string, unknown>
      } catch {
        throw new BadRequestException('Building data must be valid JSON')
      }
    }

    delete request.body.image
    delete request.body.images

    return next.handle()
  }
}
