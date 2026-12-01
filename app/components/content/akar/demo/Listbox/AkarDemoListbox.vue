<script setup lang="ts">
import { ListboxContent, ListboxItem, ListboxRoot } from 'akar';
</script>

<template>
  <div class="akar-demo akar-demo-Listbox">
    <ListboxRoot class="color-text mx-auto p-1 border border-border rounded-lg bg-background flex flex-col h-72 w-48 overflow-auto">
      <ListboxContent>
        <ListboxItem
          v-for="i in 20"
          :key="i"
          :value="i"
          class="color-text data-[highlighted]:outline-primary focus:outline-primary data-[state=checked]:bg-primary text-sm px-2 py-1 rounded w-full select-none data-[state=checked]:color-text-inverted data-[highlighted]:outline-1 data-[highlighted]:outline data-[disabled]:opacity-50 focus:ring-0"
        >
          {{ i }}
        </ListboxItem>
      </ListboxContent>
    </ListboxRoot>
  </div>
</template>
