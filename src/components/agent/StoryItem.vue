<template>
  <div 
    class="story-item rounded-lg p-4 border border-gray-100 shadow-sm cursor-pointer hover:ring-2 hover:ring-blue-200"
    :class="{ 'ring-2 ring-blue-500': isSelected }"
    @click="handleClick"
  >
    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <i :class="`fa-solid ${story.icon} text-${story.iconColor}-500 mr-3`"></i>
        <div>
          <h4 class="font-semibold text-gray-900">{{ story.title }}</h4>
          <p class="text-sm text-gray-600">{{ story.description }}</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <span class="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">{{ story.storyPoints }} SP</span>
        <span :class="`px-2 py-1 bg-${story.statusColor}-100 text-${story.statusColor}-700 rounded text-xs`">
          {{ story.status }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  story: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['click'])

const isSelected = ref(false)

const handleClick = () => {
  isSelected.value = !isSelected.value
  emit('click', props.story)
}
</script>
