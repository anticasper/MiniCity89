<script setup>
import { reactive } from 'vue'

const props = defineProps({
  difficulties: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['start'])

const form = reactive({
  cityName: '',
  mayorName: '',
  difficulty: 'normal'
})

function submit() {
  const cityName = form.cityName.trim()
  const mayorName = form.mayorName.trim()

  if (!cityName || !mayorName) {
    return
  }

  emit('start', {
    cityName,
    mayorName,
    difficulty: form.difficulty
  })
}
</script>

<template>
  <div class="absolute inset-0 z-50 flex items-center justify-center bg-stone-950/75 px-4 py-6 backdrop-blur-sm">
    <section class="w-full max-w-2xl border border-stone-600 bg-stone-900 shadow-2xl shadow-black/50">
      <header class="border-b border-stone-700 bg-stone-950 px-6 py-5">
        <p class="text-xs uppercase tracking-[0.35em] text-stone-400">Nova Partida</p>
        <h2 class="mt-2 text-3xl font-semibold text-stone-100">Fundar uma cidade</h2>
        <p class="mt-2 text-sm text-stone-400">O relógio começa pausado. Defina a prefeitura e o caixa inicial antes de abrir o mapa.</p>
      </header>

      <div class="grid gap-6 p-6">
        <label class="grid gap-2">
          <span class="text-sm font-medium text-stone-200">Nome da cidade</span>
          <input
            v-model="form.cityName"
            type="text"
            maxlength="28"
            class="border border-stone-700 bg-stone-950 px-4 py-3 text-stone-100 outline-none transition focus:border-stone-400"
            placeholder="Ex.: Santa Aurora"
          >
        </label>

        <label class="grid gap-2">
          <span class="text-sm font-medium text-stone-200">Nome do prefeito</span>
          <input
            v-model="form.mayorName"
            type="text"
            maxlength="28"
            class="border border-stone-700 bg-stone-950 px-4 py-3 text-stone-100 outline-none transition focus:border-stone-400"
            placeholder="Ex.: Marina Souza"
          >
        </label>

        <div class="grid gap-3">
          <p class="text-sm font-medium text-stone-200">Dificuldade</p>
          <div class="grid gap-3 md:grid-cols-3">
            <button
              v-for="item in difficulties"
              :key="item.id"
              type="button"
              class="border px-4 py-4 text-left transition"
              :class="form.difficulty === item.id
                ? 'border-stone-100 bg-stone-100 text-stone-950'
                : 'border-stone-700 bg-stone-950 text-stone-200 hover:border-stone-500'"
              @click="form.difficulty = item.id"
            >
              <p class="text-sm font-semibold">{{ item.label }}</p>
              <p class="mt-2 text-xs opacity-80">Caixa inicial: ${{ item.startingMoney }}</p>
            </button>
          </div>
        </div>
      </div>

      <footer class="flex justify-end border-t border-stone-700 bg-stone-950 px-6 py-4">
        <button
          type="button"
          class="border border-stone-100 bg-stone-100 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-white"
          @click="submit"
        >
          Iniciar Cidade
        </button>
      </footer>
    </section>
  </div>
</template>
