/**
 * Signed-in, real-chain bet resolution.
 *
 * The browser never receives the active server seed and never calls
 * `casino_apply_balance_mutation`. This module runs the same game engines
 * the tables already use, then writes the ledger with the service role.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { casinoGame } from "./games";
import { decodeJson, encodeJson } from "./json-bigint";
import { applySessionSettlement, type Ledger } from "./balance";
import { ledgerApply } from "./ledger-rpc";
import { newSeedPair } from "./rng";
import { CasinoSessionDriver, hashState } from "./session";
import type {
  Bet,
  ChainId,
  GameId,
  SeedPair,
  Session,
  TokenSpec,
} from "./types";

const REAL_CHAINS = new Set<ChainId>([
  "ethereum-mainnet",
  "ethereum-base",
  "ethereum-arbitrum",
  "ethereum-sepolia",
  "solana-mainnet",
  "solana-devnet",
]);

export class SessionApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

type Op = "seed" | "rotate" | "open" | "action" | "settle" | "void";

export async function runCasinoSessionOp(
  supabase: SupabaseClient,
  userId: string,
  body: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const op = body.op as Op;
  await ensurePlayer(supabase, userId);
  if (op === "seed") return { seed: encodeJson(publicPair(await loadActivePair(supabase, userId))) };
  if (op === "rotate") {
    const clientSeed = typeof body.clientSeed === "string" ? body.clientSeed : undefined;
    const rotated = await rotatePair(supabase, userId, clientSeed);
    return {
      rotated: {
        retired: encodeJson(rotated.retired),
        next: encodeJson(publicPair(rotated.next)),
      },
    };
  }
  if (op === "open") return { session: encodeJson(await openRealSession(supabase, userId, body)) };
  if (op === "action") return { session: encodeJson(await actRealSession(supabase, userId, body)) };
  if (op === "settle") return { session: encodeJson(await settleRealSession(supabase, userId, body)) };
  if (op === "void") return { session: encodeJson(await voidRealSession(supabase, userId, body)) };
  throw new SessionApiError("Unknown session op");
}

async function ensurePlayer(supabase: SupabaseClient, userId: string): Promise<void> {
  const { data, error: readErr } = await supabase
    .from("casino_users")
    .select("banned")
    .eq("user_id", userId)
    .maybeSingle();
  if (readErr) throw new SessionApiError(schemaHint(readErr.message), 503);
  if (!data) {
    const { error } = await supabase.from("casino_users").insert({
      user_id: userId,
      kyc_level: 0,
      banned: false,
    });
    if (error && !/duplicate/i.test(error.message)) {
      throw new SessionApiError(schemaHint(error.message), 503);
    }
    return;
  }
  if (data.banned) throw new SessionApiError("Account is banned", 403);
}

function schemaHint(message: string): string {
  if (/does not exist|schema cache|casino_seed_secrets|casino_settlements/i.test(message)) {
    return "Apply infra/supabase/migrations/2026-12-09-casino-server-settlement.sql";
  }
  return message;
}

function publicPair(pair: SeedPair): SeedPair {
  return pair.status === "retired" ? pair : { ...pair, serverSeed: null };
}

async function loadActivePair(supabase: SupabaseClient, userId: string): Promise<SeedPair> {
  const { data: rows, error } = await supabase
    .from("casino_seed_pairs")
    .select("id, user_id, server_seed_hash, client_seed, nonce, status, created_at, retired_at")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new SessionApiError(schemaHint(error.message), 503);
  const row = rows?.[0];
  if (row) {
    const { data: secret, error: secErr } = await supabase
      .from("casino_seed_secrets")
      .select("server_seed")
      .eq("seed_pair_id", row.id)
      .maybeSingle();
    if (secErr) throw new SessionApiError(schemaHint(secErr.message), 503);
    if (secret?.server_seed) {
      return {
        id: row.id,
        userId: row.user_id,
        serverSeed: secret.server_seed,
        serverSeedHash: row.server_seed_hash,
        clientSeed: row.client_seed,
        nonce: Number(row.nonce),
        status: "active",
        createdAt: row.created_at,
        retiredAt: row.retired_at,
      };
    }
    await supabase
      .from("casino_seed_pairs")
      .update({ status: "retired", retired_at: new Date().toISOString() })
      .eq("id", row.id);
  }
  return createPair(supabase, userId);
}

async function createPair(
  supabase: SupabaseClient,
  userId: string,
  clientSeed?: string,
): Promise<SeedPair> {
  const pair = newSeedPair({ userId, clientSeed });
  const { error } = await supabase.from("casino_seed_pairs").insert({
    id: pair.id,
    user_id: userId,
    server_seed_hash: pair.serverSeedHash,
    server_seed: null,
    client_seed: pair.clientSeed,
    nonce: pair.nonce,
    status: "active",
    created_at: pair.createdAt,
  });
  if (error) throw new SessionApiError(schemaHint(error.message), 503);
  const { error: secErr } = await supabase.from("casino_seed_secrets").insert({
    seed_pair_id: pair.id,
    user_id: userId,
    server_seed: pair.serverSeed,
  });
  if (secErr) throw new SessionApiError(schemaHint(secErr.message), 503);
  await supabase.from("casino_users").update({ active_seed_id: pair.id, updated_at: new Date().toISOString() }).eq("user_id", userId);
  return pair;
}

async function persistPair(supabase: SupabaseClient, pair: SeedPair): Promise<void> {
  const { error } = await supabase.from("casino_seed_pairs").upsert(
    {
      id: pair.id,
      user_id: pair.userId,
      server_seed_hash: pair.serverSeedHash,
      server_seed: pair.status === "retired" ? pair.serverSeed : null,
      client_seed: pair.clientSeed,
      nonce: pair.nonce,
      status: pair.status,
      created_at: pair.createdAt,
      retired_at: pair.retiredAt,
    },
    { onConflict: "id" },
  );
  if (error) throw new SessionApiError(schemaHint(error.message), 503);
}

async function rotatePair(
  supabase: SupabaseClient,
  userId: string,
  clientSeed?: string,
): Promise<{ retired: SeedPair; next: SeedPair }> {
  const current = await loadActivePair(supabase, userId);
  const retired: SeedPair = {
    ...current,
    status: "retired",
    retiredAt: new Date().toISOString(),
  };
  await persistPair(supabase, retired);
  const next = await createPair(supabase, userId, clientSeed);
  return { retired, next };
}

function serviceLedger(supabase: SupabaseClient): Ledger {
  async function apply(
    args: Parameters<Ledger["credit"]>[0],
    op: "credit" | "lock" | "unlock" | "burn",
  ) {
    const result = await ledgerApply(supabase, {
      userId: args.userId,
      chainId: args.chainId,
      token: args.token,
      op,
      delta: args.delta,
      reason: args.reason,
      sessionId: args.sessionId,
      txHash: args.txHash,
    });
    if ("error" in result) throw new SessionApiError(result.error);
    return readBalance(supabase, args.userId, args.chainId, args.token);
  }
  return {
    async getBalance(userId, chainId, token) {
      return readBalance(supabase, userId, chainId, token);
    },
    async listBalances() {
      return [];
    },
    credit: (args) => apply(args, "credit"),
    lock: (args) => apply(args, "lock"),
    unlock: (args) => apply(args, "unlock"),
    burn: (args) => apply(args, "burn"),
  };
}

async function readBalance(
  supabase: SupabaseClient,
  userId: string,
  chainId: ChainId,
  token: TokenSpec,
) {
  const { data, error } = await supabase
    .from("casino_balances")
    .select("available, locked")
    .eq("user_id", userId)
    .eq("chain_id", chainId)
    .eq("token_symbol", token.symbol)
    .eq("token_address", token.address)
    .maybeSingle();
  if (error) throw new SessionApiError(error.message);
  return {
    userId,
    chainId,
    token,
    available: data?.available ? BigInt(data.available) : 0n,
    locked: data?.locked ? BigInt(data.locked) : 0n,
  };
}

function driverFor(supabase: SupabaseClient, userId: string): CasinoSessionDriver {
  let cached: SeedPair | null = null;
  return new CasinoSessionDriver({
    ledger: serviceLedger(supabase),
    async getActiveSeedPair() {
      if (!cached || cached.userId !== userId) cached = await loadActivePair(supabase, userId);
      return cached;
    },
    async saveSeedPair(pair) {
      cached = pair;
      await persistPair(supabase, pair);
    },
  });
}

function parseToken(raw: unknown): TokenSpec {
  const token = raw as TokenSpec | undefined;
  if (!token || typeof token.symbol !== "string" || typeof token.address !== "string") {
    throw new SessionApiError("Token is required");
  }
  if (!Number.isInteger(token.decimals) || token.decimals < 0 || token.decimals > 36) {
    throw new SessionApiError("Token decimals are invalid");
  }
  return token;
}

function parseBet(raw: unknown, userId: string): Bet {
  const bet = decodeJson<Bet>(raw);
  if (!bet || bet.userId !== userId) {
    throw new SessionApiError("Bet user does not match the signed-in account", 403);
  }
  if (!REAL_CHAINS.has(bet.chainId)) {
    throw new SessionApiError("Play-money bets stay on this device");
  }
  if (typeof bet.stake !== "bigint" || bet.stake <= 0n) throw new SessionApiError("Stake must be positive");
  if (!bet.sessionId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bet.sessionId)) {
    throw new SessionApiError("sessionId must be a uuid");
  }
  bet.token = parseToken(bet.token);
  return bet;
}

async function openRealSession(
  supabase: SupabaseClient,
  userId: string,
  body: Record<string, unknown>,
): Promise<Session> {
  const gameId = String(body.gameId ?? "");
  const game = casinoGame(gameId);
  if (!game) throw new SessionApiError("Unknown game");
  const bet = parseBet(body.bet, userId);
  if (bet.gameId !== game.id) throw new SessionApiError("Bet game does not match");
  const existing = await loadSession(supabase, userId, bet.sessionId, bet.token);
  if (existing) return existing;

  const driver = driverFor(supabase, userId);
  let session: Session;
  try {
    session = await driver.openSession(game, bet);
  } catch (err) {
    throw new SessionApiError((err as Error).message);
  }
  try {
    await saveSession(supabase, session);
  } catch (err) {
    const refund = await lockedForSession(supabase, session.id);
    if (refund > 0n) {
      await serviceLedger(supabase).unlock({
        userId,
        chainId: session.chainId,
        token: session.token,
        delta: refund,
        reason: "session_unlock",
        sessionId: session.id,
      });
    }
    throw err;
  }
  return session;
}

async function actRealSession(
  supabase: SupabaseClient,
  userId: string,
  body: Record<string, unknown>,
): Promise<Session> {
  const token = parseToken(body.token);
  const sessionId = String(body.sessionId ?? "");
  const loaded = await loadSession(supabase, userId, sessionId, token);
  if (!loaded) throw new SessionApiError("Session not found", 404);
  const game = casinoGame(loaded.gameId);
  if (!game || game.id !== String(body.gameId ?? loaded.gameId)) throw new SessionApiError("Unknown game");
  const extra = body.extraLock == null ? 0n : BigInt(String(body.extraLock));
  if (extra < 0n) throw new SessionApiError("extra lock must be positive");
  const action = decodeJson(body.action);
  const originalStamp = loaded.updatedAt;
  const claimed = await claimSession(supabase, loaded);
  if (!claimed) throw new SessionApiError("Session changed. Retry.");
  const driver = driverFor(supabase, userId);
  let next: Session;
  try {
    next = await driver.applyAction(game, loaded, action, extra);
  } catch (err) {
    if (extra > 0n) {
      try {
        await serviceLedger(supabase).unlock({
          userId,
          chainId: loaded.chainId,
          token,
          delta: extra,
          reason: "session_unlock",
          sessionId: loaded.id,
        });
      } catch {
        // The lock did not land, so there is nothing to return.
      }
    }
    await supabase.from("casino_sessions").update({ updated_at: originalStamp }).eq("id", loaded.id);
    throw new SessionApiError((err as Error).message);
  }
  await saveSession(supabase, next);
  return next;
}

async function settleRealSession(
  supabase: SupabaseClient,
  userId: string,
  body: Record<string, unknown>,
): Promise<Session> {
  const token = parseToken(body.token);
  const sessionId = String(body.sessionId ?? "");
  const loaded = await loadSession(supabase, userId, sessionId, token);
  if (!loaded) throw new SessionApiError("Session not found", 404);
  if (loaded.status === "settled") {
    await payIfUnpaid(supabase, loaded);
    return loaded;
  }
  if (loaded.status !== "open") throw new SessionApiError("Session is not open");
  const game = casinoGame(loaded.gameId);
  if (!game) throw new SessionApiError("Unknown game");
  if (!game.isTerminal(loaded.state)) throw new SessionApiError("Hand is not finished");
  const result = game.settle(loaded.state, {
    sessionId: loaded.id,
    userId,
    gameId: game.id,
    chainId: loaded.chainId,
    token,
    stake: loaded.stake,
  });
  const settled: Session = {
    ...loaded,
    status: "settled",
    result,
    actions: [
      ...loaded.actions,
      {
        ordinal: loaded.actions.length,
        actor: "system",
        action: "settle",
        nonceAfter: loaded.endNonce,
        stateHash: hashState(loaded.state),
        at: new Date().toISOString(),
      },
    ],
    updatedAt: new Date().toISOString(),
  };
  const { data, error } = await supabase
    .from("casino_sessions")
    .update({
      status: "settled",
      result: encodeJson(result),
      end_nonce: settled.endNonce,
      updated_at: settled.updatedAt,
    })
    .eq("id", loaded.id)
    .eq("user_id", userId)
    .eq("status", "open")
    .select("id");
  if (error) throw new SessionApiError(error.message);
  if (!data?.length) {
    const again = await loadSession(supabase, userId, sessionId, token);
    if (again?.status === "settled") {
      await payIfUnpaid(supabase, again);
      return again;
    }
    throw new SessionApiError("Session changed. Retry.");
  }
  await saveSession(supabase, settled);
  await paySession(supabase, settled);
  await recordSettlement(supabase, settled);
  return settled;
}

async function paySession(supabase: SupabaseClient, session: Session): Promise<void> {
  if (!session.result) return;
  await applySessionSettlement(serviceLedger(supabase), {
    userId: session.userId,
    chainId: session.chainId,
    token: session.token,
    sessionId: session.id,
    result: session.result,
  });
}

async function payIfUnpaid(supabase: SupabaseClient, session: Session): Promise<void> {
  const { data, error } = await supabase
    .from("casino_balance_mutations")
    .select("id")
    .eq("session_id", session.id)
    .in("reason", ["session_settle", "session_unlock"])
    .limit(1);
  if (error) throw new SessionApiError(error.message);
  if (data && data.length > 0) return;
  try {
    await paySession(supabase, session);
  } catch (err) {
    if (!/insufficient/i.test((err as Error).message)) throw err;
  }
}

async function voidRealSession(
  supabase: SupabaseClient,
  userId: string,
  body: Record<string, unknown>,
): Promise<Session> {
  const token = parseToken(body.token);
  const sessionId = String(body.sessionId ?? "");
  const loaded = await loadSession(supabase, userId, sessionId, token);
  if (!loaded) throw new SessionApiError("Session not found", 404);
  if (loaded.status !== "open") return loaded;
  const refund = await lockedForSession(supabase, sessionId);
  const driver = driverFor(supabase, userId);
  const next = await driver.voidSession(loaded, refund);
  await saveSession(supabase, next);
  return next;
}

async function lockedForSession(supabase: SupabaseClient, sessionId: string): Promise<bigint> {
  const { data, error } = await supabase
    .from("casino_balance_mutations")
    .select("op, delta")
    .eq("session_id", sessionId);
  if (error) throw new SessionApiError(error.message);
  let locked = 0n;
  for (const row of data ?? []) {
    const delta = BigInt(row.delta);
    if (row.op === "lock") locked += delta;
    if (row.op === "unlock" || row.op === "burn") locked -= delta;
  }
  return locked > 0n ? locked : 0n;
}

async function claimSession(supabase: SupabaseClient, session: Session): Promise<boolean> {
  const stamp = new Date().toISOString();
  const { data, error } = await supabase
    .from("casino_sessions")
    .update({ updated_at: stamp })
    .eq("id", session.id)
    .eq("user_id", session.userId)
    .eq("status", "open")
    .eq("updated_at", session.updatedAt)
    .select("id");
  if (error) throw new SessionApiError(error.message);
  if (data && data.length > 0) {
    session.updatedAt = stamp;
    return true;
  }
  return false;
}

async function loadSession(
  supabase: SupabaseClient,
  userId: string,
  sessionId: string,
  token: TokenSpec,
): Promise<Session | null> {
  if (!sessionId) return null;
  const { data, error } = await supabase
    .from("casino_sessions")
    .select("*")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new SessionApiError(schemaHint(error.message), 503);
  if (!data) return null;
  if (data.token_symbol !== token.symbol || data.token_address !== token.address) {
    throw new SessionApiError("Token does not match the session");
  }
  const { data: actions, error: actErr } = await supabase
    .from("casino_actions")
    .select("ordinal, actor, action, nonce_after, state_hash, created_at")
    .eq("session_id", sessionId)
    .order("ordinal", { ascending: true });
  if (actErr) throw new SessionApiError(actErr.message);
  return {
    id: data.id,
    userId: data.user_id,
    gameId: data.game_id as GameId,
    chainId: data.chain_id as ChainId,
    token,
    stake: BigInt(data.stake),
    state: decodeJson(data.state),
    status: data.status,
    seedPairId: data.seed_pair_id,
    serverSeedHash: data.server_seed_hash,
    clientSeed: data.client_seed,
    startNonce: Number(data.start_nonce),
    endNonce: Number(data.end_nonce),
    actions: (actions ?? []).map((row) => ({
      ordinal: row.ordinal,
      actor: row.actor,
      action: decodeJson(row.action),
      nonceAfter: Number(row.nonce_after),
      stateHash: row.state_hash ?? undefined,
      at: row.created_at,
    })),
    result: data.result ? decodeJson(data.result) : undefined,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

async function saveSession(supabase: SupabaseClient, session: Session): Promise<void> {
  const { error } = await supabase.from("casino_sessions").upsert(
    {
      id: session.id,
      user_id: session.userId,
      game_id: session.gameId,
      chain_id: session.chainId,
      token_symbol: session.token.symbol,
      token_address: session.token.address,
      stake: session.stake.toString(),
      seed_pair_id: session.seedPairId,
      server_seed_hash: session.serverSeedHash,
      client_seed: session.clientSeed,
      start_nonce: session.startNonce,
      end_nonce: session.endNonce,
      status: session.status,
      state: encodeJson(session.state),
      result: session.result ? encodeJson(session.result) : null,
      created_at: session.createdAt,
      updated_at: session.updatedAt,
    },
    { onConflict: "id" },
  );
  if (error) throw new SessionApiError(schemaHint(error.message), 503);
  if (session.actions.length === 0) return;
  const { error: actErr } = await supabase.from("casino_actions").upsert(
    session.actions.map((action) => ({
      session_id: session.id,
      ordinal: action.ordinal,
      actor: action.actor,
      action: encodeJson(action.action),
      nonce_after: action.nonceAfter,
      state_hash: action.stateHash ?? null,
      created_at: action.at,
    })),
    { onConflict: "session_id,ordinal" },
  );
  if (actErr) throw new SessionApiError(schemaHint(actErr.message), 503);
}

async function recordSettlement(supabase: SupabaseClient, session: Session): Promise<void> {
  const result = session.result;
  if (!result) return;
  const { error } = await supabase.from("casino_settlements").upsert(
    {
      session_id: session.id,
      user_id: session.userId,
      game_id: session.gameId,
      chain_id: session.chainId,
      token_symbol: session.token.symbol,
      stake: result.totalStakedUnits.toString(),
      payout: result.totalPayoutUnits.toString(),
      pnl: result.pnlUnits.toString(),
    },
    { onConflict: "session_id" },
  );
  if (error) {
    console.error("casino_settlements:", error.message);
    return;
  }
  const { error: houseErr } = await supabase.rpc("casino_record_house_pnl", {
    p_day: new Date().toISOString().slice(0, 10),
    p_game_id: session.gameId,
    p_token_symbol: session.token.symbol,
    p_stake: result.totalStakedUnits.toString(),
    p_payout: result.totalPayoutUnits.toString(),
    p_house_pnl: (-result.pnlUnits).toString(),
  });
  if (houseErr) console.error("casino_house_pnl:", houseErr.message);
}
