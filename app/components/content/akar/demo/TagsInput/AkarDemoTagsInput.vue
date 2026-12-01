<script setup lang="ts">
import { TagsInputInput, TagsInputItem, TagsInputItemDelete, TagsInputItemText, TagsInputRoot } from 'akar';
import { ref } from 'vue';

const modelValue = ref(['Apple', 'Banana']);
</script>

<template>
  <div class="akar-demo akar-demo-TagsInput">
    <TagsInputRoot
      v-model="modelValue"
      class="border-border p-2 border rounded-lg bg-background flex flex-wrap gap-2 w-[380px] w-full items-center"
    >
      <TagsInputItem
        v-for="item in modelValue"
        :key="item"
        :value="item"
        class="bg-primary aria-[current=true]:bg-[var(--grass-10)] color-text-inverted p-1 rounded flex gap-2 shadow-md items-center justify-center"
      >
        <TagsInputItemText class="text-sm pl-1" />
        <TagsInputItemDelete class="hover:bg-current/15 p-0.5 rounded bg-transparent">
          <PIcon name="i-lucide-x" />
        </TagsInputItemDelete>
      </TagsInputItem>

      <TagsInputInput
        placeholder="Fruits..."
        class="color-text-highlighted placeholder:color-text-dimmed text-sm px-1 rounded bg-transparent flex-1 focus:outline-none"
      />
    </TagsInputRoot>
  </div>
</template>
