<template>
  <div
    class="pointer-events-none fixed inset-0 z-[52] opacity-[0.045] mix-blend-overlay"
    aria-hidden="true"
  >
    <svg class="h-full w-full" xmlns="http://www.w3.org/2000/svg">
      <filter id="wedding-film-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.78"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#wedding-film-grain)" />
    </svg>
  </div>
</template>
