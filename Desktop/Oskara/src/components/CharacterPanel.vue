<template>
  <div class="char-layout">
    <div class="char-image"><img src="/assets/intfon.png" alt="Персонаж"></div>
    <div class="char-info">
      <div class="metal-plate">Персонаж</div>
      <div class="stat-row"><span>Имя</span><span>{{ p.name }}</span></div>
      <div class="stat-row"><span>Уровень</span><span>{{ p.level }}</span></div>
      <div class="stat-row"><span>HP</span><span>{{ p.hp }}/{{ p.maxHp }}</span></div>
      <div class="stat-row"><span>Очки</span><span style="color:#55aa33;">{{ p.freePoints }}</span></div>
      <div class="metal-plate">Характеристики</div>
      <div class="stat-row"><span title="Сила: +крит, +макс.урон">💪 Сила</span><span>{{ p.str }} <button @click="p.addStat('str')">+</button> <button @click="p.removeStat('str')">-</button></span></div>
      <div class="stat-row"><span title="Ловкость: +уворот">🏃 Ловкость</span><span>{{ p.dex }} <button @click="p.addStat('dex')">+</button> <button @click="p.removeStat('dex')">-</button></span></div>
      <div class="stat-row"><span title="Интуиция: +меткость, +мин.урон">🧠 Интуиция</span><span>{{ p.int }} <button @click="p.addStat('int')">+</button> <button @click="p.removeStat('int')">-</button></span></div>
      <div class="stat-row"><span title="Выносливость: +HP">❤️ Выносливость</span><span>{{ p.vit }} <button @click="p.addStat('vit')">+</button> <button @click="p.removeStat('vit')">-</button></span></div>
      <button class="search-btn" @click="resetStats" style="margin-top:8px;">🔄 Сбросить статы</button>
      <div class="metal-plate">Параметры</div>
      <div class="stat-row"><span>Меткость</span><span>+{{ p.accuracy - 100 }}%</span></div>
      <div class="stat-row"><span>Крит</span><span>{{ p.crit }}%</span></div>
      <div class="stat-row"><span>Уворот</span><span>{{ p.evasion }}%</span></div>
      <div class="stat-row"><span>Урон</span><span>{{ p.minDamage }}-{{ p.maxDamage }}</span></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePlayerStore } from '../stores/player'

const p = usePlayerStore()

function resetStats() {
    const total = (p.str - 1) + (p.dex - 1) + (p.int - 1) + (p.vit - 1)
    if (total === 0 || confirm(`Сбросить ${total} очков?`)) p.resetStats()
}
</script>