<template>
  <svg class="symbols" width="0" height="0" aria-hidden="true">
    <defs>
      <g id="wind-petal">
        <path d="M0 0C-6-13-1-33 13-39Q17-40 17-31Q26-37 26-30C27-12 11-3 0 0" fill="currentColor"/>
        <path d="M0 0Q15-13 17-31Q26-37 26-30C27-12 11-3 0 0" fill="white" opacity=".3"/>
      </g>
      <path id="wind-fold" d="M0 0C8-21 21-7 40-25C30-3 10-10 0 0" fill="currentColor"/>
      <g id="wind-scatter">
        <use href="#wind-petal" transform="translate(32 -5) rotate(12) scale(1.26)" color="#d15c80"/>
        <use href="#wind-fold" transform="translate(108 -36) rotate(27)" color="#da839c"/>
        <use href="#wind-petal" transform="translate(204 -64) rotate(-37) scale(.58)" color="#ed93aa"/>
      </g>
      <g id="wind-leaf">
        <path d="M0 0Q-6-37 55-48Q47-2 0 0" fill="currentColor"/>
        <path d="M0 0Q29-16 55-48Q47-2 0 0" fill="#f5f0ba" opacity=".34"/>
        <path d="M0 0Q29-16 51-44M20-14L23-30M28-21L43-22" stroke="#f9f6d9" fill="none" stroke-width="1.2"/>
      </g>
      <g id="wind-sprig">
        <path d="M0 0Q97-52 170-39T266-82M62-25Q92-66 78-95M148-41L182-93M110-38L144-2" fill="none" stroke="#486748" stroke-width="2"/>
        <use href="#wind-leaf" transform="translate(32 -15) rotate(58) scale(.85)" color="#8ba951"/>
        <use href="#wind-leaf" transform="translate(55 -23) rotate(-38)" color="#668451"/>
        <use href="#wind-leaf" transform="translate(79 -51) scale(.86)" color="#a2bd71"/>
        <use href="#wind-leaf" transform="translate(80 -86) rotate(-36) scale(.53)" color="#8ca856"/>
        <use href="#wind-leaf" transform="translate(140 -8) rotate(69) scale(.79)" color="#72936a"/>
        <use href="#wind-leaf" transform="translate(161 -63) rotate(-52) scale(.63)" color="#88ad57"/>
        <use href="#wind-leaf" transform="translate(177 -83) rotate(22) scale(.55)" color="#557e53"/>
        <use href="#wind-leaf" transform="translate(169 -39) rotate(44) scale(1.08)" color="#a8bd66"/>
        <use href="#wind-leaf" transform="translate(242 -61) scale(.84)" color="#638957"/>
        <g fill="#c26a36"><circle cx="111" cy="-38" r="6"/><circle cx="124" cy="-46" r="4"/><circle cx="217" cy="-48" r="4"/></g>
      </g>
      <g id="wind-cloud">
        <path d="M0 0Q9-16 43-18Q47-46 79-42C108-102 184-99 195-44Q228-47 239-19Q269-17 278 0Z" fill="#fffdf5"/>
        <path d="M40 0Q56-10 103-13Q141-48 173-24Q187-16 199-17L251 0Z" fill="#e2f4fa"/>
        <path d="M13 9H158M188 9H272M134 17H229" fill="none" stroke="#fffdf6" stroke-width="2"/>
      </g>
      <path id="wind-bird" d="M0 0Q18-1 25 11Q32-1 57-3Q34 3 25 18Q17 5 0 0" fill="currentColor"/>
      <g id="wind-plane">
        <path d="M-49-20L54-19L-15 1Z" fill="#fffdf7"/>
        <path d="M-15 1L54-19L-19 23Z" fill="var(--poster-accent)"/>
        <path d="M-19 23L-6 6L6 11Z" fill="var(--poster-planet)"/>
        <path d="M-7 6L54-19L13 31Z" fill="#fff9e1"/>
      </g>
    </defs>
  </svg>
</template>
<style scoped>.symbols{position:absolute;pointer-events:none;overflow:hidden}</style>
