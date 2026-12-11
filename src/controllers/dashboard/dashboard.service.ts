import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Assignment, AssignmentDocument } from '../../schemas/assignment.schema';
import { Task, TaskDocument } from '../../schemas/task.schema';
import { AssignmentStatus } from '../../config/enums/assignments.enums';

const DUE_SOON_DAYS = 3;

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Assignment.name) private readonly assignmentModel: Model<AssignmentDocument>,
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
  ) {}

  async getSummary(userId: string) {
    const uid = new Types.ObjectId(userId);
    const now = new Date();
    const soon = new Date(now.getTime() + DUE_SOON_DAYS * 24 * 60 * 60 * 1000);

    const assignments = await this.assignmentModel
      .find({ userId: uid })
      .sort({ deadline: 1 })
      .lean()
      .exec();

    // Count total + done to-dos per assignment (like SQL GROUP BY)
    const taskCounts = await this.taskModel.aggregate<{ _id: Types.ObjectId; total: number; done: number }>([
      { $match: { userId: uid } },
      {
        $group: {
          _id: '$assignmentId',
          total: { $sum: 1 },
          done: { $sum: { $cond: ['$isDone', 1, 0] } },
        },
      },
    ]);
    const countMap = new Map(taskCounts.map((c) => [c._id.toString(), c]));

    // Active = not submitted (submitted ones are hidden from Home)
    const activeAssignments = assignments
      .filter((a) => a.status !== AssignmentStatus.SUBMITTED)
      .map((a) => {
        const c = countMap.get(a._id.toString());
        return { ...a, totalTasks: c?.total ?? 0, doneTasks: c?.done ?? 0 };
      });

    // Due within 3 days (overdue ones included, they need attention too)
    const dueSoon = activeAssignments.filter((a) => a.deadline <= soon);

    // Overdue to-dos in active assignments
    const titleMap = new Map(activeAssignments.map((a) => [a._id.toString(), a.title]));
    const overdue = await this.taskModel
      .find({
        assignmentId: { $in: activeAssignments.map((a) => a._id) },
        isDone: false,
        dueDate: { $ne: null, $lt: now },
      })
      .sort({ dueDate: 1 })
      .lean()
      .exec();
    const overdueTasks = overdue.map((t) => ({
      ...t,
      assignmentTitle: titleMap.get(t.assignmentId.toString()) ?? '',
    }));

    const countStatus = (s: AssignmentStatus) => assignments.filter((a) => a.status === s).length;

    return {
      counts: {
        total: assignments.length,
        notStarted: countStatus(AssignmentStatus.NOT_STARTED),
        inProgress: countStatus(AssignmentStatus.IN_PROGRESS),
        submitted: countStatus(AssignmentStatus.SUBMITTED),
        overdue: activeAssignments.filter((a) => a.deadline < now).length,
      },
      dueSoon,
      overdueTasks,
      activeAssignments,
    };
  }
}