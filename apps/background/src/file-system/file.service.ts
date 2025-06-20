import { Injectable } from "@nestjs/common";
import * as fs from "fs/promises";
import * as path from "path";

@Injectable()
export class FileService {
  private readonly basePath = path.resolve(process.cwd(), "data"); // 기본 경로 제한 (예: ./data)

  /**
   * 주어진 폴더 경로에서 특정 확장자의 파일 이름 목록을 가져옵니다.
//    * @param relativePath 폴더 경로 (basePath 기준 상대 경로)
   * @param extension 파일 확장자 (예: '.json', '.txt', undefined면 모든 파일)
   * @returns 파일 이름 배열 (디렉토리 제외)
   * @throws 폴더가 존재하지 않거나 접근 불가 시 에러
   */
  async getFileNames(
    relativePath: string,
    extension?: string
  ): Promise<string[]> {
    try {
      const folderPath = path.resolve(this.basePath, relativePath);
      //   if (!folderPath.startsWith(this.basePath)) {
      //     throw new Error(
      //       "Invalid folder path: Access outside allowed directory"
      //     );
      //   }

      // 폴더 존재 여부 확인
      const stats = await fs.stat(folderPath);
      if (!stats.isDirectory()) {
        throw new Error(`Path is not a directory: ${folderPath}`);
      }
      console.log("ee");
      // 폴더 내 항목 읽기
      const items = await fs.readdir(folderPath, { withFileTypes: true });
      //   console.log(items);
      // 파일 필터링
      const files = items
        .filter((item) => item.isFile())
        .map((item) => item.name)
        .filter((name) => !extension || name.endsWith(extension));

      return files;
    } catch (error) {
      //   return error;
      throw new Error(`Failed to read folder: ${error.message}`);
    }
  }
}
