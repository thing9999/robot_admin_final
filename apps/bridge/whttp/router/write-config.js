const express = require("express");
const fs = require("fs").promises; // fs.promises 사용
const path = require("path"); // path 모듈 추가
const yaml = require("js-yaml");
const router = express.Router();

// 숫자처럼 보이는 문자열을 숫자 타입으로 변환하는 함수
const convertToAppropriateType = (obj) => {
  if (typeof obj !== "object" || obj === null) {
    if (typeof obj === "string") {
      // 정수 (음수 포함)
      if (/^-?\d+$/.test(obj)) {
        return parseInt(obj, 10);
      }
      // 부동소수점 (음수 포함, 소수점 이하 필수)
      else if (/^-?\d*\.\d+$/.test(obj)) {
        return parseFloat(obj);
      }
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

      // path가 제공되지 않은 경우 에러 처리
      if (!filePath || !fileName || !jsonData) {
        return res.status(400).json({
          success: false,
          message: "path query parameter is required",
        });
      }

      // 안전한 파일 경로 생성
      const safeFilePath = path.join(filePath, fileName);

      // 디렉토리 생성 (없을 경우)
      await fs.mkdir(path.dirname(safeFilePath), { recursive: true });

      // 입력 데이터를 적절한 타입으로 변환
      const convertedData = convertToAppropriateType(jsonData);

      // YAML로 변환, 긴 문자열을 접기 스타일로 변환하지 않도록 설정
      let yamlData = yaml.dump(convertedData, {
        indent: 2,
        forceQuotes: false, // 불필요한 따옴표 방지
        quotingType: '"',
        noCompatMode: true,
        lineWidth: -1, // 긴 문자열을 접지 않도록 설정
        noRefs: true, // 참조 변환 비활성화
      });

      // 문자열 값에 쌍따옴표 추가
      yamlData = addQuotesToStrings(yamlData);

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

        // 주석 및 빈 행 추가
        // if (line.startsWith('model:')) {
        //   modifiedLines.push(' # tow # conveyor');
        // } else if (line.startsWith('sensors:')) {
        //   modifiedLines.push('# Sensor configurations');
        // } else if (line.startsWith('  base:')) {
        //   modifiedLines.push('  # Base robot properties');
        // }
      }

      // 최종 YAML 문자열 생성
      yamlData = modifiedLines.join("\n");

      // YAML 파일 저장
      await fs.writeFile(safeFilePath, yamlData);

      // JSON 응답
      res.status(200).json({
        success: true,
        message: "정상적으로 저장되었습니다",
      });
    } catch (error) {
      console.error("Error reading File:", error);
      res.json({
        success: false,
        message: error.message,
      });
    }
  });
  return router;
};
