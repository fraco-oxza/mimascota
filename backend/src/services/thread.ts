import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { threadTable, threadTypeEnum } from "../models/thread";
import { responseTable } from "../models/response";
import { InferInsertModel, eq } from "drizzle-orm";

export interface ThreadService {
  getThreads(type?: string): Promise<(typeof threadTable.$inferSelect)[]>;
  createThread(
    thread: InferInsertModel<typeof threadTable>
  ): Promise<typeof threadTable.$inferSelect>;
  getThreadResponses(
    threadId: number
  ): Promise<(typeof responseTable.$inferSelect)[]>;
  createResponse(
    threadId: number,
    text: string,
    ownerId: number
  ): Promise<typeof responseTable.$inferSelect>;
}

export class ThreadServiceWithPG implements ThreadService {
  db: NodePgDatabase;

  constructor(db: NodePgDatabase) {
    this.db = db;
  }

  async getThreads(type?: string) {
    if (type) {
      if (threadTypeEnum.enumValues.includes(type as any)) {
        return this.db
          .select()
          .from(threadTable)
          .where(eq(threadTable.threadType, type as any));
      }
      return [];
    }
    return this.db.select().from(threadTable);
  }

  async createThread(thread: InferInsertModel<typeof threadTable>) {
    const [newThread] = await this.db
      .insert(threadTable)
      .values(thread)
      .returning();
    return newThread;
  }

  async getThreadResponses(threadId: number) {
    return this.db
      .select()
      .from(responseTable)
      .where(eq(responseTable.threadId, threadId));
  }

  async createResponse(threadId: number, text: string, ownerId: number) {
    const [newResponse] = await this.db
      .insert(responseTable)
      .values({ threadId, text, ownerId })
      .returning();
    return newResponse;
  }
}
