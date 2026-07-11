import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DataAggregatorModule } from './modules/data-aggregator/data-aggregator.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DataAggregatorModule,
  ],
})
export class AppModule {}
