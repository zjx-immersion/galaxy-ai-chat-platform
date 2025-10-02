<template>
  <div class="quality-panel-test p-6">
    <h2 class="text-xl font-bold mb-4">需求质量评估功能区测试</h2>
    
    <div class="mb-4">
      <button 
        @click="showPanel = !showPanel"
        class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        {{ showPanel ? '隐藏' : '显示' }}功能区
      </button>
    </div>

    <div v-if="showPanel" class="border border-gray-300 rounded-lg overflow-hidden" style="height: 600px;">
      <RequirementQualityPanel :step="currentStep" />
    </div>

    <div class="mt-4">
      <h3 class="text-lg font-semibold mb-2">步骤切换</h3>
      <div class="space-x-2">
        <button 
          v-for="(step, index) in steps" 
          :key="index"
          @click="currentStep = index"
          class="px-3 py-1 rounded text-sm"
          :class="currentStep === index ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'"
        >
          步骤{{ index + 1 }}: {{ step }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import RequirementQualityPanel from '@/components/agent/RequirementQualityPanel.vue'

const showPanel = ref(false)
const currentStep = ref(0)

const steps = [
  '评估规则',
  '需求评估', 
  '问题改进'
]
</script>

<style scoped>
.quality-panel-test {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
