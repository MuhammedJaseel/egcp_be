import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { AppService } from './app.service';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private jwtService: JwtService,
  ) {}

  private readonly USER_SECRET =
    process.env.USER_JWT_SECRET || 'default_admin_secret';

  auth(token: string, allowAll: boolean) {
    if (!token) throw new UnauthorizedException('Invalid credentials');
    const secret = this.USER_SECRET;
    let decorder;
    try {
      decorder = this.jwtService.verify(token, { secret });
    } catch (error) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (decorder.role !== 'ADMIN' && !allowAll)
      throw new ForbiddenException('Access denied');
    return decorder;
  }

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('auth/login')
  login(@Body() body: any): Promise<any> {
    return this.appService.login(body);
  }

  @Post('leads')
  createLead(@Body() body: any): Promise<any> {
    return this.appService.createLead(body);
  }

  //

  @Get('admin')
  getAdmin(@Req() req: Request): Promise<any> {
    const r = this.auth(req.headers['authorization'], true);
    console.log(r);
    return this.appService.getUser(r.id);
  }

  @Get('statistics')
  statistics(@Req() req: Request): Promise<any> {
    this.auth(req.headers['authorization'], true);
    return this.appService.statistics();
  }

  @Post('users')
  createUser(@Req() req: Request, @Body() body: any): Promise<any> {
    this.auth(req.headers['authorization'], false);
    return this.appService.createUser(body);
  }

  @Get('users')
  getUsers(@Req() req: Request): Promise<any> {
    this.auth(req.headers['authorization'], false);
    return this.appService.getUsers();
  }

  @Get('users/:id')
  getUser(@Req() req: Request, @Param('id') id: string): Promise<any> {
    this.auth(req.headers['authorization'], false);
    return this.appService.getUser(id);
  }

  //

  @Get('leads')
  getLeads(@Req() req: Request): Promise<any> {
    const d = this.auth(req.headers['authorization'], true);
    return this.appService.getLeads(
      d.role === 'ADMIN' ? {} : { assigned: d.id },
    );
  }

  @Get('leads/:id')
  getLead(@Req() req: Request, @Param('id') id: string): Promise<any> {
    this.auth(req.headers['authorization'], true);
    return this.appService.getLead(id);
  }

  @Patch('leads/:id/status')
  updateLeadStatus(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: any,
  ): Promise<any> {
    this.auth(req.headers['authorization'], false);
    return this.appService.updateLeadStatus(id, body);
  }

  @Patch('leads/:id/assign')
  assignLead(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: any,
  ): Promise<any> {
    this.auth(req.headers['authorization'], true);
    return this.appService.assignLead(id, body);
  }
}
