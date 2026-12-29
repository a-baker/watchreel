<script setup lang="ts">
    // Turns while a page is loading
    const { isLoading } = useLoadingIndicator();
</script>

<template>
    <svg :class="{ 'reel-mark': true, 'reel-mark--turning': isLoading }" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
        <path fill="currentColor" fill-rule="evenodd" d="M16 0a16 16 0 1 0 0 32 16 16 0 0 0 0-32Zm0 3.2a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6Zm8.1 5.9a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6Zm-3.1 9.5a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6Zm-10 0a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6ZM7.900 9.100a4.300 4.300 0 1 1 0 8.600 4.300 4.300 0 0 1 0-8.600Z"/>
    </svg>
</template>

<style scoped>
    .reel-mark--turning {
        animation: turn 1.2s linear infinite;
    }

    @keyframes turn {
        to {
            transform: rotate(1turn);
        }
    }
</style>
