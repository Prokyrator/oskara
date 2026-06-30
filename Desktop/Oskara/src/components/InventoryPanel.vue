<template>
  <div style="display:flex;gap:20px;">
    <div style="width:180px;">
      <div style="background:linear-gradient(180deg,#3a2a1a,#1a0e08);border:2px solid #5a3a2a;border-radius:4px;padding:6px 12px;color:#e8d5b8;text-align:center;font-weight:700;">Экипировка</div>
      <div v-for="(val, key) in inv.equipment" :key="key" style="display:flex;justify-content:space-between;padding:3px 0;color:#c8b8a8;font-size:12px;">
        <span style="color:#8a7a6a;">{{ slotNames[key] }}:</span>
        <span>{{ val ? inv.getItemName(val) : '-' }}</span>
        <button v-if="val" @click="inv.unequipSlot(key)" style="color:#ff6666;background:none;border:1px solid #5a1a1a;border-radius:3px;font-size:10px;cursor:pointer;">Снять</button>
      </div>
    </div>
    <div style="flex:1;">
      <div style="background:linear-gradient(180deg,#3a2a1a,#1a0e08);border:2px solid #5a3a2a;border-radius:4px;padding:6px 12px;color:#e8d5b8;text-align:center;font-weight:700;">Рюкзак</div>
      <div v-if="inv.inventory.length === 0" style="color:#8a7a6a;">Пусто</div>
      <div v-for="item in inv.inventory" :key="item.id" style="padding:4px;border-bottom:1px solid #2a1a12;color:#c8b8a8;font-size:12px;">
        {{ inv.getItemName(item.id) }} {{ item.stackable ? '(x' + item.quantity + ')' : '' }}
        <select @change="e => equip(item.id, (e.target as HTMLSelectElement).value)" style="background:#0f0c0a;color:#e8d5b8;border:1px solid #3a2a1a;font-size:10px;margin-left:8px;">
          <option value="">— Надеть —</option>
          <option value="weapon1">Оружие 1</option>
          <option value="weapon2">Оружие 2</option>
          <option value="head">Голова</option>
          <option value="body">Тело</option>
          <option value="arms">Руки</option>
          <option value="belt">Пояс</option>
          <option value="legs">Ноги</option>
          <option value="feet">Ступни</option>
          <option value="ring1">Кольцо 1</option>
          <option value="amulet">Амулет</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useInventoryStore } from '../stores/inventoryStore'

const inv = useInventoryStore()

const slotNames: Record<string, string> = {
    head: 'Голова', body: 'Тело', arms: 'Руки', belt: 'Пояс', legs: 'Ноги', feet: 'Ступни',
    weapon1: 'Оружие 1', weapon2: 'Оружие 2',
    ring1: 'Кольцо 1', ring2: 'Кольцо 2', ring3: 'Кольцо 3', ring4: 'Кольцо 4', ring5: 'Кольцо 5',
    amulet: 'Амулет'
}

function equip(itemId: string, slot: string) {
    if (!slot) return
    inv.equipItem(itemId, slot)
}
</script>