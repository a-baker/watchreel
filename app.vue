<script setup lang="ts">
    import displayFont from '@fontsource-variable/big-shoulders/files/big-shoulders-latin-wght-normal.woff2?url';
    import textFont from '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2?url';

    useHead({
        titleTemplate: (titleChunk?: string | null) => {
            return titleChunk && titleChunk !== 'watchreel' ? `${titleChunk} - watchreel` : 'watchreel';
        },
        // Only in the server's HTML: adding these later would download the fonts twice
        link: (import.meta.server ? [displayFont, textFont] : []).map(href => ({ rel: 'preload', as: 'font', type: 'font/woff2', href, crossorigin: '' })),
    });
</script>

<template>
    <NuxtLoadingIndicator color="#fbd1a2" :height="3" />
    <Header/>
    <main class="container">
        <NuxtPage/>
    </main>
    <Footer/>
</template>
