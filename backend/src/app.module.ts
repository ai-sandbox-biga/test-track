import { Module } from '@nestjs/common';
import { TimeEntriesModule } from './time-entries/time-entries.module';

@Module({
  imports: [TimeEntriesModule],
})
export class AppModule {}
