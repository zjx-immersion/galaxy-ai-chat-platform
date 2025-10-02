<template>
  <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-lg">
    <h3 class="text-lg font-bold text-gray-900 mb-4">项目概览</h3>
    <div class="grid grid-cols-4 gap-4">
      <div class="text-center">
        <div class="text-2xl font-bold text-blue-500">{{ stats.totalEpics }}</div>
        <div class="text-sm text-gray-600">Epic总数</div>
      </div>
      <div class="text-center">
        <div class="text-2xl font-bold text-green-500">{{ stats.totalStories }}</div>
        <div class="text-sm text-gray-600">Story总数</div>
      </div>
      <div class="text-center">
        <div class="text-2xl font-bold text-orange-500">{{ stats.totalStoryPoints }}</div>
        <div class="text-sm text-gray-600">总故事点</div>
      </div>
      <div class="text-center">
        <div class="text-2xl font-bold text-purple-500">{{ stats.completionPercentage }}%</div>
        <div class="text-sm text-gray-600">完成进度</div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  stats: {
    type: Object,
    required: true
  }
})
</script>
