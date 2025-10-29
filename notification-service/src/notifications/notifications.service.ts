import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
  ) {}

  async getUserNotifications(userId: number): Promise<Notification[]> {
    return this.notificationsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async sendNotification(userId: number, message: string, type: string): Promise<Notification> {
    const notification = this.notificationsRepository.create({
      userId,
      message,
      type,
      read: false,
    });

    return this.notificationsRepository.save(notification);
  }

  async markAsRead(id: number): Promise<Notification> {
    const notification = await this.notificationsRepository.findOne({
      where: { id },
    });

    if (notification) {
      notification.read = true;
      return this.notificationsRepository.save(notification);
    }

    return notification;
  }

  async createTaskNotification(userId: number, taskTitle: string, action: string): Promise<Notification> {
    const message = `Tarea "${taskTitle}" ${action}`;
    return this.sendNotification(userId, message, 'task');
  }

  async createReminderNotification(userId: number, taskTitle: string): Promise<Notification> {
    const message = `Recordatorio: La tarea "${taskTitle}" está próxima a vencer`;
    return this.sendNotification(userId, message, 'reminder');
  }
}
