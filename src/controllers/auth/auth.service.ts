import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as argon from 'argon2';
import { User, UserDocument } from '../../schemas/user.schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './jwt/jwt.payload';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const email = dto.email.toLowerCase().trim();
    if (await this.userModel.exists({ email })) {
      throw new ConflictException('This email is already registered');
    }

    const user = await this.userModel.create({
      name: dto.name.trim(),
      email,
      password: await argon.hash(dto.password),
    });

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const user = await this.userModel
      .findOne({ email: dto.email.toLowerCase().trim() })
      .select('+password');

    // Same message for both cases, so we don't reveal which emails exist
    if (!user || !(await argon.verify(user.password, dto.password))) {
      throw new UnauthorizedException('Incorrect email or password');
    }

    return this.buildAuthResponse(user);
  }

  // Called by JwtStrategy on every protected request
  async validateUser(payload: JwtPayload) {
    const user = await this.userModel.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return { userId: user._id.toString(), email: user.email };
  }

  // Profile screen: name + email
  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return { id: user._id.toString(), name: user.name, email: user.email };
  }

  private async buildAuthResponse(user: UserDocument) {
    const payload: JwtPayload = { sub: user._id.toString(), email: user.email };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      user: { id: user._id.toString(), name: user.name, email: user.email },
    };
  }
}