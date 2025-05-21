const to2Fix = (num: any) => {
  num = Number(num);
  // console.log("to2Fix.num ::: ", num);
  if (typeof num !== "number") return;
  return num.toFixed(3);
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

export { to2Fix, extractTime, timeStamp };
