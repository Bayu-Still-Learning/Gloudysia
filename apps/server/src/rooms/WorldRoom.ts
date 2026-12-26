import { Room, type Client } from "@colyseus/core";
import { accept, type Pose } from "@glodysia/shared/movement";
import { apply, newShared, type Action, type Me } from "@glodysia/shared/world";
import * as store from "../persistence/store";
import { MAX_PLAYERS } from "@glodysia/shared";

const openWorlds = new Set<string>();

export class WorldRoom extends Room {
  maxMessagesPerSecond = 40; // pose terkirim 10 kali per detik
  private worldId = "";
  private users = new Map<string, string>(); // sessionId -> userId

  async onAuth(_client: Client, options: { token?: string }) {
    if (!store.db) return true;
    const user = options?.token ? await store.userId(options.token) : undefined;
    // satu akun hanya sekali per dunia agar tas tidak tergandakan
    if (!user || [...this.users.values()].includes(user)) return false;
    return user;
  }

  private async save() {
    if (!this.worldId) return;
    try {
      await store.saveWorld(this.worldId, { ...this.shared, time: this.time() });
      for (const [session, user] of this.users) {
        const bag = this.bags.get(session);
        if (bag) await store.saveBag(this.worldId, user, bag);
      }
    } catch (e) { console.error("gagal menyimpan", e); }
  }

  async onDispose() {
    await this.save();
    openWorlds.delete(this.worldId);
  }

  maxClients = MAX_PLAYERS;
  private players = new Map<string, Pose & { at: number }>();

  private shared = newShared();
  private bags = new Map<string, Me>();
  private born = Date.now();
  private time = () => (Date.now() - this.born) / 1000;
  private sync = () => this.broadcast("shared", { ...this.shared, time: this.time() });

  async onCreate(options: { token?: string; worldId?: string }) {
    if (store.db) {
      const owner = options?.token ? await store.userId(options.token) : undefined;
      if (!owner) throw new Error("Harus masuk dulu.");
      if (options.worldId) {
        if (openWorlds.has(options.worldId)) throw new Error("Dunia sedang dibuka.");
        const { time = 0, ...saved } = await store.loadWorld(options.worldId, owner);
        Object.assign(this.shared, saved);
        this.born = Date.now() - time * 1000;
        this.worldId = options.worldId;
      } else this.worldId = await store.createWorld(owner);
      openWorlds.add(this.worldId);
      this.clock.setInterval(() => void this.save(), 15000);
    }
    this.onMessage("hello", (c: Client) => { const bag = this.bags.get(c.sessionId);
      if (bag) c.send("me", bag); c.send("shared", { ...this.shared, time: this.time() }); });
    this.onMessage("act", (c: Client, a: Action) => {
      const me = this.bags.get(c.sessionId), pose = this.players.get(c.sessionId);
      if (!me || !pose || !a) return;
      const result = apply(this.shared, me, pose, this.time(), a);
      c.send("me", me);
      this.sync();
      c.send("result", { ...result, action: a });
    });
    this.clock.setInterval(this.sync, 500);
    this.setPrivate(true); // hanya bisa dimasuki dengan kode
    this.onMessage("pose", (client: Client, p: Pose) => {
      const old = this.players.get(client.sessionId), now = Date.now();
      if (old && accept(old, p, (now - old.at) / 1000)) this.players.set(client.sessionId, { x: p.x, y: p.y, z: p.z, face: p.face, at: now });
    });
    this.clock.setInterval(() => this.broadcast("players", [...this.players]), 100);
  }
  async onJoin(client: Client) {
    let bag: Me | undefined;
    if (this.worldId) {
      this.users.set(client.sessionId, client.auth);
      bag = await store.loadBag(this.worldId, client.auth);
    }
    this.bags.set(client.sessionId, bag ?? { inv: {}, sample: null });
    client.send("me", this.bags.get(client.sessionId));
    this.players.set(client.sessionId, { x: 0, y: 1, z: 0, face: 0, at: Date.now() });
  }
  async onLeave(client: Client, consented?: boolean) {
    if (!consented) {
      try { await this.allowReconnection(client, 30); return; } catch { /* waktu habis */ }
    }
    await this.save();
    this.users.delete(client.sessionId);
    this.players.delete(client.sessionId);
    this.bags.delete(client.sessionId);
  }
}
