<script setup lang="ts">
    const props = defineProps<{ movie: any, showReel?: boolean }>();

    const moviesStore = useMoviesStore();
    const viewerStore = useViewerStore();

    const onReel = computed(() => moviesStore.reel.includes(props.movie.id));
    const seen = computed(() => viewerStore.seen[props.movie.id]);
</script>

<template>
    <div class="actions">
        <button v-if="showReel && !seen" type="button" class="chip" :aria-pressed="onReel" @click="moviesStore.toggleOnReel(movie.id)">
            {{ onReel ? 'On my reel' : 'Add to my reel' }}
        </button>
        <button type="button" class="chip" :aria-pressed="!!seen" @click="seen ? viewerStore.unmarkSeen(movie.id) : viewerStore.markSeen(movie.id)">
            {{ seen ? 'Seen it' : 'Mark as seen' }}
        </button>
        <span v-if="seen" class="rating" role="group" :aria-label="'Your rating for ' + movie.title">
            <button v-for="star in 5" :key="star" type="button" class="rating__star" :aria-label="`${star} out of 5`" :aria-pressed="(seen.rating || 0) === star" @click="viewerStore.rate(movie.id, star)">
                {{ star <= (seen.rating || 0) ? '★' : '☆' }}
            </button>
        </span>
    </div>
</template>

<style scoped>
    .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.8rem;
    }

    .rating__star {
        padding: 0.4rem;
        border: none;
        background: none;
        color: var(--color-brand);
        font-size: 2.4rem;
        line-height: 1;
        cursor: pointer;
    }
</style>
