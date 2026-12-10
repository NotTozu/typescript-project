import express from "express";
import { createServer } from "node:http";
import { join } from "node:path";
import { Server, Socket } from "socket.io";

// Shape of a chat message
interface ChatMessage {
    name: string;
    msg: string;
}

// Events the browser sends
interface ClientToServerEvents {
    "set name": (name: string) => void;
    "send message": (data: string) => void;
}

// Events the server sends
interface ServerToClientEvents {
    "user list": (names: string[]) => void;
    "new message": (data: ChatMessage) => void;
}

type ChatSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

const PORT = 3000;
const app = express();
const server = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(server);
const users = new Map<string, string>(); // socket id -> name

// Send the online names to everyone
function sendUserList(): void {
    io.emit("user list", [...users.values()]);
}

// Show the chat page
app.get("/", (_req, res) => {
    res.sendFile(join(import.meta.dirname, "..", "index.html"));
});

io.on("connection", (socket: ChatSocket) => {
    socket.on("set name", (name) => {
        users.set(socket.id, name);
        sendUserList();
    });

    socket.on("disconnect", () => {
        users.delete(socket.id);
        sendUserList();
    });

    // Send each message to everyone
    socket.on("send message", (data) => {
        const name = users.get(socket.id);
        if (name) {
            io.emit("new message", { name, msg: data });
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});