<script setup lang="ts">
    definePageMeta({
        validate: route => /^\d+$/.test(String(route.params.id)),
    });

    const route = useRoute();
    const id = String(route.params.id);

    const { data: person, error } = await useAsyncData(`person-${id}`, async () => {
        const { movie_credits, ...details } = await getPerson(id);
        const movies = new Map((movie_credits?.cast || []).map((movie: any) => [movie.id, movie]));
        return {
            ...details,
            movies: [...movies.values()].sort((a: any, b: any) => b.vote_count - a.vote_count).slice(0, 24),
        };
    });
    if (error.value) {
        throw createError({ statusCode: error.value.statusCode === 404 ? 404 : 502, fatal: true });
    }

    const description = computed(() => person.value.biography?.slice(0, 200) || `Movies with ${person.value.name}`);
    const image = computed(() => person.value.profile_path ? imageUrl('profile', 'l', person.value.profile_path) : undefined);

    useSeoMeta({
        title: () => person.value.name,
        description,
        ogTitle: () => person.value.name,
        ogDescription: description,
        ogImage: image,
    });
</script>

<template>
    <div>
        <header class="person">
            <img v-if="image" :src="image" alt="" width="180">
            <div>
                <h1>{{ person.name }}</h1>
                <p v-if="person.biography" class="person__biography">{{ person.biography }}</p>
            </div>
        </header>
        <CardList v-if="person.movies.length" :movies="person.movies" title="Known for" />
    </div>
</template>

<style scoped>
    .person {
        display: flex;
        flex-wrap: wrap;
        gap: 2rem;
        margin-top: 3rem;
    }

    .person > div {
        flex: 1 1 30rem;
    }

    img {
        align-self: flex-start;
        border-radius: 5px;
    }

    h1 {
        margin-bottom: 1rem;
        font-size: 3rem;
    }

    .person__biography {
        max-width: 70ch;
        max-height: 24rem;
        overflow-y: auto;
        line-height: 1.5;
        white-space: pre-line;
    }
</style>
