<script setup lang="ts">
import tarotBack from "/images/TarotBack.png";
</script>
<template>
  <div class="tarotCardBack">
    <img class="group" alt="Group" :src="tarotBack" />
  </div>
</template>
<style>
.tarotCardBack .group {
  height: 100%;
  left: 0;
  position: absolute;
  top: 0;
  width: 100%;
}
</style>
