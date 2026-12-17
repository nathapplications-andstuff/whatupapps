/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative base so github.io/whatupapps/ and apex whatupapps.com both load assets.
  base: './',
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
})
