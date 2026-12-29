<script setup lang="ts">
    defineProps<{ cast: any[] }>();
</script>

<template>
    <section>
        <h2 class="section-title">Cast</h2>
        <ul class="cast">
            <li v-for="person in cast" :key="person.cast_id" class="cast__person">
                <img v-if="person.profile_path" :src="imageUrl('profile', 'm', person.profile_path)" alt="" width="185" height="278" loading="lazy" decoding="async">
                <span v-else class="cast__blank" aria-hidden="true">{{ person.name[0] }}</span>
                <NuxtLink class="cast__name" :to="'/person/' + person.id" rel="nofollow">{{ person.name }}</NuxtLink>
                <span class="cast__character">{{ person.character }}</span>
            </li>
        </ul>
    </section>
</template>

<style scoped>
    section {
        padding-top: 3rem;
    }

    .cast {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: 12rem;
        gap: 1.6rem;
        padding: 4px 4px 1.2rem;
        margin: 0 -4px;
        overflow-x: auto;
        scroll-snap-type: x proximity;
        scrollbar-width: thin;
        scrollbar-color: #4a4f55 transparent;
    }

    .cast__person {
        position: relative;
        display: flex;
        flex-direction: column;
        scroll-snap-align: start;
        line-height: 1.25;
    }

    img,
    .cast__blank {
        width: 100%;
        height: auto;
        aspect-ratio: 4 / 5;
        margin-bottom: 0.8rem;
        border-radius: 6px;
        object-fit: cover;
        background-color: var(--color-dark-grey);
    }

    .cast__blank {
        display: grid;
        place-items: center;
        font-family: var(--font-display);
        font-weight: 800;
        font-size: 6rem;
        color: var(--color-muted);
    }

    .cast__name {
        color: var(--color-white);
        font-weight: 600;
        text-decoration: none;
    }

    .cast__name::before {
        content: '';
        position: absolute;
        inset: 0;
    }

    .cast__person:hover .cast__name {
        text-decoration: underline;
    }

    .cast__character {
        color: var(--color-muted);
    }
</style>
