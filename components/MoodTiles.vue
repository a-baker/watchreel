<script setup lang="ts">
    // One tap from here to three picks
</script>

<template>
    <ul class="moods">
        <li v-for="mood in MOODS" :key="mood.id" :style="{ '--ink': inkFor(mood.genres[0]) }">
            <NuxtLink class="moods__tile" :to="{ path: '/tonight', query: { mood: mood.id } }">{{ mood.label }}</NuxtLink>
        </li>
    </ul>
</template>

<style scoped>
    .moods {
        display: flex;
        flex-wrap: wrap;
        gap: 0.8rem;
    }

    li {
        flex: 1 1 auto;
    }

    .moods__tile {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 5.2rem;
        padding: 0.8rem 1.2rem;
        border-radius: 6px;
        background-color: var(--ink);
        color: var(--color-black);
        font-family: var(--font-display);
        font-weight: 800;
        font-size: 2.3rem;
        line-height: 1;
        text-decoration: none;
        white-space: nowrap;
    }

    .moods__tile:hover {
        background-color: var(--color-white);
    }

    @media all and (min-width: 48em) {
        .moods__tile {
            min-height: 8.8rem;
            padding: 1rem 2.4rem;
            font-size: 3.6rem;
        }
    }
</style>
