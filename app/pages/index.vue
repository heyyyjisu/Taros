<script setup lang="ts">
import { ref } from "vue";
import GlowBtn from "@/components/GlowBtn.vue";

const router = useRouter();

const {
  pickRandoms,
  getFanPositions,
  onPickCard,
  selectedCard,
  cardDirection,
  usedCards,
} = useTarot();

const { initialQuestion, response, cards, exchange, userAnswer, cardReading } =
  useReading();

interface CardPosition {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  zIndex: number;
}

const isClicked = ref<boolean>(false);
const showCards = ref<boolean>(false);
const isShuffled = ref<boolean>(false);
const isDeckFadingOut = ref<boolean>(false);
const randomCards = ref<{ cardId: string }[]>([]);
const fanPositions = ref<CardPosition[]>([]);
const round = ref<number>(0);
const pickedCards = ref<string[]>([]);
const showReading = ref<boolean>(false);

const stars = Array.from({ length: 80 }, () => ({
  left: Math.random() * 100 + "%",
  top: Math.random() * 100 + "%",
  "--d": (Math.random() * 3 + 2).toFixed(1) + "s",
  animationDelay: (Math.random() * 4).toFixed(1) + "s",
}));

async function handleSeek(e: Event) {
  e.preventDefault();
  isClicked.value = true;
  isShuffled.value = false;
  isDeckFadingOut.value = false;
  setTimeout(() => {
    showCards.value = true;
    fanPositions.value = getFanPositions(
      10,
      window.innerWidth,
      window.innerHeight,
    );
    randomCards.value = pickRandoms();
    console.log(randomCards.value);
  }, 2500);
}

async function onNext(e: Event) {
  e.preventDefault();
  if (!selectedCard.value) return;
  exchange.value.push({
    aiQuestion: response.value,
    userAnswer: userAnswer.value,
    cardId: selectedCard.value,
    isReversed: cardDirection.value ?? false,
  });
  usedCards.value.push(selectedCard.value);
  pickedCards.value.push(selectedCard.value);
  userAnswer.value = "";
  selectedCard.value = null;
  round.value += 1;
}

function handlePickCard(cardId: string) {
  onPickCard(cardId);
  cards.value.push({
    cardId: selectedCard.value,
    isReversed: cardDirection.value ?? false,
  });
  if (round.value === 2) {
    router.push("/readingSummary?showReading=true");
    showReading.value = true;
    cardReading("reading");
  } else {
    cardReading("followup");
  }
  console.log(round.value, selectedCard.value);
}

function handleDeckAnimationEnd(index: number) {
  if (index !== fanPositions.value.length - 1 || isDeckFadingOut.value) return;

  isDeckFadingOut.value = true;
  setTimeout(() => {
    isShuffled.value = true;
  }, 450);
}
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

    <!-- Warm halo behind title -->
    <div class="halo" aria-hidden="true" />

    <!-- Frame -->
    <div class="frame" aria-hidden="true" />

    <!-- Content -->
    <div class="relative z-10 flex flex-col items-center justify-center h-full">
      <div class="content-stack">
        <div v-if="!isShuffled" class="intro-section">
          <h1 class="taros-title">Taros</h1>

          <div class="divider" />

          <p class="taros-sub">
            Breathe, and focus <br />
            Draw your cards
          </p>

          <textarea
            v-model="initialQuestion"
            class="taros-btn"
            placeholder="What are you thinking now...?"
          />
          <GlowBtn
            @click="handleSeek"
            class="glow-btn-enter"
            :class="{ 'glow-btn-visible': initialQuestion.trim().length > 0 }"
            >Seek for the answer 🔮</GlowBtn
          >
        </div>

        <div
          v-if="isClicked"
          class="dark-screen"
          :class="{ 'dark-screen--dim': showCards }"
        ></div>
        <div
          v-if="showCards && !isShuffled"
          class="deck"
          :class="{ 'deck--fade-out': isDeckFadingOut }"
        >
          <div
            v-for="(position, index) in fanPositions"
            :key="index"
            class="deck-card"
            :style="{
              '--x': `${position.x}px`,
              '--y': `${position.y}px`,
              '--rotate': (index / 9) * 140 - 70 + 'deg',
            }"
            @animationend="handleDeckAnimationEnd(index)"
          >
            <TarotCardBack />
          </div>
        </div>
        <div v-if="isShuffled && !showReading" class="floating-cards">
          <div
            v-for="(card, index) in randomCards"
            :key="card.cardId"
            class="card"
            :style="{ '--pulse-delay': `${index * 0.16}s` }"
            :class="{
              'card-flip':
                card.cardId === selectedCard ||
                pickedCards.includes(card.cardId),
              'card-disabled':
                pickedCards.includes(card.cardId) ||
                (card.cardId !== selectedCard && selectedCard !== null),
            }"
            @click="
              !pickedCards.includes(card.cardId) && handlePickCard(card.cardId)
            "
          >
            <div class="card-inner">
              <div
                v-if="
                  !(
                    card.cardId === selectedCard ||
                    pickedCards.includes(card.cardId)
                  )
                "
                class="card-back"
              >
                <TarotCardBack />
              </div>
              <img
                v-else
                :src="`/images/cards/${card.cardId}.png`"
                class="card-image"
              />
            </div>
          </div>
        </div>
        <div v-if="selectedCard !== null && round < 2" class="question-top">
          <p>{{ response }}</p>
        </div>
        <div v-if="selectedCard !== null && round < 2" class="question-bottom">
          <textarea
            v-model="userAnswer"
            class="taros-btn"
            placeholder="Continue..."
          />
          <GlowBtn @click="onNext" class="glow-btn">
            {{ round === 1 ? "to last draw 🔮" : "Next 🔮" }}
          </GlowBtn>
        </div>
      </div>

      <div
        v-if="isShuffled && selectedCard === null && !showReading"
        class="draw-prompt"
      >
        <p>
          {{
            (round === 0 && "Focus and draw your card") ||
            (round === 1 && "Draw another card") ||
            (round === 2 && "Draw your last card")
          }}
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;1,300&display=swap");

/* Stars */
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

/* Amber halo */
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

/* Frame */
.frame {
  position: absolute;
  inset: 20px;
  border: 1px solid rgba(200, 150, 60, 0.25);
  border-radius: 2px;
  pointer-events: none;
  z-index: 5;
}

/* Content stack — sizes to title width */
.content-stack {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: max-content;
  max-width: calc(100vw - 2rem);
}

/* Title */
.taros-title {
  font-family: "Shrikhand", cursive;
  font-size: clamp(64px, 10vw, 96px);
  color: #fff;
  letter-spacing: 0.18em;
  margin: 0 0 4px;
  white-space: nowrap;
  text-align: center;
  text-shadow:
    0 0 60px rgba(200, 130, 60, 0.35),
    0 2px 32px rgba(0, 0, 0, 0.6);
  animation: fadeUp 0.9s ease both;
}

/* Divider */
.divider {
  align-self: center;
  width: 48px;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(200, 160, 80, 0.6),
    transparent
  );
  margin: 12px auto 20px;
  animation: fadeUp 0.9s 0.1s ease both;
}

/* Subtitle */
.taros-sub {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: clamp(17px, 2.2vw, 22px);
  font-weight: 300;
  font-style: italic;
  color: rgba(255, 255, 255, 0.5);
  text-align: center;
  align-self: center;
  line-height: 1.9;
  margin: 0 0 44px;
  letter-spacing: 0.04em;
  animation: fadeUp 0.9s 0.2s ease both;
}

/* Nav buttons */
.taros-btn {
  position: relative;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  height: 8rem;
  padding: 11px 26px;
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0.14em;
  color: rgba(255, 255, 255, 0.6);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 2px;
  transition:
    color 0.3s,
    background 0.3s,
    border-color 0.3s;
  animation: fadeUp 0.9s 0.35s ease both;
}

.taros-btn:hover {
  color: rgba(255, 225, 150, 0.95);
  border-color: rgba(200, 150, 60, 0.45);
  background: rgba(200, 150, 60, 0.07);
}

.intro-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.glow-btn-enter {
  align-self: center;
  margin-top: 16px;
  opacity: 0;
  pointer-events: none;
  transform: translateY(8px);
  transition:
    opacity 0.4s ease,
    transform 0.4s ease;
}

.glow-btn-visible {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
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

.dark-screen {
  z-index: 100;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: black;
  animation: fadeIn 3s ease-in-out forwards;
}

@keyframes fadeIn {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0.6;
  }
}

.deck {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 101;
  animation: deckAppear 2s ease-out forwards;
  transition:
    opacity 0.45s ease,
    transform 0.45s ease;
}

.deck--fade-out {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.97);
}

@keyframes deckAppear {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) translateY(0px) rotate(0deg);
  }
  50% {
    transform: translate(-50%, -50%) translateY(0) rotate(360deg);
  }
  100% {
    opacity: 1;
    transform: translate(-50%, -50%) translateY(0) rotate(0deg);
  }
}

.deck-card {
  width: 200px;
  height: 320px;
  position: absolute;
  left: -100px;
  top: -160px;
  animation: fanOut 5s ease-out forwards;
  border-radius: 10px;
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.045);
  }
  100% {
    transform: scale(1);
  }
}

@keyframes fanOut {
  0% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(var(--rotate));
  }
  100% {
    transform: rotate(0deg);
  }
}

.floating-cards {
  display: flex;
  justify-content: center;
  position: fixed;
  left: 0;
  width: 100%;
  top: 50%;
  z-index: 102;
  animation: floatDown 2s ease-in forwards;
}

@keyframes floatDown {
  from {
    opacity: 0;
    transform: translateY(calc(-50% - 200px));
  }
  to {
    opacity: 1;
    transform: translateY(-50%);
  }
}

.card {
  width: 200px;
  height: 320px;
  position: relative;
  margin-left: -100px;
  transform-origin: bottom center;
  transition: transform 0.5s ease;
}

.card-inner {
  width: 100%;
  height: 100%;
  transform-origin: center bottom;
  animation: pulse 2.2s ease-in-out infinite;
  animation-delay: var(--pulse-delay, 0s);
}

.card-back {
  width: 100%;
  height: 100%;
  border-radius: 10px;
  position: absolute;
}

.card-front {
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 10px;
  position: absolute;
}

@keyframes flip {
  0% {
    transform: rotateY(0deg);
  }
  60% {
    transform: rotateY(200deg);
  }
  100% {
    transform: rotateY(180deg);
  }
}

.card-flip {
  position: relative;
  z-index: 200;
  border-radius: 10px;
}

.question-top {
  position: fixed;
  top: 8%;
  left: 50%;
  transform: translateX(-50%);
  width: min(6000px, 90vw);
  z-index: 300;
  background: rgba(0, 0, 0, 0.7);
  border: 1px solid rgba(200, 150, 60, 0.45);
  border-radius: 4px;
  padding: 15px;
  color: rgba(255, 255, 255, 0.8);
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: clamp(15px, 2vw, 20px);
  font-style: italic;
  line-height: 1.8;
  text-align: center;
}

.question-bottom {
  position: fixed;
  bottom: 8%;
  left: 50%;
  transform: translateX(-50%);
  width: min(320px, 90vw);
  z-index: 300;
  background: rgba(0, 0, 0, 0.7);
  border: 1px solid rgba(200, 150, 60, 0.45);
  border-radius: 4px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.question-bottom .taros-btn {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.2);
}

.card-disabled {
  pointer-events: none;

  z-index: 1;
  position: relative;
}

.card:first-child {
  margin-left: 0;
}

.card:nth-child(1) {
  transform: rotate(-18deg) translateY(24px);
}
.card:nth-child(2) {
  transform: rotate(-12deg) translateY(12px);
}
.card:nth-child(3) {
  transform: rotate(-6deg) translateY(4px);
}
.card:nth-child(4) {
  transform: rotate(0deg) translateY(0px);
}
.card:nth-child(5) {
  transform: rotate(6deg) translateY(4px);
}
.card:nth-child(6) {
  transform: rotate(12deg) translateY(12px);
}
.card:nth-child(7) {
  transform: rotate(18deg) translateY(24px);
}

.card:nth-child(1):hover {
  transform: rotate(-18deg) translateY(-16px);
}
.card:nth-child(2):hover {
  transform: rotate(-12deg) translateY(-16px);
}
.card:nth-child(3):hover {
  transform: rotate(-6deg) translateY(-16px);
}
.card:nth-child(4):hover {
  transform: rotate(0deg) translateY(-16px);
}
.card:nth-child(5):hover {
  transform: rotate(6deg) translateY(-16px);
}
.card:nth-child(6):hover {
  transform: rotate(12deg) translateY(-16px);
}
.card:nth-child(7):hover {
  transform: rotate(18deg) translateY(-16px);
}

.card:hover {
  transform: translateY(-20px) scale(1.05);
  z-index: 10;
}

@media (max-width: 768px) {
  .draw-prompt {
    bottom: calc(50% + 80px) !important;
    padding: 8px 16px;
    font-size: 12px;
  }
  .taros-btn {
    width: 85vw;
    min-height: 50px;
    max-height: 100px;
    font-size: 13px;
    padding: 10px 12px;
  }
  .deck-card {
    width: 100px;
    height: 160px;
    left: -50px;
    top: -80px;
  }
  .card {
    width: 70px;
    height: 112px;
    margin-left: -28px;
  }
  .card:nth-child(1) {
    transform: rotate(-18deg) translateY(18px);
  }
  .card:nth-child(2) {
    transform: rotate(-12deg) translateY(9px);
  }
  .card:nth-child(3) {
    transform: rotate(-6deg) translateY(3px);
  }
  .card:nth-child(4) {
    transform: rotate(0deg) translateY(0px);
  }
  .card:nth-child(5) {
    transform: rotate(6deg) translateY(3px);
  }
  .card:nth-child(6) {
    transform: rotate(12deg) translateY(9px);
  }
  .card:nth-child(7) {
    transform: rotate(18deg) translateY(18px);
  }
  .card:nth-child(1):hover {
    transform: rotate(-18deg) translateY(-12px);
  }
  .card:nth-child(2):hover {
    transform: rotate(-12deg) translateY(-12px);
  }
  .card:nth-child(3):hover {
    transform: rotate(-6deg) translateY(-12px);
  }
  .card:nth-child(4):hover {
    transform: rotate(0deg) translateY(-12px);
  }
  .card:nth-child(5):hover {
    transform: rotate(6deg) translateY(-12px);
  }
  .card:nth-child(6):hover {
    transform: rotate(12deg) translateY(-12px);
  }
  .card:nth-child(7):hover {
    transform: rotate(18deg) translateY(-12px);
  }
}

@media (min-width: 768px) and (max-width: 1023px) {
  .deck-card {
    width: 160px;
    height: 280px;
    left: -80px;
    top: -140px;
  }
  .card {
    width: 120px;
    height: 192px;
    margin-left: -36px;
  }
  .card:nth-child(1) {
    transform: rotate(-18deg) translateY(20px);
  }
  .card:nth-child(2) {
    transform: rotate(-12deg) translateY(10px);
  }
  .card:nth-child(3) {
    transform: rotate(-6deg) translateY(4px);
  }
  .card:nth-child(4) {
    transform: rotate(0deg) translateY(0px);
  }
  .card:nth-child(5) {
    transform: rotate(6deg) translateY(4px);
  }
  .card:nth-child(6) {
    transform: rotate(12deg) translateY(10px);
  }
  .card:nth-child(7) {
    transform: rotate(18deg) translateY(20px);
  }
  .card:nth-child(1):hover {
    transform: rotate(-18deg) translateY(-14px);
  }
  .card:nth-child(2):hover {
    transform: rotate(-12deg) translateY(-14px);
  }
  .card:nth-child(3):hover {
    transform: rotate(-6deg) translateY(-14px);
  }
  .card:nth-child(4):hover {
    transform: rotate(0deg) translateY(-14px);
  }
  .card:nth-child(5):hover {
    transform: rotate(6deg) translateY(-14px);
  }
  .card:nth-child(6):hover {
    transform: rotate(12deg) translateY(-14px);
  }
  .card:nth-child(7):hover {
    transform: rotate(18deg) translateY(-14px);
  }
}

.draw-prompt {
  position: fixed;
  bottom: calc(50% + 180px);
  left: 0;
  right: 0;
  margin: 0 auto;
  width: fit-content;
  z-index: 300;
  box-sizing: border-box;
  padding: 10px 20px;
  max-width: 90vw;
  color: rgba(255, 255, 255, 0.6);
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: clamp(12px, 1.8vw, 16px);
  font-weight: 400;
  font-style: italic;
  letter-spacing: 0.14em;
  text-align: center;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 2px;
  animation: fadeUp 0.9s 0.35s ease both;
}
</style>
