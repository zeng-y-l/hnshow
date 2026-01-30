<script setup lang="ts">
import { ref } from 'vue'
import { request } from './req'
import type { Item } from './req'
import RenderItem from './RenderItem.vue'
import { itemToMarkdown } from './md'

type State =
  | { type: 'idle' }  // 初始状态，既不在等待，也没有数据
  | { type: 'loading'; controller: AbortController }
  | { type: 'success'; data: Item }
  | { type: 'error'; error: unknown }

const state = ref<State>({ type: 'idle' })
const inputId = ref<string>('')
const mode = ref<'html' | 'markdown'>('html') // 重命名渲染选项

const handleInputChange = () => {
  const matches = inputId.value.match(/\d+$/)
  inputId.value = matches?.[0] ?? ''
}

// 发起请求
const fetchData = async (id: string) => {
  if (state.value.type === 'loading') {
    state.value.controller.abort()
  }

  if (!id) {
    state.value = { type: 'idle' }
    return
  }

  const controller = new AbortController()
  state.value = { type: 'loading', controller }

  try {
    const data: Item = await request(id, controller.signal)
    state.value = { type: 'success', data }
  } catch (err: unknown) {
    console.log(err)
    if (!controller.signal.aborted) {
      state.value = { type: 'error', error: err }
    }
  }
}
</script>

<template>
  <div>
    <form @submit.prevent="() => fetchData(inputId)">
      <div>
        <label>
          ID：
          <input v-model="inputId" @change="handleInputChange" placeholder="请输入" />
        </label>
        <button type="submit">获取数据</button>
      </div>
    </form>
    <label>
      渲染模式：
      <select v-model="mode">
        <option value="html">渲染 HTML</option>
        <option value="markdown">转为 Markdown</option>
      </select>
    </label>

    <p v-if="state.type === 'idle'">请输入 Hacker News 的 ID 或 URL 并点击「获取数据」</p>
    <p v-if="state.type === 'loading'">加载中……</p>
    <p v-else-if="state.type === 'error'">错误：{{ String(state.error) || '未知错误' }}</p>
    <div v-else-if="state.type === 'success'">
      <!-- HTML 模式 -->
      <RenderItem v-if="mode === 'html'" :item="state.data" />

      <!-- Markdown 模式 -->
      <textarea v-else-if="mode === 'markdown'" :value="itemToMarkdown(state.data)" readonly></textarea>
    </div>
  </div>
</template>