import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductsController } from './products.controller';
import { ProfilesController } from './profiles.controller';
import { RhController } from './rh.controller';
import { StockController } from './stock.controller';
import { UsersController } from './users.controller';
import { StoreService } from './store.service';

@Module({
  imports: [],
  controllers: [AppController, ProductsController, StockController, ProfilesController, UsersController, RhController],
  providers: [AppService, StoreService],
})
export class AppModule {}
