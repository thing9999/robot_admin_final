const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const yaml = require("js-yaml");
const router = express.Router();

// 숫자, 불리언, null, JSON 문자열 배열을 적절한 타입으로 변환하는 함수
const convertToAppropriateType = (obj) => {
  if (typeof obj !== "object" || obj === null) {
    if (typeof obj === "string") {
      // JSON 문자열 배열인지 확인하고 변환 시도
      if (obj.startsWith("[") && obj.endsWith("]")) {
        try {
          const parsed = JSON.parse(obj);
          if (Array.isArray(parsed)) {
            return parsed.map(convertToAppropriateType);
          }
        } catch (e) {
          // JSON 파싱 실패 시 원래 문자열 유지
        }
      }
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

// 문자열 값에 쌍따옴표를 강제로 추가하는 함수
const ensureStringQuotes = (yamlString) => {
  const lines = yamlString.split("\n");
  return lines
    .map((line) => {
      // 키: 값 쌍에서 문자열 값에 따옴표 추가
      const match = line.match(/^(\s*[^:]+:\s*)([^"][^\[][^"]*)$/);
      if (match) {
        const prefix = match[1];
        let value = match[2].trim();
        // 숫자, 불리언, null, 배열, 객체가 아닌 경우 따옴표 추가
        if (
          !value.startsWith("[") &&
          !value.startsWith("{") &&
          !/^(true|false|null|-?\d+(\.\d+)?)$/.test(value)
        ) {
          return `${prefix}"${value}"`;
        }
      }
      return line;
    })
    .join("\n");
};

// 하이픈 리스트를 인라인 배열로 변환하는 함수
const convertHyphenToInlineArray = (yamlString) => {
  const lines = yamlString.split("\n");
  let result = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.match(/^\s*- /)) {
      // 하이픈 리스트 시작
      const indent = line.match(/^\s*/)[0].length;
      let arrayItems = [];
      while (i < lines.length && lines[i].match(/^\s*- /)) {
        arrayItems.push(lines[i].replace(/^\s*- /, "").trim());
        i++;
      }
      // 인라인 배열로 변환
      if (arrayItems.length > 0) {
        const indentSpaces = " ".repeat(indent);
        result.push(
          `${indentSpaces}[${arrayItems.map((item) => `"${item}"`).join(", ")}]`
        );
        continue;
      }
    }
    result.push(line);
    i++;
  }
  return result.join("\n");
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
      let convertedData = convertToAppropriateType(jsonData);

      // YAML로 변환
      let yamlData = yaml.dump(convertedData, {
        indent: 2,
        flowLevel: -1, // 모든 배열과 객체를 인라인으로 렌더링
        styles: {
          "!!seq": "flow", // 배열을 인라인 스타일로
        },
        forceQuotes: true, // 모든 문자열에 따옴표 강제 추가
        noCompatMode: true,
        lineWidth: -1,
        noRefs: true,
      });

      // ros__parameters: {}를 ros__parameters:로 변환
      yamlData = yamlData.replace(
        /ros__parameters: {}\n/g,
        "ros__parameters:\n"
      );

      // 문자열에 쌍따옴표 보장
      yamlData = ensureStringQuotes(yamlData);

      // 하이픈 리스트를 인라인 배열로 변환 (IMU.sources 대비)
      yamlData = convertHyphenToInlineArray(yamlData);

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
        .replace(/'\[/g, "[") // "['" -> "["
        .replace(/\]'/g, "]") // "']" -> "]"
        .replace(/'([^']*)'/g, "$1") // "'text'" -> "text"
        .replace(/"(\d+)"/g, "$1") // '"0"' -> 0
        .replace(/"(\d+\.\d+)"/g, "$1") // '"1.23"' -> 1.23
        .replace(/'(\d+\.\d+)'/g, "$1") // "'1.23'" -> 1.23
        .replace(/(\w+):\n\s*\[/g, "$1: ["); // key:\n\s*[ -> key: [

      console.log("yamlData :: ", yamlData);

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
