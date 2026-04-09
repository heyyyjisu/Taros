declare global {
  interface Window {
    LemonSqueezy: any;
    createLemonSqueezyCheckout: (config: any) => void;
    createLemonSqueezy: (config: any) => void;
  }
}

export const usePayment = () => {
  const hasAccess = useState<boolean>("payment_hasAccess", () => false);
  const customerEmail = useState<string>("payment_email", () => "");
  const orderId = useState<string>("payment_orderId", () => "");
  const isProcessing = useState<boolean>("payment_isProcessing", () => false);

  const setupLemonSqueezy = async () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://app.lemonsqueezy.com/js/lemon.js";
      script.async = true;
      script.onload = () => {
        console.log("LemonSqueezy script loaded");
        resolve(true);
      };
      script.onerror = () => {
        console.error("Failed to load LemonSqueezy script");
        resolve(false);
      };
      document.head.appendChild(script);
    });
  };

  const openCheckout = async (email: string) => {
    if (!window.createLemonSqueezyCheckout) {
      await setupLemonSqueezy();
    }

    const variantId = useRuntimeConfig().public.lemonSqueezyVariantId;

    console.log("Variant ID:", variantId);
    console.log("Email:", email);
    console.log("Function exists:", !!window.createLemonSqueezyCheckout);

    if (!window.createLemonSqueezyCheckout) {
      console.error("LemonSqueezy failed to load");
      return;
    }

    window.createLemonSqueezyCheckout({
      variantId: variantId,
      email: email,
    });
  };

  const verifyPayment = async (email: string) => {
    try {
      isProcessing.value = true;
      const response = await $fetch("/api/verifyPayment", {
        method: "POST",
        body: { email },
      });

      if (response.hasAccess) {
        hasAccess.value = true;
        customerEmail.value = email;
        orderId.value = response.orderId;
        return true;
      }
      return false;
    } catch (err) {
      console.error("Payment verification failed:", err);
      return false;
    } finally {
      isProcessing.value = false;
    }
  };

  return {
    hasAccess,
    customerEmail,
    orderId,
    isProcessing,
    openCheckout,
    verifyPayment,
    setupLemonSqueezy,
  };
};
