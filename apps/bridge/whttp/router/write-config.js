const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const yaml = require("js-yaml");
const router = express.Router();

// 숫자처럼 보이는 문자열을 숫자 타입으로 변환하는 함수
const convertToAppropriateType = (obj) => {
  if (typeof obj !== "object" || obj === null) {
    if (typeof obj === "string") {
      // JSON 문자열 배열인지 확인하고 변환 시도
      // if (obj.startsWith("[") && obj.endsWith("]")) {
      //   try {
      //     const parsed = JSON.parse(obj);
      //     if (Array.isArray(parsed)) {
      //       return parsed.map(convertToAppropriateType);
      //     }
      //   } catch (e) {
      //     // JSON 파싱 실패 시 원래 문자열 유지
      //   }
      // }
      // 정수 (음수 포함)
      if (/^-?\d+$/.test(obj)) {
        return parseInt(obj, 10);
      }
      // 부동소수점 (음수 포함, 소수점 이하 필수)
      else if (/^-?\d*\.\d+$/.test(obj)) {
        return parseFloat(obj);
      }
      // 불리언 문자열
      if (obj === "true") return true;
      if (obj === "false") return false;
      if (obj === "null") return null;
    }
    return obj; // 문자열 등은 그대로 유지
  }

  if (Array.isArray(obj)) {
    return obj.map(convertToAppropriateType);
  }

  const result = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      result[key] = convertToAppropriateType(obj[key]);
    }
  }
  return result;
};

// YAML 문자열에서 문자열 값에 쌍따옴표를 추가하는 함수
const addQuotesToStrings = (yamlString) => {
  const lines = yamlString.split("\n");
  return lines
    .map((line) => {
      const match = line.match(/^(\s*[^:]+:\s*)([^"].*[^"])$/);
      if (match) {
        const prefix = match[1];
        let value = match[2].trim();

        // 숫자, 불리언, null, 객체/배열 시작이 아닌 경우에만 따옴표 추가
        if (
          !value.startsWith('"') &&
          !value.endsWith('"') &&
          !value.startsWith("'") &&
          !value.endsWith("'") &&
          !/^(true|false|null|-?\d+(\.\d+)?|\[|\{)/.test(value)
        ) {
          return `${prefix}"${value}"`;
        }
      }
      return line;
    })
    .join("\n");
};

module.exports = () => {
  router.post("/", async (req, res) => {
    try {
      const { filePath, fileName, jsonData } = req.body;

      // 입력값 검증
      if (!filePath || !fileName || !jsonData) {
        return res.status(400).json({
          success: false,
          message: "filePath, fileName, and jsonData are required",
        });
      }

      // 안전한 파일 경로 생성
      const safeFilePath = path.join(filePath, fileName);

      // 디렉토리 생성 (없을 경우)
      await fs.mkdir(path.dirname(safeFilePath), { recursive: true });

      // 입력 데이터를 적절한 타입으로 변환
      const convertedData = convertToAppropriateType(jsonData);

      // YAML로 변환
      let yamlData = yaml.dump(convertedData, {
        indent: 2,
        forceQuotes: false,
        quotingType: '"',
        noCompatMode: true,
        lineWidth: -1,
        noRefs: true,
      });

      // 문자열 값에 쌍따옴표 추가
      yamlData = addQuotesToStrings(yamlData);

      // ros__parameters: {}를 ros__parameters:로 변환
      yamlData = yamlData.replace(
        /ros__parameters: {}\n/g,
        "ros__parameters:\n"
      );

      // 주석과 빈 행 추가를 위한 후처리
      const lines = yamlData.split("\n");
      const modifiedLines = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // sensors: 키 전에 빈 행 추가
        if (line.startsWith("sensors:") && i > 0) {
          modifiedLines.push(""); // 빈 행 추가
        }

        modifiedLines.push(line);
      }

      // 최종 YAML 문자열 생성
      yamlData = modifiedLines.join("\n");

      // 추가: 배열 형식 문자열 치환
      // "[\"scan\",\"rear_scan\"]" -> ["scan","rear_scan"]
      yamlData = yamlData.replace(
        /"\[\\"(.*?)\\"(\s*,\s*\\"(.*?)\\")*\]"/g,
        (match, p1, p2, p3) => {
          // 내부 문자열을 배열로 분리
          const values = (p1 + (p3 ? "," + p3 : ""))
            .split(",")
            .map((val) => val.trim());
          const result = `["${values.join('","')}"]`;
          return result;
        }
      );

      // 이전 요청의 치환 (필요 시 순서 조정)
      yamlData = yamlData
        .replace(/("\[")/g, "[")
        .replace(/("\]")/g, "]")
        .replace(/\\"/g, '"');

      // YAML 파일 저장
      await fs.writeFile(safeFilePath, yamlData);

      // JSON 응답
      res.status(200).json({
        success: true,
        message: "정상적으로 저장되었습니다",
      });
    } catch (error) {
      console.error("Error processing file:", error);
      res.json({
        success: false,
        message: error.message,
      });
    }
  });
  return router;
};
