<template>
  <h3 v-if="item.title">{{ item.title }}</h3>
  <p v-if="item.url">
    <a :href="item.url" target="_blank">{{ item.url }}</a>
  </p>
  <p v-if="item.author">
    <span v-if="item.points !== null">{{ item.points }} points | </span>
    <a :href="`https://news.ycombinator.com/user?id=${item.author}`">{{ item.author }}</a>
    |
    <a :href="`https://news.ycombinator.com/item?id=${item.id}`">{{ item.created_at }}</a>
    <template v-if="item.children.length > 0 || item.type === 'story'"> | {{ item.children.length }} 条评论</template>
  </p>

  <div v-if="item.text" v-html="item.text"></div>

  <ul v-if="item.children.length > 0">
    <li v-for="child in item.children" :key="child.id">
      <RenderItem :item="child" />
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { Item } from './req'
import RenderItem from './RenderItem.vue'

defineProps<{
  item: Item
}>()
</script>