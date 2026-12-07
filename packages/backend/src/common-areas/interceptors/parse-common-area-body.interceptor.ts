import {
  BadRequestException,
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common'

@Injectable()
export class ParseCommonAreaBodyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context
      .switchToHttp()
      .getRequest<{ body: Record<string, unknown> }>()
    const raw: unknown = request.body?.commonArea

    if (typeof raw !== 'string' || raw.trim() === '') {
      throw new BadRequestException('Common area data is required')
    }

    try {
      request.body = JSON.parse(raw) as Record<string, unknown>
    } catch {
      throw new BadRequestException('Common area data must be valid JSON')
    }

    delete request.body.images

    return next.handle()
  }
}
