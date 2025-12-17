/**
 * ConvexClientInterface - Extracted contract for ConvexClient
 *
 * This interface was reverse-engineered from:
 * - convex-svelte source: src/lib/client.svelte.ts
 * - convex/browser ConvexClient usage patterns
 *
 * Convex doesn't officially export an interface, so we define one here
 * to enable proper typing for test fakes and alternative implementations.
 */

import type { FunctionReference } from "convex/server";

/**
 * Unsubscribe function returned by onUpdate
 */
export type Unsubscribe = () => void;

/**
 * Connection state returned by connectionState()
 */
export interface ConnectionState {
  /** Whether there are any in-flight requests */
  hasInflightRequests: boolean;
  /** Whether the WebSocket connection is established */
  isWebSocketConnected: boolean;
}

/**
 * Inner client interface for synchronous cache access
 * Accessed via client.client.localQueryResult()
 */
export interface ConvexClientInner {
  /**
   * Get the cached result of a query synchronously
   * @param name - The function name (e.g., "messages:list")
   * @param args - The query arguments
   * @returns The cached result, or throws if not cached
   */
  localQueryResult<T>(name: string, args: Record<string, unknown>): T;
}

/**
 * The main ConvexClient interface
 *
 * This defines the contract that convex-svelte expects from ConvexClient.
 * Test fakes and alternative implementations should implement this interface.
 */
export interface ConvexClientInterface {
  /**
   * Subscribe to a query with callbacks for data and errors
   * @param funcRef - The query function reference
   * @param args - The query arguments
   * @param onData - Callback when data is received/updated
   * @param onError - Callback when an error occurs
   * @returns Unsubscribe function to stop the subscription
   */
  onUpdate<Query extends FunctionReference<"query">>(
    funcRef: Query,
    args: Query["_args"],
    onData: (data: Query["_returnType"]) => void,
    onError: (error: Error) => void,
  ): Unsubscribe;

  /**
   * Execute a mutation
   * @param funcRef - The mutation function reference
   * @param args - The mutation arguments
   * @returns Promise resolving to the mutation result
   */
  mutation<Mutation extends FunctionReference<"mutation">>(
    funcRef: Mutation,
    args: Mutation["_args"],
  ): Promise<Mutation["_returnType"]>;

  /**
   * Execute an action
   * @param funcRef - The action function reference
   * @param args - The action arguments
   * @returns Promise resolving to the action result
   */
  action<Action extends FunctionReference<"action">>(
    funcRef: Action,
    args: Action["_args"],
  ): Promise<Action["_returnType"]>;

  /**
   * Inner client for synchronous cache access
   * Used by convex-svelte's useQuery for sync reads
   */
  client: ConvexClientInner;

  /**
   * Whether the client is disabled (e.g., during SSR)
   */
  disabled: boolean;

  /**
   * Get the current connection state
   */
  connectionState(): ConnectionState;

  /**
   * Close the client and clean up resources
   */
  close(): Promise<void>;

  /**
   * Set authentication token
   * @param fetchToken - Function to fetch the auth token
   */
  setAuth(fetchToken: () => Promise<string | null>): void;

  /**
   * Clear authentication
   */
  clearAuth(): void;
}

/**
 * Extended interface for test fakes that support registering mock implementations
 */
export interface ConvexClientFake extends ConvexClientInterface {
  /**
   * Register a fake implementation for a query
   */
  registerQueryFake<Query extends FunctionReference<"query">>(
    funcRef: Query,
    impl: (args: Query["_args"]) => Query["_returnType"],
  ): void;

  /**
   * Register a fake implementation for a mutation
   */
  registerMutationFake<Mutation extends FunctionReference<"mutation">>(
    funcRef: Mutation,
    impl: (args: Mutation["_args"]) => Mutation["_returnType"],
  ): void;

  /**
   * Register a fake implementation for an action
   */
  registerActionFake<Action extends FunctionReference<"action">>(
    funcRef: Action,
    impl: (args: Action["_args"]) => Action["_returnType"],
  ): void;

  /**
   * Trigger an update for all subscriptions to a query
   * Useful for testing reactive updates
   */
  triggerQueryUpdate<Query extends FunctionReference<"query">>(
    funcRef: Query,
  ): void;
}
