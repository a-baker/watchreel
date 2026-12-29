<script setup lang="ts">
    defineProps({
        headingLevel: {
            type: String,
            default: 'h2',
        },
        movies: {
            type: Array as () => any[],
            default: () => [],
        },
        title: String,
        // Makes the first movie bigger
        feature: Boolean,
        // For lists on pages that crawlers could follow from movie to movie forever
        nofollow: Boolean,
        // How many cards are likely to be on screen straight away
        eager: {
            type: Number,
            default: 0,
        },
    });
</script>

<template>
    <section class="card-list">
        <component :is="headingLevel" v-if="title" class="section-title">{{ title }}</component>
        <div class="card-list__grid">
            <Card v-for="(movie, index) in movies" :key="movie.id" :movie="movie" :feature="feature && index === 0" :eager="index < eager" :nofollow="nofollow" :heading-level="title && headingLevel !== 'h1' ? 'h3' : 'h2'">
                <template v-if="$slots.default" #default><slot :movie="movie" /></template>
            </Card>
        </div>
    </section>
</template>

<style scoped>
    .card-list {
        padding: 3rem 0;
    }

    .card-list__grid {
        display: grid;
        gap: 2rem 1.6rem;
    }

    @media all and (min-width: 40em) {
        .card-list__grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .card--feature {
            grid-column: span 2;
        }
    }

    @media all and (min-width: 60em) {
        .card-list__grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .card--feature {
            grid-row: span 2;
        }
    }
</style>
