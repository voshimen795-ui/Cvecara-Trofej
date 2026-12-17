import crypto from "crypto";

export function formatPurchaseTime(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  const yy = String(date.getFullYear()).slice(-2);
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `${yy}${mm}${dd}${hh}${min}${ss}`;
}

export function buildSignString({
  merchantId,
  terminalId,
  purchaseTime,
  orderId,
  delay = "1",
  currencyId,
  altCurrencyId = "",
  amount,
  altAmount = "",
  sessionData = "",
}) {
  return `${merchantId};${terminalId};${purchaseTime};${orderId},${delay};${currencyId},${altCurrencyId};${amount},${altAmount};${sessionData};`;
}

export function signPayload(dataToSign, privateKeyPem) {
  const normalizedKey = privateKeyPem.replace(/\\n/g, "\n");
  const signer = crypto.createSign("RSA-SHA1");
  signer.update(dataToSign, "utf8");
  return signer.sign(normalizedKey, "base64");
}
