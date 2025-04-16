import { Global, Module } from '@nestjs/common';
import { ValkeyService } from './valkey.service';
import Valkey from 'iovalkey';

@Global()
@Module({})
export class ValkeyModule {}
