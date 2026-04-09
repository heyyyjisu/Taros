import { Resend } from "resend";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const { email, reading, cards } = await readBody(event);

  const apiKey = config.resendApiKey;
  const fromEmail = config.resendFromEmail || "onboarding@resend.dev";

  if (!apiKey) {
    console.error("RESEND_API_KEY not configured");
    return { success: false, error: "Email service not configured" };
  }

  try {
    const resend = new Resend(apiKey);

    // Format cards for display
    const cardList = cards
      .map((card: any) => {
        const cardName = card.cardId
          .split("-")
          .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        return `${cardName}${card.isReversed ? " (Reversed)" : ""}`;
      })
      .join(", ");

    const emailContent = `
<html>
  <body style="font-family: 'Cormorant Garamond', Georgia, serif; background: #1a0f2e; color: #e5d5ff; line-height: 1.8;">
    <div style="max-width: 600px; margin: 0 auto; padding: 32px 24px;">
      <h1 style="text-align: center; font-size: 28px; font-style: italic; letter-spacing: 0.1em; margin-bottom: 24px;">🔮 Your Detailed Tarot Reading</h1>

      <div style="background: rgba(107, 33, 168, 0.1); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 8px; padding: 24px; margin-bottom: 32px;">
        <p style="margin: 0 0 12px 0; font-size: 14px;"><strong>Your Cards:</strong></p>
        <p style="margin: 0; font-size: 14px; color: #c4a7ff;">${cardList}</p>
      </div>

      <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 4px; padding: 24px; margin-bottom: 32px;">
        <p style="margin: 0; white-space: pre-wrap; font-size: 15px; font-style: italic; line-height: 1.9;">${reading}</p>
      </div>

      <div style="text-align: center; padding-top: 24px; border-top: 1px solid rgba(168, 85, 247, 0.2);">
        <p style="margin: 0 0 8px 0; font-size: 13px; color: #a8a0c0; font-style: italic;">Thank you for trusting the cards with your question.</p>
        <p style="margin: 0; font-size: 13px; color: #a8a0c0; font-style: italic;">May the clarity you've found guide you forward with confidence and grace.</p>
      </div>
    </div>
  </body>
</html>
    `;

    const result = await resend.emails.send({
      from: fromEmail,
      to: email,
      subject: "🔮 Your Detailed Tarot Reading",
      html: emailContent,
    });

    if (result.error) {
      console.error("Resend error:", result.error);
      return { success: false, error: result.error };
    }

    console.log(`Reading sent to ${email}`, result);
    return { success: true, messageId: result.data?.id };
  } catch (err) {
    console.error("Email sending failed:", err);
    return { success: false, error: err };
  }
});
