import crypto from "crypto";
import fs from "fs";
import path from "path";

const PAYMENTS_FILE = path.join(process.cwd(), ".data", "payments.json");

function ensureDataDir() {
  const dir = path.dirname(PAYMENTS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getPayments(): Record<string, any> {
  ensureDataDir();
  try {
    if (fs.existsSync(PAYMENTS_FILE)) {
      return JSON.parse(fs.readFileSync(PAYMENTS_FILE, "utf-8"));
    }
  } catch (err) {
    console.error("Error reading payments file:", err);
  }
  return {};
}

function savePayments(payments: Record<string, any>) {
  ensureDataDir();
  fs.writeFileSync(PAYMENTS_FILE, JSON.stringify(payments, null, 2));
}

function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string,
): boolean {
  const hmac = crypto.createHmac("sha256", secret);
  hmac.update(payload);
  const digest = hmac.digest("hex");
  return digest === signature;
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const signature = getHeader(event, "x-signature");
  const body = await readRawBody(event);

  if (!signature || !body) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing signature or body",
    });
  }

  // Verify webhook signature
  if (
    !verifyWebhookSignature(body, signature, config.lemonSqueezyWebhookSecret)
  ) {
    throw createError({
      statusCode: 401,
      statusMessage: "Invalid signature",
    });
  }

  try {
    const payload = JSON.parse(body);

    // Handle order.completed event
    if (payload.meta?.event_name === "order.completed") {
      const order = payload.data;
      const email = order.attributes?.customer_email;
      const orderId = order.id;

      if (email && orderId) {
        // Store payment record
        const payments = getPayments();
        payments[email] = {
          orderId,
          email,
          paidAt: new Date().toISOString(),
          productId: order.attributes?.first_order_item?.product_id,
        };
        savePayments(payments);

        console.log(`Payment recorded for ${email} (Order: ${orderId})`);
      }
    }

    return { success: true };
  } catch (err) {
    console.error("Webhook processing error:", err);
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid payload",
    });
  }
});
