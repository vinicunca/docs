<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'akar';
import './styles.css';
</script>

<template>
  <div class="akar-demo akar-demo-DialogNested">
    <div>
      <DialogRoot>
        <DialogTrigger class="Button grass">
          Open Dialog
        </DialogTrigger>
        <DialogPortal>
          <DialogOverlay class="DialogOverlay" />
          <DialogContent class="DialogContent">
            <DialogTitle class="DialogTitle">
              First Dialog
            </DialogTitle>
            <DialogDescription class="DialogDescription">
              First dialog.
            </DialogDescription>

            <div :style="{ display: 'flex', marginTop: '25px', gap: '16px', justifyContent: 'flex-end' }">
              <DialogClose as-child>
                <button class="Button green">
                  Close
                </button>
              </DialogClose>

              <DialogRoot>
                <DialogTrigger class="Button green">
                  Open second
                </DialogTrigger>

                <DialogPortal>
                  <DialogOverlay class="DialogOverlay" />
                  <DialogContent class="DialogContent">
                    <DialogTitle class="DialogTitle">
                      Second Dialog
                    </DialogTitle>
                    <DialogDescription class="DialogDescription">
                      Second dialog.
                    </DialogDescription>

                    <div :style="{ display: 'flex', marginTop: '25px', justifyContent: 'flex-end' }">
                      <DialogClose as-child>
                        <button class="Button green">
                          Close
                        </button>
                      </DialogClose>
                    </div>
                  </DialogContent>
                </DialogPortal>
              </DialogRoot>
            </div>
            <DialogClose
              class="IconButton"
              aria-label="Close"
            >
              <PIcon name="i-lucide-x" />
            </DialogClose>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    </div>
  </div>
</template>
