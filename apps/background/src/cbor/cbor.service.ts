// cbor.service.ts
import { Injectable } from "@nestjs/common";
import * as cbor from "cbor";

@Injectable()
export class CborService {
  /**
   * 데이터를 CBOR 포맷으로 인코딩
   * @param data 인코딩할 데이터 (객체, 배열 등)
   * @returns Buffer CBOR 인코딩된 데이터
   * @throws Error 인코딩 실패 시
   */
  encodeCbor(data: any): Buffer {
    try {
      return cbor.encode(data);
    } catch (error) {
      throw new Error(`CBOR encoding failed: ${error.message}`);
    }
  }

  /**
   * CBOR 데이터를 디코딩
   * @param buffer CBOR 인코딩된 Buffer
   * @returns any 디코딩된 데이터
   * @throws Error 디코딩 실패 시
   */
  decodeCbor(buffer: Buffer): any {
    try {
      return cbor.decode(buffer);
    } catch (error) {
      throw new Error(`CBOR decoding failed: ${error.message}`);
    }
  }
}
