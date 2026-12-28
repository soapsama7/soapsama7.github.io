<script setup>
import { theme } from '../composables/themes'
import { cover } from '../../data/cover'

// x、y、倾角、大小、色阶。间隔留给封面题句。
const petals = [
  [108,362,38,.92,1], [173,277,-22,.42,0], [201,192,10,.67,2],
  [292,142,24,.48,1], [492,93,75,.43,0],
  [619,100,-38,.62,1], [710,79,37,1.04,0], [762,102,112,.4,2],
  [815,144,61,.7,1], [899,187,15,.32,0],
  [794,308,-19,.45,0], [706,392,14,.53,2], [578,439,58,.58,1],
  [364,453,-42,.4,0], [251,424,97,.53,2], [184,420,7,1.17,0],
]
const petalColors = ['#d45b80','#fffcf4','#e397aa']
const leaves = [[200,158,15,.4],[232,162,-36,.24],[470,112,62,.32],
  [854,238,112,.47],[727,374,6,.44],[648,414,52,.26],[382,407,99,.38],[122,275,39,.35]]
</script>

<template>
  <svg class="wind" viewBox="0 0 1000 540" aria-hidden="true">
    <path id="breeze-caption" d="M212 152 Q352 52 557 92" fill="none"/>
    <text class="caption" lang="ja" text-anchor="middle" fill="currentColor">
      <textPath href="#breeze-caption" startOffset="50%">{{cover.arcCaption[theme.id]}}</textPath>
    </text>
    <g class="air" stroke="currentColor" fill="none" stroke-linecap="round">
      <path d="M50 293C171 268 155 94 466 126" stroke-dasharray="2 7"/>
      <path d="M86 315Q167 281 193 211M262 155Q291 137 345 129" opacity=".58"/>
      <path d="M476 424C631 442 802 376 898 241Q951 168 968 172" opacity=".6"/>
      <path d="M289 402C438 488 772 462 913 248" stroke-dasharray="2 8"/>
      <path d="M615 416Q716 393 769 349"/>
    </g>
    <Transition name="season">
      <g :key="theme.id">
        <g v-if="theme.id==='sky'" class="garden">
          <path fill="#ffcf58" d="M626 108a62 62 0 0 1 124 0Z"/>
          <use href="#wind-cloud" transform="translate(633 114) scale(.89)"/>
          <use href="#wind-cloud" transform="translate(54 414) scale(.7)"/>
          <use href="#wind-cloud" transform="translate(287 438) scale(.42)" opacity=".74"/>
          <use href="#wind-cloud" transform="translate(827 297) scale(.43)" opacity=".74"/>
          <g class="birds">
            <use href="#wind-bird" transform="translate(169 164) rotate(-13) scale(.62)"/>
            <use href="#wind-bird" transform="translate(209 172) rotate(12) scale(.34)"/>
            <use href="#wind-bird" transform="translate(687 383) rotate(-9) scale(.45)"/>
          </g>
        </g>
        <g v-else-if="theme.id==='sakura'" class="loose blossom">
          <g v-for="([x,y,angle,size,tone],i) in petals" :key="i"
             :transform="'translate('+x+' '+y+') rotate('+angle+') scale('+size+')'">
            <use :href="i%4===1?'#wind-fold':'#wind-petal'" :color="petalColors[tone]"
                 :style="{'--delay':-i*1.73+'s','--period':(7+i%5)+'s'}"/>
          </g>
        </g>
        <g v-else>
          <g class="garden twigs">
            <use href="#wind-sprig" transform="translate(43 464) rotate(1) scale(.83)"/>
            <use href="#wind-sprig" transform="translate(967 49) rotate(170) scale(.94)"/>
          </g>
          <g class="loose">
            <g v-for="([x,y,r,s],i) in leaves" :key="i"
               :transform="'translate('+x+' '+y+') rotate('+r+') scale('+s+')'">
              <use href="#wind-leaf"
                :style="{'--delay':-i*1.37+'s'}" :color="i%3===1?'#fffdf3':i%3?'var(--poster-corner)':'var(--poster-planet)'"/>
            </g>
          </g>
        </g>
      </g>
    </Transition>
    <g class="plane">
      <path d="M566 433C644 499 777 442 759 414C739 380 694 480 846 391" fill="none" stroke="currentColor" stroke-dasharray="4 6" opacity=".58"/>
      <g transform="translate(869 378) rotate(-14) scale(.89)"><use href="#wind-plane"/></g>
    </g>
  </svg>
</template>

<style scoped>
.wind{position:absolute;inset:0;width:100%;height:100%;overflow:visible;color:var(--poster-accent)}
.caption{font:500 16px var(--serif);letter-spacing:5px}
.air{opacity:.56}
@media(prefers-reduced-motion:no-preference){
  .season-enter-active,.season-leave-active{transition:opacity .5s,translate .55s}
  .season-enter-from{opacity:0;translate:-18px 8px}
  .season-leave-to{opacity:0;translate:20px -8px}
  .wind{animation:open .92s ease-out}
  .garden,.loose,.plane{transform:translate(calc(var(--dx,0px)*var(--depth)),calc(var(--dy,0px)*var(--depth)));transition:transform .8s ease-out}
  .garden{--depth:-7}
  .loose{--depth:17}
  .plane{--depth:12}
  .plane use{animation:glide 5s ease-in-out infinite alternate}
  .plane path,.air path[stroke-dasharray]{animation:blow 20s linear infinite}
  .loose use{transform-box:fill-box;transform-origin:center}
  .birds{animation:sway 6s ease-in-out infinite alternate}
  .garden use{animation:sway 9s ease-in-out infinite alternate}
  .loose use{animation:fall 6s var(--delay,-2s) ease-in-out infinite alternate}
  .blossom use{animation-name:float-petal;animation-duration:var(--period)}
  @keyframes float-petal{
    from{translate:-10px 7px;rotate:-16deg}
    48%{translate:4px -12px;rotate:18deg;scale:1 .73}
    to{translate:21px 3px;rotate:45deg}
  }
  :global(.stage:has(.music[data-playing]) .wind .loose use){animation-duration:3.8s}
  @keyframes open{from{opacity:0;translate:-22px 8px}}
  @keyframes sway{to{translate:9px -5px}}
  @keyframes blow{to{stroke-dashoffset:-180}}
  @keyframes fall{from{translate:-8px 1px;rotate:-11deg}55%{translate:5px -11px;rotate:14deg}to{translate:17px 3px;rotate:29deg}}
  @keyframes glide{to{translate:10px -11px;rotate:6deg}}
}
@media(max-aspect-ratio:4/5){
  .caption{font-size:23px}
  .blossom{scale:.88 1.14;transform-origin:500px 270px}
  .garden{scale:.84;transform-origin:500px 270px}
  .twigs>use{transform-origin:0 0}
  .twigs>use:first-child{transform:translate(48px,563px) scale(1.12)}
  .twigs>use:last-child{transform:translate(961px,-62px) rotate(170deg) scale(1.15)}
  .plane{translate:-122px 74px}
}
</style>
