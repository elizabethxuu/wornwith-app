// The chain of custody on Base.
//
// Each stop in the coat's journey (wool farm, mill, ship, retail) has its own
// attestation on Base through the Ethereum Attestation Service. Each one
// references the one before it (the first references the passport record),
// so the four form a real, checkable chain.
//
// Honest about who signed: today every stop is recorded by Worn With Care's
// wallet, not by the supplier. The page says so ("supplier signature
// pending"). In a pilot, each supplier would sign its own stop with its own
// wallet, and SIGNERS below would list theirs.
//
// Loaded only with the Materials chain (lazy), so it adds nothing to the
// first visit.

import { ATTESTATION, PASSPORT_ID, SUPPLY_CHAIN, fingerprint } from "./passportRecord";

export const STAGE_SCHEMA = "string passportId,uint8 stageIndex,string stage,string place,string facilityCode,bytes32 recordHash";

// Filled in as each stop is published on base.easscan.org, in order. Until a
// stop has a UID the page shows it as "not yet on Base".
export const STAGE_SCHEMA_UID: string | null = "0xd3841d33600b720f863361b7dc5e71d19906d02e6e67aea0340de0d73748cb2a";
export const STAGE_UIDS: (string | null)[] = [
  "0x825e9b8f35b77ddc11b96ad93e59700535e9d42ce332e055fcfc6ec363d12412", // wool farm, refs the passport record
  "0x6ebcc2170278635df60dd6f2198beb2d16ea8304460c37b5723b4acc6e59f522", // milling
  "0x9c07be35e5971fb422b18a9fc4ef8ac99c603a09c694015c38d45ab0fe0a9896", // ship
  "0x16c152d552f1d5ff550dcea32ca85ca30314f38ed6d4642e860778a650865064", // retail
]; // published 2026-12-03 on Base (schema #2089)

export type StopState =
  | { state: "pending" }
  | { state: "verified"; time: number; txid: string; uid: string; attester: string }
  | { state: "mismatch"; uid: string }
  | { state: "unreachable" };

export type ChainCheck = { stops: StopState[]; linked: number };

type Raw = { id: string; attester: string; revoked: boolean; time: number; txid: string; refUID: string; decodedDataJson: string };
type Field = { name: string; value: { value: unknown } };

const lc = (s: unknown) => String(s ?? "").toLowerCase();
const num = (v: unknown) => Number(typeof v === "object" && v && "hex" in v ? parseInt(String((v as { hex: string }).hex), 16) : v);

// The values each stop's attestation must carry, in schema order.
export function stageValues(i: number, recordHash: string) {
  const s = SUPPLY_CHAIN[i];
  return { passportId: PASSPORT_ID, stageIndex: i + 1, stage: s.stage, place: s.place, facilityCode: s.code, recordHash };
}

// What each stop must reference: the passport record for the first stop,
// the previous stop for the rest.
export function expectedRef(i: number, uids: (string | null)[] = STAGE_UIDS): string | null {
  return i === 0 ? ATTESTATION.attestationUid : uids[i - 1];
}

// Checks every published stop against the record this page was built from.
// Never throws. `linked` is how many stops in a row, from the first, check out.
export async function checkChain(fetchImpl: typeof fetch = fetch, uids: (string | null)[] = STAGE_UIDS): Promise<ChainCheck> {
  const ids = uids.filter((u): u is string => !!u);
  const pending = (): StopState => ({ state: "pending" });
  if (ids.length === 0) return { stops: uids.map(pending), linked: 0 };
  const recordHash = lc(await fingerprint());
  let rows: Raw[] = [];
  try {
    const res = await fetchImpl(ATTESTATION.graphql, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "query($ids:[String!]){attestations(where:{id:{in:$ids}}){id attester revoked time txid refUID decodedDataJson}}",
        variables: { ids },
      }),
    });
    if (!res.ok) throw new Error(String(res.status));
    rows = (await res.json())?.data?.attestations ?? [];
  } catch {
    return { stops: uids.map((u) => (u ? { state: "unreachable" } : pending())), linked: 0 };
  }
  const publisher = lc(ATTESTATION.publisherAddress);
  const stops = uids.map((uid, i): StopState => {
    if (!uid) return pending();
    const a = rows.find((r) => lc(r.id) === lc(uid));
    if (!a) return { state: "unreachable" };
    const f: Field[] = JSON.parse(a.decodedDataJson || "[]");
    const get = (n: string) => f.find((x) => x.name === n)?.value?.value;
    const want = stageValues(i, recordHash);
    const ok =
      !a.revoked &&
      (!publisher || lc(a.attester) === publisher) &&
      lc(a.refUID) === lc(expectedRef(i, uids)) &&
      get("passportId") === want.passportId &&
      num(get("stageIndex")) === want.stageIndex &&
      get("stage") === want.stage &&
      get("place") === want.place &&
      get("facilityCode") === want.facilityCode &&
      lc(get("recordHash")) === recordHash;
    return ok ? { state: "verified", time: Number(a.time), txid: a.txid, uid, attester: a.attester } : { state: "mismatch", uid };
  });
  let linked = 0;
  while (linked < stops.length && stops[linked].state === "verified") linked++;
  return { stops, linked };
}
