/**
 * Testing utilities for convex-svelte
 *
 * Provides a mock ConvexClient for testing Svelte components
 * that use convex-svelte hooks without a real backend.
 */

export { ConvexSvelteClientFake } from "./ConvexSvelteClientFake";
export type {
  ConvexClientInterface,
  ConvexClientFake,
  ConvexClientInner,
  ConnectionState,
  Unsubscribe,
} from "./ConvexClientInterface";
