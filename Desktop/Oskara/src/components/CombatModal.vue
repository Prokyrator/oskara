<template>
  <ModalWindow :show="combat.inCombat" title="⚔️ Бой" @close="combat.closeCombat()">
    <div class="combat-layout" v-if="combat.monster">
      <div class="combat-player">
        <div class="metal-plate">{{ player.name }} [{{ player.level }}]</div>
        <div>HP: {{ player.hp }}/{{ player.maxHp }}</div>
        <div v-if="!combat.ended" class="combat-checkboxes">
          <p>Цели атаки:</p>
          <label v-for="z in combat.zones" :key="'atk'+z" class="combat-checkbox">
            <input type="checkbox" :value="z" v-model="combat.playerTargets"> {{ combat.zoneNames[z] }}
          </label>
          <p>Блок:</p>
          <label v-for="z in combat.zones" :key="'blk'+z" class="combat-checkbox">
            <input type="checkbox" :value="z" v-model="combat.playerBlocks"> {{ combat.zoneNames[z] }}
          </label>
        </div>
      </div>
      <div class="combat-center">
        <div class="combat-log">
          <div v-for="(l, i) in combat.log.slice(-10)" :key="i" class="log-line">{{ l }}</div>
        </div>
      </div>
      <div class="combat-monster">
        <div class="metal-plate">{{ combat.monster.isBoss ? '☠️ ' : combat.monster.isElite ? '⭐ ' : '' }}{{ combat.monster.name }} [{{ combat.monster.level }}]</div>
        <div>HP: {{ combat.monster.hp }}/{{ combat.monster.maxHp }}</div>
      </div>
    </div>
    <div style="text-align:center;margin-top:12px;">
      <button v-if="!combat.ended" @click="doTurn" class="search-btn">⚔️ Ход</button>
      <button v-if="combat.ended" @click="combat.closeCombat()" class="search-btn">Закрыть</button>
    </div>
  </ModalWindow>
</template>

<script setup lang="ts">
import { useCombatStore } from '../stores/combatStore'
import { usePlayerStore } from '../stores/player'
import ModalWindow from './ModalWindow.vue'

const combat = useCombatStore()
const player = usePlayerStore()

function doTurn() {
    combat.monsterTargets = [combat.zones[Math.floor(Math.random() * combat.zones.length)]]
    combat.monsterBlocks = [combat.zones[Math.floor(Math.random() * combat.zones.length)]]
    combat.executeTurn()
}
</script>