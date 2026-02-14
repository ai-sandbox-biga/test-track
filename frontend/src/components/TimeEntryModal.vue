<script setup lang="ts">
import { ref, onMounted } from 'vue';

const props = defineProps<{
  date: string;
  startTime: string;
  endTime: string;
}>();

const emit = defineEmits<{
  save: [title: string, color: string];
  cancel: [];
}>();

const title = ref('');
const color = ref('#4f46e5');
const titleInput = ref<HTMLInputElement | null>(null);

const COLORS = ['#4f46e5', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#be185d', '#65a30d'];

function onSave() {
  if (!title.value.trim()) return;
  emit('save', title.value.trim(), color.value);
}

onMounted(() => {
  titleInput.value?.focus();
});
</script>

<template>
  <div class="modal-overlay" @click.self="emit('cancel')">
    <div class="modal">
      <h3>Neuer Zeiteintrag</h3>
      <div class="meta">
        <span>{{ date }}</span>
        <span>{{ startTime }} – {{ endTime }}</span>
      </div>

      <label class="field">
        <span>Titel</span>
        <input
          ref="titleInput"
          v-model="title"
          type="text"
          placeholder="z.B. Meeting, Coding, Pause..."
          @keydown.enter="onSave"
        />
      </label>

      <div class="field">
        <span>Farbe</span>
        <div class="color-picker">
          <button
            v-for="c in COLORS"
            :key="c"
            class="color-swatch"
            :class="{ active: color === c }"
            :style="{ background: c }"
            @click="color = c"
          ></button>
        </div>
      </div>

      <div class="actions">
        <button class="btn btn-cancel" @click="emit('cancel')">Abbrechen</button>
        <button class="btn btn-save" @click="onSave" :disabled="!title.trim()">Speichern</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 360px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal h3 {
  margin-bottom: 8px;
  font-size: 18px;
}

.meta {
  display: flex;
  gap: 12px;
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 20px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.field span {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.field input {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
}

.field input:focus {
  border-color: #4f46e5;
  box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.15);
}

.color-picker {
  display: flex;
  gap: 8px;
}

.color-swatch {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  transition: transform 0.1s;
}

.color-swatch.active {
  border-color: #1f2937;
  transform: scale(1.15);
}

.color-swatch:hover {
  transform: scale(1.1);
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
}

.btn-cancel {
  background: #f3f4f6;
  color: #374151;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-save {
  background: #4f46e5;
  color: white;
}

.btn-save:hover {
  background: #4338ca;
}

.btn-save:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
