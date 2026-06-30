<template>
  <div style="text-align:center;">
    <div class="town-actions">
      <button class="search-btn" @click="heal">🏥 Лечение</button>
      <button class="search-btn" @click="openShop = !openShop">🏪 Магазин</button>
    </div>
    <div v-if="openShop" style="margin-top:16px;">
      <ShopPanel />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePlayerStore } from '../stores/player'
import ShopPanel from './ShopPanel.vue'

const props = defineProps<{ zone: string }>()
const emit = defineEmits(['close'])
const p = usePlayerStore()
const openShop = ref(false)

function heal() {
    p.hp = p.maxHp
    p.saveToStorage()
}
</script>