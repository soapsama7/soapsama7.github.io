<script setup>
import { cover, asset } from '../../data/cover'
import { transparent } from '../composables/background'
</script>

<template>
  <Transition name="scenery">
    <img v-if="transparent && cover.background" class="scenery" alt=""
      :src="asset(cover.background)" :style="{ objectPosition: cover.position,
        '--background-opacity': cover.backgroundOpacity, '--reader-opacity': cover.readerOpacity }">
  </Transition>
</template>

<style scoped>
.scenery {
  position:fixed;inset:0;width:100%;height:100%;object-fit:cover;
  z-index:-1;opacity:var(--background-opacity);pointer-events:none;user-select:none
}
.reader .scenery {opacity:var(--reader-opacity, var(--background-opacity))}
@media (prefers-reduced-motion:no-preference) {
  .scenery-enter-active,.scenery-leave-active {transition:opacity .32s ease}
  .scenery.scenery-enter-from,.scenery.scenery-leave-to {opacity:0}
}
</style>
