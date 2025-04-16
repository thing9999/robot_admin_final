import {
  Controller,
  Post,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as yaml from 'js-yaml';

@Controller()
export class UploadController {
  constructor() {}

  @Post('/up')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    // console.log('up router');
    // console.log();
    const parseData = JSON.parse(file.buffer.toString());
    const yamld = yaml.dump(parseData, {
      indent: 2, // 들여쓰기
      lineWidth: -1, // 줄 길이 제한 없음
      noRefs: true, // 참조 제거
    });
    console.log(yamld);
  }
}
