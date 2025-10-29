import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class NotificationService {
  private readonly notificationServiceUrl: string;

  constructor(private configService: ConfigService) {
    this.notificationServiceUrl = this.configService.get('NOTIFICATION_SERVICE_URL') || 'http://localhost:3003';
  }

  async sendTaskNotification(userId: number, taskTitle: string, action: string): Promise<void> {
    // Disparar sin bloquear el flujo principal y con timeout corto
    axios.post(
      `${this.notificationServiceUrl}/notifications/send`,
      { userId, message: `Tarea "${taskTitle}" ${action}`, type: 'task' },
      { timeout: 1500 }
    ).catch((error) => {
      console.error('Error sending notification:', error.message);
    });
  }

  async getUserNotifications(userId: number): Promise<any[]> {
    try {
      const response = await axios.get(`${this.notificationServiceUrl}/notifications/${userId}`, { timeout: 2000 });
      return response.data;
    } catch (error) {
      console.error('Error fetching notifications:', error.message);
      return [];
    }
  }

  async markNotificationAsRead(notificationId: number): Promise<void> {
    try {
      await axios.post(`${this.notificationServiceUrl}/notifications/mark-read/${notificationId}`, undefined, { timeout: 1500 });
    } catch (error) {
      console.error('Error marking notification as read:', error.message);
    }
  }
}
