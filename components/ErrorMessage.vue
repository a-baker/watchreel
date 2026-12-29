<script setup lang="ts">
    defineProps({
        message: {
            type: String,
            default: 'We couldn\'t load movies just now.',
        },
    });
    defineEmits(['retry']);
</script>

<template>
    <div class="notice" role="alert">
        <p>{{ message }}</p>
        <button type="button" class="button" @click="$emit('retry')">Try again</button>
    </div>
</template>
