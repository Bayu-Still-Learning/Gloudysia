import { createClient } from "@supabase/supabase-js";
import type { Me, Shared } from "@glodysia/shared/world";

const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
// null = tanpa Supabase: dunia hanya di memori, tanpa login
export const db = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
export type State = Shared & { time: number };

function check<T>({ data, error }: { data: T; error: { message: string } | null }) {
  if (error) throw new Error(error.message);
  return data;
}
export const userId = async (token: string) => (await db!.auth.getUser(token)).data.user?.id;
export const createWorld = async (owner: string) =>
  check(await db!.from("worlds").insert({ owner_id: owner, name: `Dunia ${new Date().toISOString().slice(0, 10)}` }).select("id").single())!.id as string;
export const loadWorld = async (id: string, owner: string) =>
  check(await db!.from("worlds").select("state").eq("id", id).eq("owner_id", owner).single())!.state as Partial<State>;
export const saveWorld = async (id: string, state: State) =>
  void check(await db!.from("worlds").update({ state, updated_at: new Date().toISOString() }).eq("id", id));
export const loadBag = async (world: string, user: string) =>
  check(await db!.from("world_members").select("bag").eq("world_id", world).eq("user_id", user).maybeSingle())?.bag as Me | undefined;
export const saveBag = async (world: string, user: string, bag: Me) =>
  void check(await db!.from("world_members").upsert({ world_id: world, user_id: user, bag, updated_at: new Date().toISOString() }));
