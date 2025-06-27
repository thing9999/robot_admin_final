import { Injectable } from "@nestjs/common";
import * as fs from "fs/promises";
import * as path from "path";

@Injectable()
export class FileService {
  private readonly basePath = path.resolve(process.cwd(), ""); // 기본 경로 제한 (예: ./data)

  /**
   * 주어진 폴더 경로에서 특정 확장자의 파일 이름 목록을 재귀적으로 가져옵니다.
   * @param relativePath 폴더 경로 (basePath 기준 상대 경로)
   * @param extension 파일 확장자 (예: '.json', '.txt', undefined면 모든 파일)
   * @returns 파일 이름 배열 (디렉토리 제외, 상대 경로 포함)
   * @throws 폴더가 존재하지 않거나 접근 불가 시 에러
   */
  async getFileNames(
    relativePath: string = "",
    extension?: string
  ): Promise<string[]> {
    try {
      const folderPath = path.resolve(this.basePath, relativePath);

      // 폴더 존재 여부 확인
      const stats = await fs.stat(folderPath);
      if (!stats.isDirectory()) {
        throw new Error(`경로는 디렉토리가 아닙니다: ${folderPath}`);
      }

      // 폴더 내 항목 읽기
      const items = await fs.readdir(folderPath, { withFileTypes: true });
      const files: string[] = [];

      // 병렬로 항목 처리
      await Promise.all(
        items.map(async (item) => {
          const itemPath = path.join(relativePath, item.name); // 상대 경로 유지
          const fullPath = path.resolve(folderPath, item.name);

          if (item.isDirectory()) {
            // 하위 폴더 재귀 호출
            const subFiles = await this.getFileNames(itemPath, extension);
            files.push(...subFiles);
            console.log(files);
          } else if (item.isFile()) {
            // 파일 확장자 필터링
            if (!extension || item.name.endsWith(extension)) {
              files.push(itemPath); // 상대 경로로 파일 추가
            }
          }
        })
      ).then(() => {
        console.log("===then===");
        console.log(files);
      });
      console.log("======");
      console.log(`검색된 파일 (${relativePath}):`, files);

      return files.map((f) => {
        return f.replace(relativePath, "");
      });
    } catch (error) {
      throw new Error(`폴더 읽기 실패: ${error.message}`);
    }
  }
}
