import { eq } from "drizzle-orm";
import { db } from "../db";
import { messages } from "../schemas";

export type CreateMessage = typeof messages.$inferInsert;
export type Message = typeof messages.$inferSelect;

export async function saveMessage(data: CreateMessage) {
  const message = await db.insert(messages).values(data).returning();
  return message;
}

export async function findByConvId(conversationId: number) {
  const messageResult = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId));
  return messageResult;
}
