<script setup lang="ts">
import { CarouselContent, CarouselIndicator, CarouselIndicatorGroup, CarouselItem, CarouselNext, CarouselPrevious, CarouselRoot, CarouselViewport } from 'akar';
import './styles.css';

const slides = [
  'Mountains',
  'Lakes',
  'Forests',
  'Deserts',
  'Coasts',
];
</script>

<template>
  <div class="akar-demo akar-demo-Carousel">
    <CarouselRoot
      v-slot="{ snapCount }"
      class="CarouselRoot"
      aria-label="Landscapes"
      loop
    >
      <CarouselViewport class="CarouselViewport">
        <CarouselContent>
          <CarouselItem
            v-for="slide in slides"
            :key="slide"
            class="CarouselItem"
          >
            <div class="CarouselSlide">
              {{ slide }}
            </div>
          </CarouselItem>
        </CarouselContent>
      </CarouselViewport>

      <div class="CarouselControls">
        <CarouselPrevious class="CarouselButton">
          <PIcon name="i-lucide-chevron-left" />
        </CarouselPrevious>
        <CarouselIndicatorGroup class="CarouselIndicators">
          <CarouselIndicator
            v-for="(_, index) in snapCount"
            :key="index"
            :index="index"
            class="CarouselIndicator"
          />
        </CarouselIndicatorGroup>
        <CarouselNext class="CarouselButton">
          <PIcon name="i-lucide-chevron-right" />
        </CarouselNext>
      </div>
    </CarouselRoot>
  </div>
</template>
