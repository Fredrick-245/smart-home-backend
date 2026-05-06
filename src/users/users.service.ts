import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.ensureDefaultUser();
  }

  /** Single built-in account for initial rollout. */
  private async ensureDefaultUser(): Promise<void> {
    const username = 'fred';
    const exists = await this.userModel.exists({ username });
    if (exists) return;
    await this.userModel.create({ username, password: 'fred' });
    this.logger.log(`Created default user "${username}"`);
  }

  async findByUsername(username: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ username: username.trim().toLowerCase() })
      .exec();
  }
}
