<script setup>
import PrintPage from '../components/PrintPage.vue'
import { contents } from '../../data/structure'
</script>
<template>
  <PrintPage title="目次" subtitle="ページ一覧" :total="Math.ceil(contents.length/5)">
    <template #default="{page}">
      <ol class="print-list">
        <li v-for="(item,i) in contents.slice((page-1)*5,page*5)" :key="item.path">
          <RouterLink :to="item.path">
            <i>{{String((page-1)*5+i+1).padStart(2,'0')}}</i>
            <span>{{item.title}}</span>
            <small>{{item.desc}}</small> ↗
          </RouterLink>
        </li>
      </ol>
    </template>
  </PrintPage>
</template>
<style scoped>
.print-list small {font:normal 14px var(--serif);max-width:48%}
</style>
