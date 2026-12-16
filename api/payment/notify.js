export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    res.setHeader("Allow", "POST, GET");
    return res.status(405).send("Method not allowed");
  }

  try {
    const data = req.method === "POST" ? req.body : req.query;

    // TODO: Verifikuj potpis iz gateway-a koristeći test-server.crt / gateway javni ključ
    // TODO: Na osnovu OrderID i statusa transakcije ažuriraj status porudžbine / pošalji Resend mejl

    console.log("Raiffeisen notify received:", data);

    return res.status(200).send("OK");
  } catch (err) {
    console.error("Error in api/payment/notify:", err);
    return res.status(500).send("ERROR");
  }
}
