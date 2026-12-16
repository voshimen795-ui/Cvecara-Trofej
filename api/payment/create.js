import {
  formatPurchaseTime,
  buildSignString,
  signPayload,
} from "../_lib/raiffeisen.js";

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
    const gatewayUrl =
      process.env.RAIFFEISEN_GATEWAY_URL || "https://ecg.test.upc.ua/rbrs/pay";
    const currencyId = process.env.RAIFFEISEN_CURRENCY_ID || "941";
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
        locale: "RS",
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
