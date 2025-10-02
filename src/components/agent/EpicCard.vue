<template>
  <div class="epic-card rounded-xl p-6 mb-6 border border-gray-200 shadow-lg">
    <div class="flex items-center justify-between mb-4" @click="toggleExpanded">
      <div class="flex items-center cursor-pointer">
        <div :class="`w-10 h-10 bg-${epic.iconColor}-500 rounded-lg flex items-center justify-center mr-4`">
          <i :class="`fa-solid ${epic.icon} text-white`"></i>
        </div>
        <div>
          <h3 class="text-xl font-bold text-gray-900">{{ epic.title }}</h3>
          <p class="text-gray-600">{{ epic.description }}</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <span :class="`px-3 py-1 bg-${epic.priorityColor}-100 text-${epic.priorityColor}-700 rounded-full text-sm font-medium`">
          {{ epic.priority }}
        </span>
        <button class="p-2 text-gray-400 hover:text-gray-600" @click.stop="showEpicMenu">
          <i class="fa-solid fa-ellipsis-v"></i>
        </button>
      </div>
    </div>

    <!-- Stories -->
    <div v-show="isExpanded" class="space-y-3">
      <StoryItem 
        v-for="story in epic.stories" 
        :key="story.id"
        :story="story"
        @click="$emit('story-click', story)"
      />
    </div>

    <!-- Epic Progress -->
    <div v-show="isExpanded" class="mt-4 pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <span class="text-sm text-gray-600">进度</span>
        <span class="text-sm font-medium text-gray-900">{{ epic.progress.completed }}/{{ epic.progress.total }} 完成</span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
        <div 
          :class="`bg-${epic.iconColor}-500 h-2 rounded-full`" 
          :style="`width: ${epic.progress.percentage}%`"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import StoryItem from './StoryItem.vue'

const props = defineProps({
  epic: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['story-click'])

const isExpanded = ref(true)

const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value
}

const showEpicMenu = () => {
  console.log('Show epic menu for:', props.epic.title)
}
</script>
