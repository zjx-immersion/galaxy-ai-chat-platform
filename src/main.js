import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import './assets/styles/main.css'

// 创建应用实例
const app = createApp(App)

// 创建Pinia实例
const pinia = createPinia()

// 使用插件
app.use(pinia)
app.use(router)

// 挂载应用
app.mount('#app')

// 在应用挂载后初始化stores
import { useModelStore } from './stores/model'
setTimeout(() => {
  const modelStore = useModelStore()
  modelStore.initializeStore()
}, 0)
