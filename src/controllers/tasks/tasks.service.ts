import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument } from '../../schemas/task.schema';
import { Assignment, AssignmentDocument } from '../../schemas/assignment.schema';
import { AssignmentStatus } from '../../config/enums/assignments.enums';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
    @InjectModel(Assignment.name) private readonly assignmentModel: Model<AssignmentDocument>,
  ) {}

  // GET /assignments/:assignmentId/tasks
  async findAll(userId: string, assignmentId: string) {
    await this.checkAssignmentOwned(userId, assignmentId);
    return this.taskModel
      .find({ assignmentId: new Types.ObjectId(assignmentId) })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean()
      .exec();
  }

  // POST /assignments/:assignmentId/tasks
  async create(userId: string, assignmentId: string, dto: CreateTaskDto) {
    await this.checkAssignmentOwned(userId, assignmentId);
    const aid = new Types.ObjectId(assignmentId);

    // No sortOrder sent → put it at the end
    const sortOrder = dto.sortOrder ?? (await this.taskModel.countDocuments({ assignmentId: aid }));
    const isDone = dto.isDone ?? false;

    const task = await this.taskModel.create({
      assignmentId: aid,
      userId: new Types.ObjectId(userId),
      title: dto.title,
      dueDate: dto.dueDate ?? null,
      sortOrder,
      isDone,
      completedAt: isDone ? new Date() : null,
    });

    if (isDone) await this.markInProgress(aid);
    return task;
  }

  // PUT /tasks/:id – edit or tick/untick
  async update(userId: string, id: string, dto: UpdateTaskDto) {
    const task = await this.findOwned(userId, id);
    const wasDone = task.isDone;

    if (dto.title !== undefined) task.title = dto.title;
    if (dto.dueDate !== undefined) task.dueDate = dto.dueDate;
    if (dto.sortOrder !== undefined) task.sortOrder = dto.sortOrder;
    if (dto.isDone !== undefined) {
      task.isDone = dto.isDone;
      if (dto.isDone && !wasDone) task.completedAt = new Date(); // ticked
      if (!dto.isDone) task.completedAt = null;                  // unticked
    }

    const saved = await task.save();
    if (saved.isDone && !wasDone) await this.markInProgress(saved.assignmentId);
    return saved;
  }

  // DELETE /tasks/:id
  async remove(userId: string, id: string) {
    const task = await this.findOwned(userId, id);
    await task.deleteOne();
    return { message: 'Task deleted', id };
  }

  // ---------- helpers ----------

  // Not started → In progress (never touches Submitted)
  private async markInProgress(assignmentId: Types.ObjectId) {
    await this.assignmentModel
      .updateOne(
        { _id: assignmentId, status: AssignmentStatus.NOT_STARTED },
        { $set: { status: AssignmentStatus.IN_PROGRESS } },
      )
      .exec();
  }

  private async checkAssignmentOwned(userId: string, assignmentId: string) {
    const exists = await this.assignmentModel.exists({
      _id: assignmentId,
      userId: new Types.ObjectId(userId),
    });
    if (!exists) throw new NotFoundException('Assignment not found');
  }

  private async findOwned(userId: string, id: string) {
    const task = await this.taskModel
      .findOne({ _id: id, userId: new Types.ObjectId(userId) })
      .exec();
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }
}