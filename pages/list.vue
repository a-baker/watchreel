<script setup lang="ts">
    const moviesStore = useMoviesStore();
    const route = useRoute();

    const ids = parseIds(route.query.ids);
    const { data: failed, refresh } = await useAsyncData(`list-${ids.join()}`, () => moviesStore.fetchAllDetails(ids));

    const movies = computed(() => ids.map(moviesStore.getMovie).filter(movie => movie?.detailsFetched));
    const newIds = computed(() => movies.value.map(({ id }) => id).filter(id => !moviesStore.reel.includes(id)));
    const addAll = () => newIds.value.forEach(moviesStore.addToReel);

    useSeoMeta({
        title: 'A shared reel',
        ogTitle: 'A reel of movies to watch',
        description: 'Someone shared their list of movies to watch.',
        ogDescription: 'Someone shared their list of movies to watch.',
        robots: 'noindex',
    });
</script>

<template>
    <div class="list">
        <p v-if="!ids.length" class="notice">There are no movies in this link.</p>
        <template v-else>
            <ErrorMessage v-if="failed" :message="`We couldn't load ${failed} of these movies.`" @retry="refresh()" />
            <CardList :movies="movies" title="A shared reel" headingLevel="h1" />
            <ClientOnly>
                <button v-if="newIds.length" type="button" class="button" @click="addAll">Add {{ newIds.length }} to my reel</button>
                <p v-else-if="movies.length">These are all on <NuxtLink to="/reel">your reel</NuxtLink>.</p>
            </ClientOnly>
        </template>
    </div>
</template>
