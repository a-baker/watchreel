<script setup lang="ts">
    defineProps<{ copied: boolean, url: string }>();
</script>

<template>
    <span role="status">{{ copied ? 'Link copied' : '' }}</span>
    <label v-if="url">Copy this link <input class="field" readonly :value="url" @focus="($event.target as HTMLInputElement).select()"></label>
</template>
