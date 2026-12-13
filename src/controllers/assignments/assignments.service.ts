import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Assignment,
  AssignmentDocument,
} from '../../schemas/assignment.schema';
import { Task, TaskDocument } from '../../schemas/task.schema';
import { Reference, ReferenceDocument } from '../../schemas/reference.schema';
import {
  Attachment,
  AttachmentDocument,
} from '../../schemas/attachment.schema';
import { AssignmentStatus } from '../../config/enums/assignments.enums';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
import { QueryAssignmentsDto } from './dto/query-assignments.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

// Escape regex special characters in user input (e.g. "C++")
const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Drop keys that weren't sent, so they don't overwrite saved values
const stripUndefined = <T extends object>(obj: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as Partial<T>;

@Injectable()
export class AssignmentsService {
  constructor(
    @InjectModel(Assignment.name)
    private readonly assignmentModel: Model<AssignmentDocument>,
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
    @InjectModel(Reference.name)
    private readonly referenceModel: Model<ReferenceDocument>,
    @InjectModel(Attachment.name)
    private readonly attachmentModel: Model<AttachmentDocument>,
  ) {}

  // GET /assignments?search=&status=&priority=
  async findAll(userId: string, query: QueryAssignmentsDto) {
    const q = this.assignmentModel.find({ userId: new Types.ObjectId(userId) });

    if (query.status) q.where('status').equals(query.status);
    if (query.priority) q.where('priority').equals(query.priority);
    if (query.search) {
      const regex = new RegExp(escapeRegex(query.search), 'i');
      q.or([{ title: regex }, { moduleName: regex }]);
    }

    const assignments = await q.sort({ deadline: 1 }).lean().exec();

    const taskCounts = await this.taskModel.aggregate<{
      _id: Types.ObjectId;
      total: number;
      done: number;
    }>([
      { $match: { userId: new Types.ObjectId(userId) } },
      {
        $group: {
          _id: '$assignmentId',
          total: { $sum: 1 },
          done: { $sum: { $cond: ['$isDone', 1, 0] } },
        },
      },
    ]);

    const countMap = new Map(taskCounts.map((c) => [c._id.toString(), c]));

    return assignments.map((a) => {
      const c = countMap.get(a._id.toString());

      return {
        ...a,
        totalTasks: c?.total ?? 0,
        doneTasks: c?.done ?? 0,
      };
    });
  }

  // GET /assignments/:id – assignment + its tasks, references, attachments
  async findOneWithDetails(userId: string, id: string) {
    const assignment = await this.assignmentModel
      .findOne({ _id: id, userId: new Types.ObjectId(userId) })
      .lean()
      .exec();
    if (!assignment) throw new NotFoundException('Assignment not found');

    const assignmentId = assignment._id;
    const [tasks, references, attachments] = await Promise.all([
      this.taskModel
        .find({ assignmentId })
        .sort({ sortOrder: 1, createdAt: 1 })
        .lean()
        .exec(),
      this.referenceModel
        .find({ assignmentId })
        .sort({ createdAt: 1 })
        .lean()
        .exec(),
      this.attachmentModel
        .find({ assignmentId })
        .sort({ createdAt: -1 })
        .lean()
        .exec(),
    ]);

    return { ...assignment, tasks, references, attachments };
  }

  // POST /assignments – always starts as not_started (schema default)
  async create(userId: string, dto: CreateAssignmentDto) {
    return this.assignmentModel.create({
      ...stripUndefined(dto),
      userId: new Types.ObjectId(userId),
    });
  }

  // PUT /assignments/:id
  async update(userId: string, id: string, dto: UpdateAssignmentDto) {
    const assignment = await this.findOwned(userId, id);
    assignment.set(stripUndefined(dto));

    // Check the final combination (new values + saved values)
    this.checkDates(
      assignment.startDate,
      assignment.deadline,
      assignment.targetFinishDate,
    );

    return assignment.save();
  }

  // PATCH /assignments/:id/status – "Mark as submitted" (or undo)
  async updateStatus(userId: string, id: string, dto: UpdateStatusDto) {
    const assignment = await this.findOwned(userId, id);

    if (dto.status === AssignmentStatus.SUBMITTED) {
      assignment.status = AssignmentStatus.SUBMITTED;
    } else {
      // Not submitted any more → status follows the to-do list again
      const anyDone = await this.taskModel.exists({
        assignmentId: assignment._id,
        isDone: true,
      });
      assignment.status = anyDone
        ? AssignmentStatus.IN_PROGRESS
        : AssignmentStatus.NOT_STARTED;
    }

    return assignment.save();
  }

  // DELETE /assignments/:id – cascade delete
  async remove(userId: string, id: string) {
    const assignment = await this.findOwned(userId, id);
    const assignmentId = assignment._id;

    // TODO (attachments step): delete brief + attachment files from Cloudinary using publicId

    await Promise.all([
      this.taskModel.deleteMany({ assignmentId }).exec(),
      this.referenceModel.deleteMany({ assignmentId }).exec(),
      this.attachmentModel.deleteMany({ assignmentId }).exec(),
    ]);
    await assignment.deleteOne();

    return { message: 'Assignment deleted', id };
  }

  // ---------- helpers ----------

  // Finds an assignment that belongs to this user, or throws 404
  private async findOwned(userId: string, id: string) {
    const assignment = await this.assignmentModel
      .findOne({ _id: id, userId: new Types.ObjectId(userId) })
      .exec();
    if (!assignment) throw new NotFoundException('Assignment not found');
    return assignment;
  }

  private checkDates(
    startDate: Date,
    deadline: Date,
    targetFinishDate: Date | null,
  ) {
    const errors: string[] = [];
    if (deadline <= startDate) {
      errors.push('deadline must be after startDate');
    }
    if (
      targetFinishDate &&
      (targetFinishDate < startDate || targetFinishDate > deadline)
    ) {
      errors.push('targetFinishDate must be between startDate and deadline');
    }
    // Same { message: [...] } shape as ValidationPipe errors
    if (errors.length) throw new BadRequestException(errors);
  }
}
