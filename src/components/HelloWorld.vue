<script setup lang="ts">
defineProps<{
  msg: string
}>()
// 1. 导入组合式 API
import { ref, onMounted, onBeforeUnmount } from 'vue'

// 2. 状态 (State) - 使用 ref 来创建响应式变量
const version = ref('loading...')
const menuMessage = ref('N/A')

// 3. 方法 (Methods) - 只是普通的 JavaScript 函数
// 它们会自动暴露给 <template>
async function showVersion() {
  // 检查 API 是否已在 preload.js 中成功注入
  if (window.electronApi) {
    // 访问 ref 的值需要 .value
    version.value = await window.electronApi.getVersion()
  } else {
    version.value = 'Error: API not found'
    console.error('window.electronApi is not defined. Check your preload.js script.')
  }
}

function sendNotify() {
  if (window.electronApi) {
    window.electronApi.sendNotification('这是来自 Vue 的消息!')
  }
}

// --- 监听与清理 ---

// 用于存储清理函数，以便在组件卸载时调用
let cleanupMenuListener: (() => void) | null = null

// 4. 生命周期钩子 (Lifecycle Hooks)
onMounted(() => {
  if (window.electronApi) {
    // onMenuClick 在 preload.js 中被定义为返回一个“取消订阅”函数
    cleanupMenuListener = window.electronApi.onMenuClick((message) => {
      console.log('Vue received menu click:', message)
      menuMessage.value = message
    })
  }
})

// 在组件卸载前，清理监听器，防止内存泄漏
onBeforeUnmount(() => {
  if (cleanupMenuListener) {
    console.log('Cleaning up menu listener')
    cleanupMenuListener() // 调用 preload.js 中返回的清理函数
  }
})
</script>

<template>
  <div class="greetings">
    <h1 class="green">{{ msg }}</h1>
    <h3>
      You’ve successfully created a project with
      <a href="https://vite.dev/" target="_blank" rel="noopener">Vite</a> +
      <a href="https://vuejs.org/" target="_blank" rel="noopener">Vue 3</a>. What's next?
    </h3>
    <div>
      <h2>与 Electron 通信</h2>

      <button @click="showVersion">获取版本</button>
      <p>应用版本: {{ version }}</p>

      <button @click="sendNotify">发送通知</button>

      <p>来自主菜单的消息: {{ menuMessage }}</p>
    </div>
  </div>
</template>

<style scoped>
h1 {
  font-weight: 500;
  font-size: 2.6rem;
  position: relative;
  top: -10px;
}

h3 {
  font-size: 1.2rem;
}

.greetings h1,
.greetings h3 {
  text-align: center;
}

@media (min-width: 1024px) {
  .greetings h1,
  .greetings h3 {
    text-align: left;
  }
}
</style>
