import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  @HttpCode(HttpStatus.OK)
  health() {
    return { 
      status: 'ok', 
      service: 'todo-backend',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    };
  }
}
