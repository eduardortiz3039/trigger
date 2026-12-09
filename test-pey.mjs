
const apiKey = process.env.PEY_API_KEY;
const bankAccountId = process.env.PEY_BANK_ACCOUNT_ID;

if (!apiKey) {
  console.error("Falta PEY_API_KEY");
  process.exit(1);
}

const myHeaders = new Headers();

myHeaders.append("Content-Type", "application/json");
myHeaders.append("Accept", "application/json");
myHeaders.append("Authorization", `Bearer ${apiKey}`);

const payload = {
  amount: 0.01,
  concept: "TRIGGER Test",
  expiration: 600,
  numRef: "0",
  generateImage: true,
  ...(bankAccountId ? { bankAccountId } : {}),
  metadata: {
    project: "TRIGGER",
    environment: "test"
  }
};

console.log("Solicitando QR a Pey...");
console.log("Importe: $0.01 MXN");
console.log("Cuenta explícita:", bankAccountId ? "SI" : "NO");

try {
  const response = await fetch(
    "https://api.pey.mx/codi/qr",
    {
      method: "POST",
      headers: myHeaders,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000)
    }
  );

  const result = await response.json();

  console.log("HTTP Status:", response.status);

  if (response.ok) {
    console.log("QR GENERADO CORRECTAMENTE");
    console.log("QR ID:", result.id);
    console.log("Imagen disponible:", Boolean(result.qrImage));
  } else {
    console.log("ERROR DE PEY");
    console.log("Tipo:", result.error?.type);
    console.log("Mensaje:", result.error?.message);
    console.log("Request ID:", result.error?.requestId);
  }
} catch (error) {
  console.error("Error de conexión:", error.name);
}
