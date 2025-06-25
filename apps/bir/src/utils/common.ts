const to2Fix = (num: any): string | null => {
  const parsedNum = Number(num);

  // NaN 또는 숫자가 아닌 경우 처리
  if (isNaN(parsedNum) || typeof parsedNum !== "number") {
    return null; // 또는 원하는 대체값, 예: '0.000' 또는 에러 throw
  }

  return parsedNum.toFixed(3);
};

// 시간 부분(05:33:01) 추출 함수
// [INFO] [1747168381.417259491] [amr.logger]: [May 14 2025 05:33:01]: b +8 +1 +8 +8 +7 +1788 +0 +0 +0 +4 +0 +0 +0 +1 +4815 +3442
const extractTime = (log: string) => {
  const match = log.match(/\[\w+ \d+ \d+ (\d+:\d+:\d+)\]/);
  return match ? match[1] : log; // 시간 부분만 반환, 없으면 원래 로그 반환
};

// 타입스탬프(1747168381.417259491) 추출 함수
// [INFO] [1747168381.417259491] [amr.logger]: [May 14 2025 05:33:01]: b +8 +1 +8 +8 +7 +1788 +0 +0 +0 +4 +0 +0 +0 +1 +4815 +3442
const timeStamp = (item: string) => {
  const snoStartIndex = item.indexOf("[INFO] [") + "[INFO] [".length;
  const snoEndIndex = item.indexOf("]", snoStartIndex);
  const sno = item.slice(snoStartIndex, snoEndIndex);
  return sno;
};

const bytesToTrans = (bytes: any) => {
  if (typeof bytes !== "number" || bytes < 0) {
    return "0 KB"; // 유효하지 않은 입력 처리
  }

  const ONE_MB = 1024 * 1024; // 1MB = 1,048,576 bytes

  if (bytes < ONE_MB) {
    const kbytes = bytes / 1024;
    return `${kbytes.toFixed(2)} KB`; // 소수점 2자리로 KB 표시
  } else {
    const mbytes = bytes / ONE_MB;
    return `${mbytes.toFixed(2)} MB`; // 소수점 2자리로 MB 표시
  }
};

// 2025-05-23T04:43:11.487Z --> 2025/05/23 04:43:11
const formatDate = (isoDateString: any) => {
  const date = new Date(isoDateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
};

// 배열을 객체로 변환하는 함수
const convertToObject = (data: any) => {
  // data가 배열이 아니거나 undefined/null인 경우 빈 객체 반환
  if (!Array.isArray(data)) {
    console.warn("convertToObject: Input data is not an array", data);
    return {};
  }

  return data.reduce((obj: any, item: any) => {
    // item과 item.key, item.value가 유효한지 확인
    if (item && item.key && item.value !== undefined) {
      obj[item.key] = item.value;
    }
    return obj;
  }, {});
};

// 배열값을 문자형태로 치환
const arrayToString = (value: any): string => {
  if (Array.isArray(value)) {
    return JSON.stringify(value);
  }
  return String(value ?? "");
};

export {
  to2Fix,
  extractTime,
  timeStamp,
  bytesToTrans,
  formatDate,
  convertToObject,
  arrayToString,
};
