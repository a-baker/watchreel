<script setup lang="ts">
    const props = defineProps<{ path: string, title: string, label: string }>();
    const emit = defineEmits(['shared']);
    const { copied, fallbackUrl, share } = useShare();

    const onClick = async () => {
        if (await share(props.path, props.title)) emit('shared');
    };
</script>

<template>
    <span class="share">
        <button type="button" class="chip" @click="onClick">{{ label }}</button>
        <ShareResult :copied="copied" :url="fallbackUrl" />
    </span>
</template>

<style scoped>
    .share {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem;
    }
</style>
