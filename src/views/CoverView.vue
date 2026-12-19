<script setup>
import Poster from '../components/Poster.vue'
import { cover, asset } from '../../data/cover'
</script>

<template>
  <Poster v-if="cover.layout === 'poster'"/>
  <section v-else class="page spread" aria-label="扉页">
    <div class="page__shade"/>
    <div class="print">
      <img :src="asset(cover.photo)" :style="{objectPosition:cover.photoPosition}" alt="">
    </div>
    <p>{{ cover.quote }}</p>
    <img v-if="cover.leftArt" class="flower" :src="asset(cover.leftArt)" alt="">
    <img v-if="cover.rightArt" class="drawing" :src="asset(cover.rightArt)" alt="">
  </section>
</template>
