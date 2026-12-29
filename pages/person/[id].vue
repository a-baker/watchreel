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

    useEdgeCache();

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
            <img v-if="image" :src="image" alt="" width="421" height="632">
            <div>
                <h1 class="page-title">{{ person.name }}</h1>
                <p v-if="person.biography" class="person__biography">{{ person.biography }}</p>
            </div>
        </header>
        <CardList v-if="person.movies.length" :movies="person.movies" title="Known for" nofollow />
    </div>
</template>

<style scoped>
    .person {
        display: grid;
        gap: 2.4rem;
        padding: 2.4rem 0 1rem;
    }

    .person img {
        width: 16rem;
        height: auto;
        border-radius: 6px;
    }

    .page-title {
        margin: 0 0 1.6rem;
    }

    .person__biography {
        max-width: 68ch;
        max-height: 26rem;
        overflow-y: auto;
        font-size: 1.8rem;
        line-height: 1.5;
        white-space: pre-line;
        scrollbar-width: thin;
    }

    @media all and (min-width: 40em) {
        .person:has(img) {
            grid-template-columns: 24rem minmax(0, 1fr);
        }

        .person img {
            width: 100%;
        }
    }
</style>
