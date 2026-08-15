import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RemindersService } from './reminders.service';
import { SubscribeDto } from './dto/subscribe.dto';

@ApiTags('Reminders')
@Controller('reminders')
export class RemindersController {
  constructor(private readonly remindersService: RemindersService) {}

  @Post('subscribe')
  @ApiOperation({ summary: 'Subscribe to daily study reminder emails' })
  subscribe(@Body() dto: SubscribeDto) {
    return this.remindersService.subscribe(dto);
  }

  @Delete('subscribe/:email')
  @ApiOperation({ summary: 'Unsubscribe from daily reminder emails' })
  unsubscribe(@Param('email') email: string) {
    return this.remindersService.unsubscribe(email);
  }

  @Get('subscribers')
  @ApiOperation({ summary: 'List current reminder subscribers (demo/admin use)' })
  list() {
    return this.remindersService.list();
  }

  @Post('send-now')
  @ApiOperation({ summary: 'Manually trigger reminder emails immediately (normally runs on a daily cron)' })
  sendNow() {
    return this.remindersService.sendAllNow();
  }
}
