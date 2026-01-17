import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Lead } from './schemas/leads.schema';
import { Model } from 'mongoose';
import { User } from './schemas/users.schema';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AppService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Lead.name) private leadModel: Model<Lead>,
    private jwtService: JwtService,
  ) {}

  private readonly USER_SECRET = process.env.USER_JWT_SECRET;

  hashPassword(password: string): any {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds);
  }

  async onModuleInit() {
    const adminExists = await this.userModel.findOne({ role: 'ADMIN' });

    if (!adminExists) {
      const hashedPassword = await this.hashPassword('123456');
      await this.userModel.create({
        name: 'Admin User',
        email: 'admin@gmail.com',
        passwordHash: hashedPassword,
        role: 'ADMIN',
      });

      console.log('✅ Admin user created');
    } else {
      console.log('ℹ️ Admin user already exists');
    }
  }

  getHello(): string {
    return 'Hello World! v0.0.1';
  }

  async login(body: any): Promise<any> {
    const user = await this.userModel.findOne({ email: body.email });
    if (!user) throw new BadRequestException('User not found');

    const flag = await bcrypt.compare(body.password, user.passwordHash);
    if (!flag) throw new BadRequestException('Invalid credentials');

    const secret = this.USER_SECRET;
    const token = this.jwtService.sign(
      { id: user._id, role: user.role },
      { secret, expiresIn: '1d' },
    );

    return { token };
  }

  async statistics(): Promise<any> {
    const users = await this.userModel.countDocuments();
    const leads = await this.leadModel.countDocuments();
    return { users, leads };
  }

  async createUser(body: any): Promise<any> {
    body.passwordHash = await this.hashPassword(body.password);
    delete body.password;
    return this.userModel.create(body);
  }

  getUsers(): Promise<any> {
    return this.userModel.find().exec();
  }

  getUser(id: string): Promise<any> {
    return this.userModel.findById(id).exec();
  }

  createLead(body: any): Promise<any> {
    return this.leadModel.create(body);
  }

  getLeads(filter: any): Promise<any> {
    return this.leadModel.find(filter).exec();
  }

  getLead(id: string): Promise<any> {
    return this.leadModel.findById(id).exec();
  }

  updateLeadStatus(id: string, body: any): Promise<any> {
    console.log(id, { status: body.status });
    return this.leadModel.findByIdAndUpdate(id, { status: body.status });
  }

  assignLead(id: string, body: any): Promise<any> {
    return this.leadModel.findByIdAndUpdate(id, { assigned: body.to });
  }
}
