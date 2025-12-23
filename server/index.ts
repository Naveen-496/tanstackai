import Express from "express";
import cors from "cors";
import { generateResponse } from "./ai";
import dotenv from "dotenv";
import { toServerSentEventsStream } from "@tanstack/ai";

dotenv.config();

const app = Express();
app.use(Express.json());
app.use(cors());

function extractSSEData(chunk: string): string {
  return chunk
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.replace(/^data:\s?/, ""))
    .join("");
}

function parseJSONChunks(chunk: string, onObject: (obj: any) => void) {
  // Split glued JSON objects: }{ → }|{
  const parts = chunk.split("}{");

  for (let i = 0; i < parts.length; i++) {
    let json = parts[i];

    if (i !== 0) json = "{" + json;
    if (i !== parts.length - 1) json = json + "}";

    try {
      onObject(JSON.parse(json ?? "{}"));
    } catch {
      // Ignore incomplete JSON chunks
    }
  }
}

function parseSSE(chunk: string, onJSON: (obj: any) => void) {
  const lines = chunk.split("\n");

  for (const line of lines) {
    if (!line.startsWith("data:")) continue;

    const payload = line.replace(/^data:\s?/, "").trim();

    if (!payload || payload === "[DONE]") continue;

    try {
      onJSON(JSON.parse(payload));
    } catch {
      // Ignore partial JSON
    }
  }
}

app.post("/chat", async (req, res) => {
  const { messages } = req.body;

  const response = await generateResponse(messages);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const stream = toServerSentEventsStream(response);
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8");

  let finalText = "";
  let meta: any = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    res.write(value);

    const decoded = decoder.decode(value, { stream: true });

    parseSSE(decoded, (data) => {
      if (data.type === "content") {
        if (!meta) {
          meta = {
            id: data.id,
            model: data.model,
            role: data.role,
          };
        }

        // Append ONLY new token
        finalText += data.delta ?? "";
      }
    });
  }

  console.log("Final Response:", { ...meta, content: finalText });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
