import { Controller, Get } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Health')
@Controller()
export class AppController {
  @Get('health')
  @ApiOperation({ summary: 'Health check' })
  health() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('debug-sentry')
  @ApiExcludeEndpoint()
  triggerError() {
    // Handy endpoint for confirming Sentry is wired up correctly.
    throw new Error('Test error for Sentry verification');
  }
}
