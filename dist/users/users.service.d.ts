import { OnModuleInit } from '@nestjs/common';
import { Model } from 'mongoose';
import { UserDocument } from './schemas/user.schema';
export declare class UsersService implements OnModuleInit {
    private readonly userModel;
    private readonly logger;
    constructor(userModel: Model<UserDocument>);
    onModuleInit(): Promise<void>;
    private ensureDefaultUser;
    findByUsername(username: string): Promise<UserDocument | null>;
}
