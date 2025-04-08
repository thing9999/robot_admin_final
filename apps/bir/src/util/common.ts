const to2Fix = (num: any) => {
  num = Number(num);
  if (typeof num !== "number") return;
  return num.toFixed(3);
};

export { to2Fix };
