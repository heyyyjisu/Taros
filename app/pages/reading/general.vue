<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";

const route = useRoute();

const VALID_CATEGORIES = ["general", "love", "career", "guidance"];
const category = computed(() => route.params.category as string);

const CATEGORY_LABELS: Record<string, string> = {
  general: "General",
  love: "Love & relationships",
  career: "Career & finance",
  guidance: "Guidance",
};

if (!VALID_CATEGORIES.includes(category.value)) {
  navigateTo("/");
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface Card {
  id: number;
  x: number;
  y: number;
  rot: number;
  delay: number;
  state: "shuffle" | "arc" | "hovered" | "selected" | "faded";
}

// ─── State ────────────────────────────────────────────────────────────────────

const stageRef = ref<HTMLDivElement | null>(null);
const stageWidth = ref(600);
const cards = ref<Card[]>([]);
const picked = ref<number[]>([]);
const phase = ref<"shuffling" | "settling" | "picking" | "done">("shuffling");
const statusText = ref("Shuffling the deck...");

let shuffleTimer: ReturnType<typeof setTimeout> | null = null;
let settleTimer: ReturnType<typeof setTimeout> | null = null;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function rnd(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function getArcPos(i: number, total: number, width: number) {
  const spread = Math.min(width * 0.9, 680);
  const progress = i / (total - 1);
  const x = (progress - 0.5) * spread;
  const y = Math.pow((progress - 0.5) * 2, 2) * 32;
  const rot = (progress - 0.5) * 28;
  return { x, y, rot };
}

// ─── Card style binding ───────────────────────────────────────────────────────

function cardStyle(card: Card) {
  const base: Record<string, string | number> = {
    transform: `translate(${card.x}px, ${card.y}px) rotate(${card.rot}deg)`,
    zIndex:
      card.state === "selected"
        ? 300
        : card.state === "hovered"
          ? 200
          : card.id,
  };

  if (card.state === "arc" || card.state === "selected") {
    base.transitionDelay = `${card.delay}ms`;
  } else {
    base.transitionDelay = "0ms";
  }

  if (card.state === "faded") {
    base.opacity = 0.15;
    base.pointerEvents = "none";
  }

  return base;
}

// ─── Shuffle ──────────────────────────────────────────────────────────────────

function initCards() {
  cards.value = Array.from({ length: 78 }, (_, i) => ({
    id: i,
    x: rnd(-20, 20),
    y: rnd(-14, 14),
    rot: rnd(-50, 50),
    delay: 0,
    state: "shuffle" as const,
  }));
}

function runShuffle(count = 0) {
  const max = 6;
  cards.value = cards.value.map((c) => ({
    ...c,
    x: rnd(-22, 22),
    y: rnd(-16, 16),
    rot: rnd(-55, 55),
    state: "shuffle" as const,
  }));

  if (count < max) {
    shuffleTimer = setTimeout(() => runShuffle(count + 1), 200);
  } else {
    shuffleTimer = setTimeout(settleCards, 300);
  }
}

function settleCards() {
  phase.value = "settling";
  const w = stageWidth.value;

  cards.value = cards.value.map((c, i) => {
    const pos = getArcPos(i, 78, w);
    return {
      ...c,
      x: pos.x,
      y: pos.y,
      rot: pos.rot,
      delay: i * 6,
      state: "arc" as const,
    };
  });

  settleTimer = setTimeout(
    () => {
      phase.value = "picking";
      statusText.value = "Choose 3 cards";
    },
    78 * 6 + 900,
  );
}

// ─── Interaction ──────────────────────────────────────────────────────────────

function onCardHover(id: number) {
  if (phase.value !== "picking") return;
  const card = cards.value.find((c) => c.id === id);
  if (!card || card.state === "selected") return;
  const pos = getArcPos(id, 78, stageWidth.value);
  card.x = pos.x;
  card.y = pos.y - 20;
  card.rot = pos.rot;
  card.state = "hovered";
}

function onCardLeave(id: number) {
  if (phase.value !== "picking") return;
  const card = cards.value.find((c) => c.id === id);
  if (!card || card.state === "selected") return;
  const pos = getArcPos(id, 78, stageWidth.value);
  card.x = pos.x;
  card.y = pos.y;
  card.rot = pos.rot;
  card.state = "arc";
}

function onCardClick(id: number) {
  if (phase.value !== "picking") return;
  if (picked.value.length >= 3) return;
  const card = cards.value.find((c) => c.id === id);
  if (!card || card.state === "selected") return;

  picked.value = [...picked.value, id];
  const pos = getArcPos(id, 78, stageWidth.value);
  card.x = pos.x;
  card.y = pos.y - 34;
  card.rot = pos.rot;
  card.state = "selected";

  const remaining = 3 - picked.value.length;
  if (remaining === 2) statusText.value = "Choose 2 more cards";
  else if (remaining === 1) statusText.value = "Choose 1 more card";
  else {
    statusText.value = "Your 3 cards are chosen";
    phase.value = "done";
    cards.value = cards.value.map((c) =>
      c.state !== "selected" ? { ...c, state: "faded" as const } : c,
    );
  }
}

// ─── Slot labels ──────────────────────────────────────────────────────────────

const SLOT_LABELS = ["Past", "Present", "Future"];

// ─── Lifecycle ────────────────────────────────────────────────────────────────

onMounted(() => {
  stageWidth.value = stageRef.value?.offsetWidth ?? 600;
  initCards();
  runShuffle();
});

onUnmounted(() => {
  if (shuffleTimer) clearTimeout(shuffleTimer);
  if (settleTimer) clearTimeout(settleTimer);
});
</script>

<template>
  <div class="page">
    <!-- Background -->
    <div class="bg" />

    <!-- Header -->
    <div class="header">
      <NuxtLink to="/" class="back-link">
        <span class="back-arrow">&#8592;</span> Back
      </NuxtLink>
      <span class="category-label">{{ CATEGORY_LABELS[category] }}</span>
    </div>

    <!-- Stage: card spread -->
    <div class="stage-wrap">
      <div ref="stageRef" class="stage">
        <div
          v-for="card in cards"
          :key="card.id"
          class="card"
          :class="[`state-${card.state}`]"
          :style="cardStyle(card)"
          @mouseenter="onCardHover(card.id)"
          @mouseleave="onCardLeave(card.id)"
          @click="onCardClick(card.id)"
        >
          <div class="card-face">
            <div class="card-pip" />
          </div>
        </div>
      </div>
    </div>

    <!-- Status + picked slots -->
    <div class="bottom">
      <p class="status">{{ statusText }}</p>

      <div class="picked-row">
        <div v-for="(label, i) in SLOT_LABELS" :key="label" class="slot-wrap">
          <div class="slot" :class="{ filled: picked.length > i }">
            <div v-if="picked.length > i" class="slot-card">
              <div class="slot-pip" />
            </div>
          </div>
          <span class="slot-label">{{ label }}</span>
        </div>
      </div>

      <NuxtLink
        v-if="phase === 'done'"
        :to="`/reading/${category}/result?cards=${picked.join(',')}`"
        class="reveal-btn"
      >
        Reveal reading
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Shrikhand&family=Cormorant+Garamond:ital,wght@0,300;1,300&display=swap");

/* ── Layout ─────────────────────────────────────────────────────────────────── */

.page {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.bg {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse at 50% 30%,
    #2a0a3e 0%,
    #0d0015 55%,
    #000 100%
  );
  z-index: 0;
}

/* ── Header ─────────────────────────────────────────────────────────────────── */

.header {
  position: relative;
  z-index: 10;
  width: 100%;
  padding: 20px 28px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.back-link {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 13px;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.3);
  text-decoration: none;
  transition: color 0.2s;
}

.back-link:hover {
  color: rgba(255, 255, 255, 0.6);
}

.back-arrow {
  margin-right: 4px;
}

.category-label {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 13px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(200, 150, 60, 0.6);
}

/* ── Stage ──────────────────────────────────────────────────────────────────── */

.stage-wrap {
  position: relative;
  z-index: 10;
  width: 100%;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ── Cards ──────────────────────────────────────────────────────────────────── */

.card {
  position: absolute;
  width: 46px;
  height: 76px;
  border-radius: 4px;
  background: #130820;
  border: 1px solid #7a5c2e;
  will-change: transform, opacity;
  transition:
    transform 0.18s ease,
    opacity 0.5s ease;
}

.card-face {
  width: 100%;
  height: 100%;
  border-radius: 3px;
  border: 1px solid rgba(200, 150, 60, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-pip {
  width: 10px;
  height: 10px;
  border: 1px solid rgba(200, 150, 60, 0.35);
  border-radius: 50%;
}

/* Shuffle - fast jitter transition */
.card.state-shuffle {
  transition: transform 0.16s ease-in-out;
  cursor: default;
}

/* Settling into arc - slow spring */
.card.state-arc {
  transition:
    transform 0.75s cubic-bezier(0.34, 1.1, 0.64, 1),
    opacity 0.4s ease;
  cursor: pointer;
}

/* Hovered */
.card.state-hovered {
  transition: transform 0.15s ease;
  cursor: pointer;
  border-color: rgba(200, 150, 60, 0.8);
}

/* Selected */
.card.state-selected {
  transition: transform 0.35s cubic-bezier(0.34, 1.3, 0.64, 1);
  border-color: #c8963c;
  background: #1e0d35;
  cursor: default;
}

/* Faded out after 3 picked */
.card.state-faded {
  opacity: 0.12;
  pointer-events: none;
  transition: opacity 0.6s ease;
}

/* ── Bottom area ─────────────────────────────────────────────────────────────── */

.bottom {
  position: relative;
  z-index: 10;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 24px 32px;
  gap: 16px;
}

.status {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-style: italic;
  font-size: 16px;
  color: rgba(255, 255, 255, 0.4);
  letter-spacing: 0.06em;
  text-align: center;
  transition: opacity 0.4s;
  height: 22px;
}

/* ── Picked slots ───────────────────────────────────────────────────────────── */

.picked-row {
  display: flex;
  gap: 20px;
  justify-content: center;
  align-items: flex-start;
}

.slot-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.slot {
  width: 52px;
  height: 86px;
  border-radius: 4px;
  border: 1px dashed rgba(200, 150, 60, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.3s;
}

.slot.filled {
  border-style: solid;
  border-color: rgba(200, 150, 60, 0.55);
  background: rgba(30, 13, 53, 0.6);
}

.slot-card {
  width: 38px;
  height: 62px;
  border-radius: 3px;
  background: #130820;
  border: 1px solid #c8963c;
  display: flex;
  align-items: center;
  justify-content: center;
}

.slot-pip {
  width: 8px;
  height: 8px;
  border: 1px solid rgba(200, 150, 60, 0.6);
  border-radius: 50%;
}

.slot-label {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.25);
}

/* ── Reveal button ──────────────────────────────────────────────────────────── */

.reveal-btn {
  padding: 11px 32px;
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(255, 225, 150, 0.9);
  background: rgba(200, 150, 60, 0.07);
  border: 1px solid rgba(200, 150, 60, 0.4);
  border-radius: 2px;
  text-decoration: none;
  animation: fadeUp 0.6s ease both;
  transition:
    background 0.3s,
    border-color 0.3s;
}

.reveal-btn:hover {
  background: rgba(200, 150, 60, 0.14);
  border-color: rgba(200, 150, 60, 0.7);
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
