import { db, type Preset, valid } from "./data";
export type EventItem = Preset & { id: string; date: string };
export type Contents = { events: EventItem[]; log: string[] };
export type Vault = {
  salt: number[];
  iv: number[];
  body: number[];
  version: 1;
};
const random = (n: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(n)));
export const salt = () => random(16);
export async function derive(password: string, salt: number[]) {
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: 600000,
      salt: new Uint8Array(salt),
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function unseal(v: Vault, key: CryptoKey) {
  if (v.version !== 1 || v.iv.length !== 12 || v.salt.length !== 16)
    throw Error();
  const data = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(v.iv) },
    key,
    new Uint8Array(v.body),
  );
  const d: Contents = JSON.parse(new TextDecoder().decode(data));
  if (
    !Array.isArray(d.events) ||
    !Array.isArray(d.log) ||
    !d.events.every(
      (a) => valid(a) && typeof a.id === "string" && typeof a.date === "string",
    ) ||
    !d.log.every((x) => typeof x === "string")
  )
    throw Error();
  return d;
}
export async function commit(
  key: CryptoKey,
  salt: number[],
  content: Contents,
  old?: Vault,
) {
  const iv = random(12),
    data = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: new Uint8Array(iv) },
      key,
      new TextEncoder().encode(JSON.stringify(content)),
    );
  const v: Vault = {
    iv,
    salt,
    version: 1,
    body: Array.from(new Uint8Array(data)),
  };
  const tx = (await db()).transaction("vault", "readwrite");
  const current = await tx.store.get("owner");
  if (String(current?.iv) !== String(old?.iv)) throw Error("Konflik");
  await tx.store.put(v, "owner");
  await tx.done;
  return v;
}
