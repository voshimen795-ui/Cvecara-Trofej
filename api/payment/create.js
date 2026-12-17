import crypto from "crypto";
import { normalizeGatewayUrl } from "../../src/utils/normalizeGatewayUrl.js";

function formatPurchaseTime(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Belgrade",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}${get("month")}${get("day")}${get("hour")}${get("minute")}${get("second")}`;
}

function buildSignString({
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

function signPayload(dataToSign, privateKeyPem) {
  const normalizedKey = privateKeyPem.replace(/\\n/g, "\n");
  const signer = crypto.createSign("RSA-SHA1");
  signer.update(dataToSign, "utf8");
  return signer.sign(normalizedKey, "base64");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const {
      orderId,
      amount,
      altAmount = "",
      altCurrencyId = "",
      sessionData = "",
    } = req.body ?? {};

    if (!orderId || amount === undefined || amount === null || amount === "") {
      return res.status(400).json({ error: "Missing orderId or amount" });
    }

    const merchantId = process.env.RAIFFEISEN_MERCHANT_ID || "1732604";
    const terminalId = process.env.RAIFFEISEN_TERMINAL_ID || "E1732124";
    const gatewayUrl = normalizeGatewayUrl(
      process.env.RAIFFEISEN_GATEWAY_URL || "https://ecg.test.upc.ua/rbrs/pay"
    );
    const currencyId = process.env.RAIFFEISEN_CURRENCY_ID || "941";
    const locale = process.env.RAIFFEISEN_LOCALE || "RS";
    const delay = "1";
    const purchaseTime = formatPurchaseTime();

    const privateKey = process.env.RAIFFEISEN_PRIVATE_KEY;
    if (!privateKey) {
      return res
        .status(500)
        .json({ error: "Missing RAIFFEISEN_PRIVATE_KEY env variable" });
    }

    const dataToSign = buildSignString({
      merchantId,
      terminalId,
      purchaseTime,
      orderId: String(orderId),
      delay,
      currencyId: String(currencyId),
      altCurrencyId: String(altCurrencyId),
      amount: String(amount),
      altAmount: String(altAmount),
      sessionData: String(sessionData),
    });

    const signature = signPayload(dataToSign, privateKey);

    return res.status(200).json({
      gatewayUrl,
      fields: {
        Version: "1",
        MerchantID: merchantId,
        TerminalID: terminalId,
        TotalAmount: String(amount),
        Currency: String(currencyId),
        Locale: locale,
        PurchaseTime: purchaseTime,
        OrderID: String(orderId),
        Delay: delay,
        Signature: signature,
      },
    });
  } catch (err) {
    console.error("Error in api/payment/create:", err);
    return res.status(500).json({ error: "Failed to build payment request" });
  }
}
