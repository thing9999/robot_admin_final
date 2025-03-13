export default function uuidv4(digits = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx') {
  return digits.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0,
      v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
