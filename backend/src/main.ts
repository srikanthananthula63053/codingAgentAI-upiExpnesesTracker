import { NestFactory } from '@nestjs/core';
import {
  RequestMethod,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const helmetFactory = helmet as unknown as () => RequestHandler;
  const compressionFactory = compression as unknown as () => RequestHandler;
  const cookieParserFactory = cookieParser as unknown as () => RequestHandler;

  // Support /v1/* as an alias for /api/v1/* to avoid breaking existing clients.
  // This middleware must be mounted at root so Express does not prepend `/v1` again.
  app.use((req: Request, _res: Response, next: NextFunction) => {
    if (req.url === '/v1' || req.url.startsWith('/v1/')) {
      req.url = `/api${req.url}`;
    }
    next();
  });

  app.setGlobalPrefix('api', {
    exclude: [{ path: '/', method: RequestMethod.GET }],
  });
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  app.use(helmetFactory());
  app.use(compressionFactory());
  app.use(cookieParserFactory());

  const configuredOrigins = (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const defaultDevOrigins = ['http://localhost:5173', 'http://localhost:5174'];
  const allowedOrigins = Array.from(
    new Set([...defaultDevOrigins, ...configuredOrigins]),
  );

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(
    new ResponseInterceptor(),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('UPI Expenses Tracker API')
    .setDescription('Backend API documentation')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument);

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
}

void bootstrap();
