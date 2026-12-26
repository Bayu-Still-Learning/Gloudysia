import { createServer } from "node:http";
import { Server } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { ROOM_NAME, SERVER_PORT } from "@glodysia/shared";
import { WorldRoom } from "./rooms/WorldRoom";

const http = createServer((req, res) => {
  if (req.url !== "/health") return void res.writeHead(404).end();
  res.writeHead(200, {
    "content-type": "application/json",
    "access-control-allow-origin": process.env.WEB_ORIGIN ?? "http://localhost:3000",
  });
  res.end('{"ok":true}');
});
const game = new Server({ transport: new WebSocketTransport({ server: http }) });
game.define(ROOM_NAME, WorldRoom);
await game.listen(Number(process.env.PORT ?? SERVER_PORT));
