import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Reference, ReferenceDocument } from '../../schemas/reference.schema';
import { Assignment, AssignmentDocument } from '../../schemas/assignment.schema';
import { CreateReferenceDto } from './dto/create-reference.dto';
import { UpdateReferenceDto } from './dto/update-reference.dto';

@Injectable()
export class ReferencesService {
  constructor(
    @InjectModel(Reference.name) private readonly referenceModel: Model<ReferenceDocument>,
    @InjectModel(Assignment.name) private readonly assignmentModel: Model<AssignmentDocument>,
  ) {}

  // GET /assignments/:assignmentId/references
  async findAll(userId: string, assignmentId: string) {
    await this.checkAssignmentOwned(userId, assignmentId);
    return this.referenceModel
      .find({ assignmentId: new Types.ObjectId(assignmentId) })
      .sort({ createdAt: 1 })
      .lean()
      .exec();
  }

  // POST /assignments/:assignmentId/references
  async create(userId: string, assignmentId: string, dto: CreateReferenceDto) {
    await this.checkAssignmentOwned(userId, assignmentId);
    return this.referenceModel.create({
      assignmentId: new Types.ObjectId(assignmentId),
      userId: new Types.ObjectId(userId),
      title: dto.title,
      url: dto.url,
      note: dto.note ?? '',
    });
  }

  // PUT /references/:id
  async update(userId: string, id: string, dto: UpdateReferenceDto) {
    const reference = await this.findOwned(userId, id);
    if (dto.title !== undefined) reference.title = dto.title;
    if (dto.url !== undefined) reference.url = dto.url;
    if (dto.note !== undefined) reference.note = dto.note ?? '';
    return reference.save();
  }

  // DELETE /references/:id
  async remove(userId: string, id: string) {
    const reference = await this.findOwned(userId, id);
    await reference.deleteOne();
    return { message: 'Reference deleted', id };
  }

  // ---------- helpers ----------

  private async checkAssignmentOwned(userId: string, assignmentId: string) {
    const exists = await this.assignmentModel.exists({
      _id: assignmentId,
      userId: new Types.ObjectId(userId),
    });
    if (!exists) throw new NotFoundException('Assignment not found');
  }

  private async findOwned(userId: string, id: string) {
    const reference = await this.referenceModel
      .findOne({ _id: id, userId: new Types.ObjectId(userId) })
      .exec();
    if (!reference) throw new NotFoundException('Reference not found');
    return reference;
  }
}