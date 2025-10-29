import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { NotificationService } from '../notifications/notification.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    private notificationService: NotificationService,
  ) {}

  async create(createTaskDto: CreateTaskDto, userId: number): Promise<Task> {
    const task = this.tasksRepository.create({
      ...createTaskDto,
      userId,
    });

    const savedTask = await this.tasksRepository.save(task);
    
    // Enviar notificación (no bloqueante)
    this.notificationService
      .sendTaskNotification(userId, savedTask.title, 'creada')
      .catch(() => {});
    
    return savedTask;
  }

  async findAll(userId: number): Promise<Task[]> {
    return this.tasksRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number, userId: number): Promise<Task> {
    const task = await this.tasksRepository.findOne({
      where: { id, userId },
    });

    if (!task) {
      throw new NotFoundException('Tarea no encontrada');
    }

    return task;
  }

  async update(id: number, updateTaskDto: UpdateTaskDto, userId: number): Promise<Task> {
    const task = await this.findOne(id, userId);
    
    Object.assign(task, updateTaskDto);
    return this.tasksRepository.save(task);
  }

  async remove(id: number, userId: number): Promise<void> {
    const task = await this.findOne(id, userId);
    await this.tasksRepository.remove(task);
  }

  async toggleComplete(id: number, userId: number): Promise<Task> {
    const task = await this.findOne(id, userId);
    const wasCompleted = task.completed;
    task.completed = !task.completed;
    const savedTask = await this.tasksRepository.save(task);
    
    // Enviar notificación (no bloqueante)
    if (savedTask.completed && !wasCompleted) {
      this.notificationService
        .sendTaskNotification(userId, savedTask.title, 'completada')
        .catch(() => {});
    } else if (!savedTask.completed && wasCompleted) {
      this.notificationService
        .sendTaskNotification(userId, savedTask.title, 'marcada como pendiente')
        .catch(() => {});
    }
    
    return savedTask;
  }

  async markComplete(id: number, userId: number): Promise<Task> {
    const task = await this.findOne(id, userId);
    task.completed = true;
    const savedTask = await this.tasksRepository.save(task);
    
    // Enviar notificación (no bloqueante)
    this.notificationService
      .sendTaskNotification(userId, savedTask.title, 'completada')
      .catch(() => {});
    
    return savedTask;
  }

  async markUncomplete(id: number, userId: number): Promise<Task> {
    const task = await this.findOne(id, userId);
    task.completed = false;
    const savedTask = await this.tasksRepository.save(task);
    
    // Enviar notificación (no bloqueante)
    this.notificationService
      .sendTaskNotification(userId, savedTask.title, 'marcada como pendiente')
      .catch(() => {});
    
    return savedTask;
  }
}
