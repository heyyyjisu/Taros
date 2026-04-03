<script setup lang="ts"></script>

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
      <h1 class="taros-title">Taros</h1>

      <div class="divider" />

      <p class="taros-sub">
        Breathe, and focus <br />
        Draw your cards
      </p>

      <nav class="flex flex-wrap gap-3 justify-center">
        <NuxtLink to="/reading/general" class="taros-btn">General</NuxtLink>
        <NuxtLink to="/reading/love" class="taros-btn"
          >Love &amp; relationships</NuxtLink
        >
        <NuxtLink to="/reading/career" class="taros-btn"
          >Career &amp; finance</NuxtLink
        >
        <NuxtLink to="/reading/guidance" class="taros-btn">Guidance</NuxtLink>
      </nav>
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

/* Title */
.taros-title {
  font-family: "Shrikhand", cursive;
  font-size: clamp(64px, 10vw, 96px);
  color: #fff;
  letter-spacing: 0.18em;
  margin: 0 0 4px;
  text-shadow:
    0 0 60px rgba(200, 130, 60, 0.35),
    0 2px 32px rgba(0, 0, 0, 0.6);
  animation: fadeUp 0.9s ease both;
}

/* Divider */
.divider {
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
  line-height: 1.9;
  margin: 0 0 44px;
  letter-spacing: 0.04em;
  animation: fadeUp 0.9s 0.2s ease both;
}

/* Nav buttons */
.taros-btn {
  position: relative;
  padding: 11px 26px;
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0.14em;
  text-transform: uppercase;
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
</style>
