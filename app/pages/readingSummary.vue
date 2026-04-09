<script setup>
import { ref } from "vue";

const {
  response,
  cards,
  detailedResponse,
  cardReading,
  initialQuestion,
  exchange,
} = useReading();
const { hasAccess, openCheckout, setupLemonSqueezy } = usePayment();

const email = ref("");
const showPayment = ref(false);
const showThankYou = ref(false);
const isLoadingDetailed = ref(false);

onMounted(() => {
  setupLemonSqueezy();
});

function formatCardName(cardId) {
  return cardId
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function goHome() {
  cards.value = [];
  response.value = "";
  detailedResponse.value = "";
  initialQuestion.value = "";
  exchange.value = [];

  navigateTo("/");
}

async function requestDetailedReading() {
  email.value = "";
  showPayment.value = true;
}

async function handlePaymentClick() {
  if (!email.value) return;
  await openCheckout(email.value);
}

async function checkPaymentStatus() {
  // After payment, verify and get detailed reading
  isLoadingDetailed.value = true;

  try {
    // Create card objects with cardId for the API
    const cardObjects = cards.value.map((card) => ({
      cardId: card.cardId,
      isReversed: card.isReversed,
    }));

    await cardReading("readingDetailed");
    showThankYou.value = true;
    showPayment.value = false;

    // Send reading to email
    await $fetch("/api/sendReading", {
      method: "POST",
      body: {
        email: email.value,
        reading: detailedResponse.value,
        cards: cardObjects,
      },
    });

    // Close thank you modal after 5 seconds
    setTimeout(() => {
      showThankYou.value = false;
    }, 5000);

    hasAccess.value = true;
  } catch (err) {
    console.error("Error getting detailed reading:", err);
  } finally {
    isLoadingDetailed.value = false;
  }
}

// Listen for payment completion
onMounted(() => {
  window.addEventListener("message", (event) => {
    if (
      event.data.type === "LemonSqueezyCheckoutSuccess" ||
      event.data.type === "lsc:checkout:success"
    ) {
      checkPaymentStatus();
    }
  });
});
</script>

<template>
  <div class="relative w-screen h-screen overflow-hidden">
    <!-- Animated background -->
    <div class="absolute inset-0">
      <SmokeBackground smoke-color="#6B21A8" />
    </div>

    <!-- Star field -->
    <div class="absolute inset-0 pointer-events-none" aria-hidden="true">
      <span
        v-for="i in 80"
        :key="i"
        class="star"
        :style="{
          left: Math.random() * 100 + '%',
          top: Math.random() * 100 + '%',
          '--d': (Math.random() * 3 + 2).toFixed(1) + 's',
          animationDelay: (Math.random() * 4).toFixed(1) + 's',
        }"
      />
    </div>

    <!-- Warm halo -->
    <div class="halo" aria-hidden="true" />

    <!-- Frame -->
    <div class="frame" aria-hidden="true" />

    <!-- Content -->
    <div
      class="relative z-10 flex flex-col items-center justify-center h-full gap-6 px-8 overflow-y-auto"
    >
      <!-- Home Button -->
      <button @click="goHome" class="home-btn">🏠 Home</button>

      <!-- Three selected cards -->
      <div class="cards-row">
        <div v-for="card in cards" :key="card.cardId" class="summary-card">
          <div class="card-face">
            <img
              :src="`/images/cards/${card.cardId}.png`"
              :class="{ reversed: card.isReversed }"
            />
          </div>
          <p class="card-name">{{ formatCardName(card.cardId) }}</p>
          <p v-if="card.isReversed" class="card-reversed">Reversed</p>
        </div>
      </div>

      <!-- Reading result -->
      <div class="reading-result">
        <p v-if="!response">Reading the cards...</p>
        <p v-else>{{ response }}</p>
      </div>

      <!-- Get Full Reading Button -->
      <button
        @click="requestDetailedReading"
        class="glow-btn"
        :disabled="hasAccess"
      >
        {{ hasAccess ? "✨ Full Reading Unlocked" : "✨ Get Full Reading" }}
      </button>

      <!-- Detailed Reading (Blurred/Unblurred) -->
      <div
        v-if="detailedResponse"
        class="detailed-section"
        :class="{ unlocked: hasAccess }"
      >
        <div class="detailed-content">
          <p>{{ detailedResponse }}</p>
        </div>
      </div>
    </div>

    <!-- Payment Modal -->
    <transition name="fade">
      <div v-if="showPayment" class="modal-overlay">
        <div class="modal-content">
          <button @click="showPayment = false" class="close-btn">✕</button>
          <h2>Unlock Your Full Reading</h2>
          <p class="modal-subtitle">
            Enter your email to continue and receive your detailed guidance
          </p>

          <input
            v-model="email"
            type="email"
            placeholder="your@email.com"
            class="email-input"
          />

          <button
            @click="handlePaymentClick"
            class="payment-btn"
            :disabled="!email || isLoadingDetailed"
          >
            {{ isLoadingDetailed ? "Processing..." : "Continue to Payment" }}
          </button>
        </div>
      </div>
    </transition>

    <!-- Thank You Modal -->
    <transition name="fade">
      <div v-if="showThankYou" class="modal-overlay">
        <div class="modal-content thank-you">
          <h2>🔮 Payment Successful</h2>
          <p class="thank-you-message">
            Your payment was successful. Read your detailed guidance on your own
            time, we sent the reading to your email.
          </p>
          <p class="gratitude-message">
            Thank you for trusting the cards with your question. We trust you'll
            find the clarity and direction you sought in your reading.
          </p>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;1,300&display=swap");

.star {
  position: absolute;
  width: 2px;
  height: 2px;
  background: white;
  border-radius: 50%;
  animation: twinkle var(--d) ease-in-out infinite alternate;
}
@keyframes twinkle {
  from {
    opacity: 0.1;
  }
  to {
    opacity: 0.8;
  }
}

.halo {
  position: absolute;
  top: 38%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 480px;
  height: 240px;
  background: radial-gradient(
    ellipse,
    rgba(180, 100, 30, 0.18) 0%,
    transparent 70%
  );
  pointer-events: none;
  filter: blur(16px);
  z-index: 1;
}

.frame {
  position: absolute;
  inset: 20px;
  border: 1px solid rgba(200, 150, 60, 0.25);
  border-radius: 2px;
  pointer-events: none;
  z-index: 5;
}

.cards-row {
  display: flex;
  justify-content: center;
  gap: 12px; /* Reduced from 24px */
  z-index: 10;
}

.summary-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  border-radius: 10px;
}

.card-face {
  width: 140px;
  height: 224px;
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 32px rgba(0, 0, 0, 0.5);
  animation: fadeUp 0.8s ease both;
}

.card-face img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.card-name {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 13px;
  font-style: italic;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
}

.card-face img.reversed {
  transform: rotate(180deg);
}

.reading-result {
  max-width: min(680px, 90vw);
  max-height: 40vh;
  overflow-y: auto;
  padding: 20px 28px;
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: clamp(14px, 1.8vw, 17px);
  font-weight: 400;
  font-style: italic;
  letter-spacing: 0.08em;
  line-height: 1.9;
  color: rgba(255, 255, 255, 0.75);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 2px;
  text-align: center;
  animation: fadeUp 0.9s 0.3s ease both;
  z-index: 10;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.home-btn {
  position: absolute;
  top: 24px;
  left: 24px;
  padding: 8px 16px;
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  background: rgba(107, 33, 168, 0.2);
  border: 1px solid rgba(168, 85, 247, 0.3);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.home-btn:hover {
  background: rgba(107, 33, 168, 0.4);
  border-color: rgba(168, 85, 247, 0.6);
}

.glow-btn {
  padding: 12px 32px;
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 15px;
  font-style: italic;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.8);
  background: rgba(107, 33, 168, 0.2);
  border: 1px solid rgba(168, 85, 247, 0.5);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  animation: fadeUp 1.1s 0.6s ease both;
  z-index: 10;
}

.glow-btn:hover:not(:disabled) {
  background: rgba(107, 33, 168, 0.4);
  border-color: rgba(168, 85, 247, 0.8);
  box-shadow: 0 0 20px rgba(168, 85, 247, 0.3);
}

.glow-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.detailed-section {
  max-width: min(680px, 90vw);
  padding: 20px 28px;
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: clamp(14px, 1.8vw, 17px);
  font-weight: 400;
  font-style: italic;
  letter-spacing: 0.08em;
  line-height: 1.9;
  color: rgba(255, 255, 255, 0.75);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 2px;
  text-align: center;
  animation: fadeUp 1.2s 0.75s ease both;
  z-index: 10;
  position: relative;
  filter: blur(8px);
  transition: filter 0.6s ease;
}

.detailed-section.unlocked {
  filter: blur(0px);
}

.detailed-content p {
  margin: 0;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: rgba(20, 10, 30, 0.95);
  border: 1px solid rgba(168, 85, 247, 0.3);
  border-radius: 8px;
  padding: 40px 32px;
  max-width: 400px;
  width: 90vw;
  text-align: center;
  position: relative;
  animation: fadeUp 0.4s ease;
}

.modal-content h2 {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 24px;
  font-style: italic;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 12px 0;
  letter-spacing: 0.1em;
}

.modal-subtitle {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 24px 0;
  line-height: 1.6;
}

.email-input {
  width: 100%;
  padding: 12px 16px;
  margin-bottom: 20px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(168, 85, 247, 0.3);
  border-radius: 4px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  font-family: inherit;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.email-input:focus {
  outline: none;
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(168, 85, 247, 0.6);
  box-shadow: 0 0 12px rgba(168, 85, 247, 0.2);
}

.email-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.payment-btn {
  width: 100%;
  padding: 12px 24px;
  background: rgba(107, 33, 168, 0.4);
  border: 1px solid rgba(168, 85, 247, 0.6);
  border-radius: 4px;
  color: rgba(255, 255, 255, 0.9);
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 15px;
  font-style: italic;
  letter-spacing: 0.1em;
  cursor: pointer;
  transition: all 0.3s ease;
}

.payment-btn:hover:not(:disabled) {
  background: rgba(107, 33, 168, 0.6);
  border-color: rgba(168, 85, 247, 0.8);
  box-shadow: 0 0 16px rgba(168, 85, 247, 0.3);
}

.payment-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  font-size: 24px;
  cursor: pointer;
  transition: color 0.3s ease;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: rgba(255, 255, 255, 0.9);
}

.thank-you {
  background: rgba(20, 10, 30, 0.95);
}

.thank-you-message {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.75);
  margin: 16px 0;
  line-height: 1.8;
}

.gratitude-message {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  margin: 12px 0 0 0;
  font-style: italic;
  line-height: 1.7;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 600px) {
  .card-face {
    width: 90px;
    height: 144px;
  }
  .cards-row {
    gap: 12px;
  }
}
</style>
