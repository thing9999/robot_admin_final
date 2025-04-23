const to2Fix = (num: any) => {
  num = Number(num);
  // console.log("to2Fix.num ::: ", num);
  if (typeof num !== "number") return;
  return num.toFixed(3);
};

export { to2Fix };
