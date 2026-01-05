import { ForbiddenException, ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import helmet from 'helmet'

import { AppModule } from './app.module'
import { VALIDATION_PIPE_OPTIONS } from './shared/constants'
import { RequestIdMiddleware } from './shared/middlewares/request-id/request-id.middleware'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.setGlobalPrefix('api/v1')

  app.useGlobalPipes(new ValidationPipe(VALIDATION_PIPE_OPTIONS))
  app.use(RequestIdMiddleware)
  const whitelist = [
    'http://localhost:3000',
    'http://localhost:8000',
    'http://localhost:3000/',
  ]

  const wildcardDomainRegx = [/amplifyapp\.com$/]

  app.use(helmet({
    hsts: {
      includeSubDomains: true,
      maxAge: 315360000,
      preload: true,
    },
  }))

  app.enableCors({
    allowedHeaders: '*',
    methods: 'GET,PATCH,POST,DELETE',
    origin(origin: any, callback: any) {
      if (!origin) {
        callback(null, true)
        return
      }

      if (
        whitelist.includes(origin)
        || wildcardDomainRegx.some(regex => !!origin.match(regex))
      ) {
        callback(null, true)
      }
      else {
        callback(new ForbiddenException('Not allowed by CORS'), false)
      }
    },
  })

  /** Swagger configuration */
  const options = new DocumentBuilder()
    .setTitle('Nestjs API starter')
    .setDescription('Nestjs API description')
    .setVersion('1.0')
    .addBearerAuth()
    .build()

  const document = SwaggerModule.createDocument(app, options)
  SwaggerModule.setup('swagger', app, document)

  const configService = app.get(ConfigService)
  const port = configService.get<number>('port')
  await app.listen(port || 3000)
}

bootstrap()
