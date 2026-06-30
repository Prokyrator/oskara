<template>
  <div class="prof-layout">
    <div class="prof-list">
      <div class="metal-plate">Профессии</div>
      <div v-for="p in profStore.professions" :key="p.id" class="prof-item">
        <div class="prof-info">
          <span class="prof-name">{{ p.name }}</span>
          <span class="prof-level">Ур. {{ p.level }}</span>
        </div>
        <div class="prof-exp-bar"><div class="prof-exp-fill" :style="{width: (p.exp/p.maxExp*100)+'%'}"></div></div>
        <span class="prof-exp-text">{{ p.exp }}/{{ p.maxExp }}</span>
        <button class="search-btn prof-use-btn" @click="useProf(p.id)">Использовать</button>
      </div>
    </div>
    <div class="prof-result">{{ result }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useProfessionStore } from '../stores/professionStore'
import { useMapStore } from '../stores/mapStore'
import { usePlayerStore } from '../stores/player'

const profStore = useProfessionStore()
const mapStore = useMapStore()
const player = usePlayerStore()
const result = ref('')

function useProf(profId: string) {
    const tile = mapStore.gameMap[player.row][player.col]
    result.value = profStore.useProfession(profId, tile.type, tile.object)
}

profStore.load()
</script>