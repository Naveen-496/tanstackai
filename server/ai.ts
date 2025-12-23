import { chat, toolDefinition } from "@tanstack/ai";
import { ollamaText } from "@tanstack/ai-ollama";
import { z } from "zod";

const usersData = [
  { name: "Naveen", age: 20 },
  { name: "Alice", age: 25 },
  { name: "Bob", age: 30 },
  { name: "Charlie", age: 28 },
  { name: "Diana", age: 24 },
  { name: "Eve", age: 27 },
  { name: "Frank", age: 32 },
  { name: "Grace", age: 26 },
  { name: "Henry", age: 29 },
  { name: "Ivy", age: 23 },
];

const getUsersDataTool = toolDefinition({
  name: "get_users_data",
  description: "This tool is used to retrieve user data.",
  inputSchema: z.object({
    name: z.string(),
  }),
  outputSchema: z.object({
    data: z.array(
      z.object({
        name: z.string(),
        age: z.number(),
      })
    ),
  }),
});

const getUsersData = getUsersDataTool.server(async ({ name }) => {
  const users = usersData.filter((user) =>
    user.name.toLowerCase().includes(name.trim().toLocaleLowerCase())
  );
  return Promise.resolve({ data: users });
});

export async function generateResponse(
  messages: Array<{ role: "user" | "assistant"; content: string }>
) {
  const response = chat({
    adapter: ollamaText("llama3.1:8b"),
    messages,
    // tools: [getUsersData],
    stream: true,
    systemPrompts: [
      `You are an AI assistant that helps people in providing short and sweet answers to user queries.`,
      `Always be very concise and provide answers in markdown format. and use bullet points where necessary. And use emojis where necessary.`,
    ],
  });

  return response;
}
