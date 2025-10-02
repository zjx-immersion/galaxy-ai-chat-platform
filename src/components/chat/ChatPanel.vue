<template>
  <div class="w-full h-full bg-white flex flex-col shadow-lg">
    <!-- Chat Header -->
    <ChatHeader />

    <!-- Chat Messages -->
    <ChatMessages />

    <!-- Chat Input -->
    <ChatInput />
  </div>
</template>

<script setup>
import ChatHeader from './ChatHeader.vue'
import ChatMessages from './ChatMessages.vue'
import ChatInput from './ChatInput.vue'
</script>
