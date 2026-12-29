<script setup lang="ts">
    useHead({ title: 'My services' });
</script>

<template>
    <div>
        <h1 class="page-title">My services</h1>
        <p>We'll pick from these, and highlight them on every movie.</p>
        <ServicePicker />
    </div>
</template>

<style scoped>
    p {
        margin-bottom: 2rem;
        font-size: 1.8rem;
    }
</style>
