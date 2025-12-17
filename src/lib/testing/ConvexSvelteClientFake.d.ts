import type { ConvexClientFake } from "./ConvexClientInterface";

/**
 * A mock Convex client for testing Svelte components
 *
 * Implements the ConvexClientFake interface which extends ConvexClientInterface
 * with methods for registering fake implementations and triggering updates.
 *
 * @example
 * ```typescript
 * const client = new ConvexSvelteClientFake();
 *
 * // Register fake query implementation
 * client.registerQueryFake(api.messages.list, (args) => [
 *   { id: '1', body: 'Hello', author: 'Alice' }
 * ]);
 *
 * // Register fake mutation implementation
 * client.registerMutationFake(api.messages.send, (args) => {
 *   return { success: true };
 * });
 *
 * // Use in tests with Svelte context
 * setConvexClientContext(client);
 *
 * // Trigger reactive updates
 * client.triggerQueryUpdate(api.messages.list);
 * ```
 *
 * @see ConvexClientInterface for the base contract
 */
export class ConvexSvelteClientFake implements ConvexClientFake {
  constructor();

  // === ConvexClientInterface methods ===

  onUpdate<Query extends import("convex/server").FunctionReference<"query">>(
    funcRef: Query,
    args: Query["_args"],
    onData: (data: Query["_returnType"]) => void,
    onError: (error: Error) => void,
  ): () => void;

  mutation<
    Mutation extends import("convex/server").FunctionReference<"mutation">,
  >(
    funcRef: Mutation,
    args: Mutation["_args"],
  ): Promise<Mutation["_returnType"]>;

  action<Action extends import("convex/server").FunctionReference<"action">>(
    funcRef: Action,
    args: Action["_args"],
  ): Promise<Action["_returnType"]>;

  client: {
    localQueryResult<T>(name: string, args: Record<string, unknown>): T;
  };

  disabled: boolean;

  connectionState(): {
    hasInflightRequests: boolean;
    isWebSocketConnected: boolean;
  };

  close(): Promise<void>;

  setAuth(fetchToken: () => Promise<string | null>): void;

  clearAuth(): void;

  // === ConvexClientFake test helper methods ===

  registerQueryFake<
    Query extends import("convex/server").FunctionReference<"query">,
  >(funcRef: Query, impl: (args: Query["_args"]) => Query["_returnType"]): void;

  registerMutationFake<
    Mutation extends import("convex/server").FunctionReference<"mutation">,
  >(
    funcRef: Mutation,
    impl: (args: Mutation["_args"]) => Mutation["_returnType"],
  ): void;

  registerActionFake<
    Action extends import("convex/server").FunctionReference<"action">,
  >(
    funcRef: Action,
    impl: (args: Action["_args"]) => Action["_returnType"],
  ): void;

  /**
   * Trigger an update for all subscriptions to a query.
   * Call this to simulate server-pushed updates in tests.
   */
  triggerQueryUpdate<
    Query extends import("convex/server").FunctionReference<"query">,
  >(funcRef: Query): void;
}
