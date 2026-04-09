import fs from "fs";
import path from "path";

const PAYMENTS_FILE = path.join(process.cwd(), ".data", "payments.json");

function getPayments(): Record<string, any> {
  try {
    if (fs.existsSync(PAYMENTS_FILE)) {
      return JSON.parse(fs.readFileSync(PAYMENTS_FILE, "utf-8"));
    }
  } catch (err) {
    console.error("Error reading payments file:", err);
  }
  return {};
}

export default defineEventHandler(async (event) => {
  const { email } = await readBody(event);

  if (!email) {
    return { hasAccess: false, orderId: null };
  }

  const payments = getPayments();
  const payment = payments[email];

  if (payment) {
    return {
      hasAccess: true,
      orderId: payment.orderId,
      email: payment.email,
      paidAt: payment.paidAt,
    };
  }

  return { hasAccess: false, orderId: null };
});
