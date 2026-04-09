<template>
  <button
    class="glow-btn"
    :style="glowStyle"
    v-bind="$attrs"
    @mousemove="handleMouseMove"
    @mouseleave="handleMouseLeave"
  >
    <span class="glow-btn-text"><slot>Click me</slot></span>
  </button>
</template>

<script setup>
import { ref } from "vue";

defineOptions({ inheritAttrs: false });

const glowStyle = ref({});

function handleMouseMove(e) {
  const btn = e.currentTarget;
  const rect = btn.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  glowStyle.value = {
    "--glow-x": `${x}px`,
    "--glow-y": `${y}px`,
    "--glow-opacity": "1",
  };
}

function handleMouseLeave() {
  glowStyle.value = {
    "--glow-opacity": "0",
  };
}
</script>

<style scoped>
.glow-btn {
  position: relative;
  padding: 12px 32px;
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.6);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 9999px;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.3s ease;

  --glow-x: 50%;
  --glow-y: 50%;
  --glow-opacity: 0;
}

.glow-btn::before {
  content: "";
  position: absolute;
  top: var(--glow-y);
  left: var(--glow-x);
  width: 120px;
  height: 120px;
  background: radial-gradient(
    circle,
    rgba(200, 150, 60, 0.45),
    transparent 70%
  );
  transform: translate(-50%, -50%);
  opacity: var(--glow-opacity);
  transition: opacity 0.3s ease;
  pointer-events: none;
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.6);
}

.glow-btn:hover {
  border-color: rgba(200, 150, 60, 0.07);
  color: rgba(255, 255, 255, 0.6);
  background: rgba(200, 150, 60, 0.07);
}

.glow-btn-text {
  position: relative;
  z-index: 1;
}
</style>
