<script setup lang="ts">
    useHead({ title: 'My services' });
</script>

<template>
    <div>
        <h1 class="page-title">My services</h1>
        <p>We'll highlight these on every movie, and you can filter your reel by them.</p>
        <ServicePicker />
    </div>
</template>

<style scoped>
    p {
        margin-bottom: 2rem;
        font-size: 1.8rem;
    }
</style>
