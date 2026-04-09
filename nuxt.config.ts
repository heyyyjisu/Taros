// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  typescript: {
    tsConfig: {
      compilerOptions: {
        types: ["node"],
      },
    },
  },
  devtools: { enabled: true },
  modules: ["@nuxtjs/tailwindcss"],
  css: ["~/assets/css/tailwind.css"],
  app: {
    head: {
      link: [
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Shrikhand&display=swap",
        },
      ],
    },
  },
  runtimeConfig: {
    lemonSqueezyApiKey: process.env.LEMONSQUEEZY_API_KEY,
    lemonSqueezyWebhookSecret: process.env.LEMONSQUEEZY_WEBHOOK_SECRET,
    resendApiKey: process.env.RESEND_API_KEY,
    resendFromEmail: process.env.RESEND_FROM_EMAIL,
    public: {
      lemonSqueezyStoreId: process.env.LEMONSQUEEZY_STORE_ID,
      lemonSqueezyVariantId: process.env.LEMONSQUEEZY_VARIANT_ID,
    },
  },
});
