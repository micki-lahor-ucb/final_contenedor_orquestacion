import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Get('health')
  @HttpCode(HttpStatus.OK)
  health() {
    return { status: 'ok', service: 'notification-service' };
  }

  @Get(':userId')
  async getUserNotifications(@Param('userId') userId: string) {
    return this.notificationsService.getUserNotifications(+userId);
  }

  @Post('send')
  async sendNotification(@Body() notificationDto: { userId: number; message: string; type: string }) {
    return this.notificationsService.sendNotification(
      notificationDto.userId,
      notificationDto.message,
      notificationDto.type
    );
  }

  @Post('mark-read/:id')
  async markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(+id);
  }
}
