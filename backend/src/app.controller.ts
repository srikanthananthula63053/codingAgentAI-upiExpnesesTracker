import { Controller, Get, VERSION_NEUTRAL, Version } from '@nestjs/common';

@Controller()
export class AppController {
  @Version(VERSION_NEUTRAL)
  @Get()
  getRoot() {
    return {
      status: 'ok',
      message: 'UPI Expenses Tracker backend is running',
      routes: {
        health: '/api/v1/health',
        docs: '/docs',
      },
    };
  }
}
