// Secret Santa assignment.
//
// The draw is computed ONCE (when the admin runs it), not live per-user — that is the
// only way to guarantee a valid matching. A live "pick as you go" draw can strand the
// last person with only themselves left. The reveal animation in the UI is pure theatre
// over this already-decided result, so the game is both fair and fun.
//
// We produce a random derangement (nobody gives to themselves) that also respects the
// same-team exclusion when enabled, AND any fixed matches the admin pinned (giver -> a
// specific receiver). Fixed matches are honoured exactly and the rest is randomised
// around them. Constrained randomized backtracking finds a valid assignment if one
// exists, and returns a helpful error if the constraints make it impossible.

function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * @param {Array<{id:string, team?:string}>} players eligible participants (not excluded)
 * @param {{excludeSameTeam?:boolean, forced?:Record<string,string>}} opts
 *   forced maps giverId -> receiverId for matches the admin pinned (override same-team).
 * @returns {{ok:true, assignment:Record<string,string>} | {ok:false, error:string}}
 *   assignment maps giverId -> receiverId
 */
export function computeAssignment(players, opts = {}) {
  const excludeSameTeam = !!opts.excludeSameTeam;
  const n = players.length;
  if (n < 2) {
    return { ok: false, error: 'Need at least 2 eligible participants to run the draw.' };
  }

  const idSet = new Set(players.map((p) => p.id));
  const byId = new Map(players.map((p) => [p.id, p]));
  const teamOf = (id) => (byId.get(id)?.team || '').trim().toLowerCase();
  const nameOf = (id) => byId.get(id)?.name || id;

  // ---- normalise & validate fixed matches ---------------------------------
  // Keep only pins whose giver & receiver are both in the draw; reject contradictions.
  const forced = {}; // giverId -> receiverId
  const forcedReceivers = new Set();
  for (const [giver, receiver] of Object.entries(opts.forced || {})) {
    if (!idSet.has(giver) || !idSet.has(receiver)) continue; // someone was removed/excluded
    if (giver === receiver)
      return { ok: false, error: `Fixed match error: ${nameOf(giver)} can't be their own Santa.` };
    if (giver in forced)
      return { ok: false, error: `Fixed match error: ${nameOf(giver)} is pinned to two people.` };
    if (forcedReceivers.has(receiver))
      return { ok: false, error: `Fixed match error: two people are pinned to gift ${nameOf(receiver)}.` };
    forced[giver] = receiver;
    forcedReceivers.add(receiver);
  }

  const allowed = (giver, receiver) => {
    if (giver === receiver) return false;
    if (excludeSameTeam) {
      const gt = teamOf(giver);
      const rt = teamOf(receiver);
      if (gt && rt && gt === rt) return false;
    }
    return true;
  };

  // Quick feasibility note for the common unsatisfiable same-team case (ignoring pins).
  if (excludeSameTeam) {
    const counts = {};
    for (const p of players) {
      const t = (p.team || '').trim().toLowerCase();
      if (t) counts[t] = (counts[t] || 0) + 1;
    }
    for (const [t, c] of Object.entries(counts)) {
      if (c > n - c) {
        return {
          ok: false,
          error: `Team "${t}" has ${c} of ${n} players — too many for a same-team-excluded draw. Turn off team exclusion or add more players from other teams.`,
        };
      }
    }
  }

  const ids = players.map((p) => p.id);
  const remainingGivers = ids.filter((id) => !(id in forced));
  const ATTEMPTS = 600;

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const givers = shuffle(remainingGivers);
    const assignment = { ...forced };
    const takenReceiver = new Set(forcedReceivers);

    const backtrack = (idx) => {
      if (idx === givers.length) return true;
      const giver = givers[idx];
      const candidates = shuffle(ids).filter(
        (r) => !takenReceiver.has(r) && allowed(giver, r)
      );
      for (const r of candidates) {
        assignment[giver] = r;
        takenReceiver.add(r);
        if (backtrack(idx + 1)) return true;
        takenReceiver.delete(r);
        delete assignment[giver];
      }
      return false;
    };

    if (backtrack(0)) {
      return { ok: true, assignment };
    }
  }

  return {
    ok: false,
    error:
      'Could not find a valid matching with the current rules. Check your fixed matches, turn off same-team exclusion, or adjust the participant list.',
  };
}
