// @ts-nocheck - Types provided by ConvexSvelteClientFake.d.ts
import { getFunctionName } from "convex/server";

let subscriptionIdCounter = 0;

/**
 * A mock Convex client for testing Svelte components
 *
 * Implements the ConvexClientFake interface (see ConvexClientInterface.ts)
 * which was reverse-engineered from:
 * - convex-svelte source: src/lib/client.svelte.ts
 * - convex/browser ConvexClient usage patterns
 *
 * Key methods used by convex-svelte:
 * - onUpdate(funcRef, args, onData, onError) - subscription with callbacks
 * - client.localQueryResult(name, args) - synchronous cache access
 * - mutation(funcRef, args) - execute mutations
 * - disabled - SSR flag
 *
 * @implements {import('./ConvexClientInterface').ConvexClientFake}
 */
export class ConvexSvelteClientFake {
  constructor() {
    this.queries = {};
    this.mutations = {};
    this.actions = {};
    this.subscriptions = new Map();
    this.disabled = false;

    // convex-svelte's useQuery accesses client.client.localQueryResult
    this.client = {
      localQueryResult: (name, args) => {
        const query = this.queries && this.queries[name];
        if (query) {
          return query(args);
        }
        throw new Error(
          `Unexpected query: ${name}. Try providing a function for this query.`,
        );
      },
    };
  }

  registerQueryFake(funcRef, impl) {
    this.queries[getFunctionName(funcRef)] = impl;
  }

  registerMutationFake(funcRef, impl) {
    this.mutations[getFunctionName(funcRef)] = impl;
  }

  registerActionFake(funcRef, impl) {
    this.actions[getFunctionName(funcRef)] = impl;
  }

  async setAuth() {
    throw new Error("Auth is not implemented");
  }

  clearAuth() {
    throw new Error("Auth is not implemented");
  }

  // convex-svelte uses onUpdate for subscriptions (not watchQuery like React)
  onUpdate(functionReference, args, onData, onError) {
    const name = getFunctionName(functionReference);
    const query = this.queries && this.queries[name];

    if (!query) {
      if (onError) {
        onError(
          new Error(
            `Unexpected query: ${name}. Try providing a function for this query.`,
          ),
        );
      }
      return () => {};
    }

    const subId = `${name}-${JSON.stringify(args)}-${subscriptionIdCounter++}`;
    this.subscriptions.set(subId, { name, args, onData, onError });

    // Immediately invoke with current result (simulates initial load)
    try {
      const result = query(args);
      setTimeout(() => onData(result), 0);
    } catch (e) {
      setTimeout(() => onError?.(e), 0);
    }

    return () => {
      this.subscriptions.delete(subId);
    };
  }

  // Trigger update for all subscriptions to a query (useful for testing reactivity)
  triggerQueryUpdate(funcRef) {
    const name = getFunctionName(funcRef);
    const query = this.queries && this.queries[name];

    for (const [, sub] of this.subscriptions) {
      if (sub.name === name && query) {
        try {
          const result = query(sub.args);
          sub.onData(result);
        } catch (e) {
          sub.onError?.(e);
        }
      }
    }
  }

  mutation(functionReference, args) {
    const name = getFunctionName(functionReference);
    const mutation = this.mutations && this.mutations[name];
    if (mutation) {
      return mutation(args);
    }
    throw new Error(
      `Unexpected mutation: ${name}. Try providing a function for this mutation.`,
    );
  }

  action(functionReference, args) {
    const name = getFunctionName(functionReference);
    const action = this.actions && this.actions[name];
    if (action) {
      return action(args);
    }
    throw new Error(
      `Unexpected action: ${name}. Try providing a function for this action.`,
    );
  }

  connectionState() {
    return {
      hasInflightRequests: false,
      isWebSocketConnected: true,
    };
  }

  close() {
    this.subscriptions.clear();
    return Promise.resolve();
  }
}
