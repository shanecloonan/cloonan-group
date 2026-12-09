/**
 * Browser half of signed-in bet resolution. Posts actions to
 * `/api/casino/session` and never touches the balance RPC.
 */

import { supabase } from "../supabase";
import { decodeJson, encodeJson } from "./json-bigint";
import type { Bet, Game, SeedPair, Session } from "./types";

type Rotated = { retired: SeedPair; next: SeedPair };

async function postSession(body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const token = session?.access_token;
  if (!token) throw new Error("Sign in required");
  const res = await fetch("/api/casino/session", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const payload = (await res.json().catch(() => ({}))) as { error?: string; session?: unknown; seed?: unknown; rotated?: unknown };
  if (!res.ok) throw new Error(payload.error || `Session request failed (${res.status})`);
  return payload as Record<string, unknown>;
}

export class RemoteSessionDriver {
  async fetchSeed(): Promise<SeedPair | null> {
    try {
      const payload = await postSession({ op: "seed" });
      return decodeJson<SeedPair>(payload.seed);
    } catch {
      return null;
    }
  }

  async rotate(clientSeed?: string): Promise<Rotated> {
    const payload = await postSession({ op: "rotate", clientSeed });
    const rotated = decodeJson<{ retired: SeedPair; next: SeedPair }>(payload.rotated);
    return {
      retired: rotated.retired,
      next: { ...rotated.next, serverSeed: null },
    };
  }

  async openSession<Action, State>(game: Game<Action, State>, bet: Bet): Promise<Session<Action, State>> {
    const payload = await postSession({ op: "open", gameId: game.id, bet: encodeJson(bet) });
    return decodeJson<Session<Action, State>>(payload.session);
  }

  async applyAction<Action, State>(
    game: Game<Action, State>,
    session: Session<Action, State>,
    action: Action,
    extraLockUnits: bigint = 0n,
  ): Promise<Session<Action, State>> {
    const payload = await postSession({
      op: "action",
      gameId: game.id,
      sessionId: session.id,
      action: encodeJson(action),
      extraLock: extraLockUnits.toString(),
      token: session.token,
    });
    return decodeJson<Session<Action, State>>(payload.session);
  }

  async settleSession<Action, State>(
    _game: Game<Action, State>,
    session: Session<Action, State>,
  ): Promise<Session<Action, State>> {
    const payload = await postSession({
      op: "settle",
      sessionId: session.id,
      token: session.token,
    });
    return decodeJson<Session<Action, State>>(payload.session);
  }

  async voidSession<Action, State>(
    session: Session<Action, State>,
    _refundUnits: bigint,
  ): Promise<Session<Action, State>> {
    const payload = await postSession({
      op: "void",
      sessionId: session.id,
      token: session.token,
    });
    return decodeJson<Session<Action, State>>(payload.session);
  }
}
