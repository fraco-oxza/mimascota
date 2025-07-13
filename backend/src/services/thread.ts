import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { threadTable, threadTypeEnum } from "../models/thread";
import { responseTable } from "../models/response";
import { threadLikeTable } from "../models/threadLike";
import { ownerTable } from "../models/owner";
import { InferInsertModel, eq, and, count, sql } from "drizzle-orm";

export interface ThreadService {
  getThreads(
    type?: string
  ): Promise<(typeof threadTable.$inferSelect & { likeCount: number; ownerName: string })[]>;
  getThreadById(
    id: number
  ): Promise<(typeof threadTable.$inferSelect & { likeCount: number; ownerName: string }) | null>;
  createThread(
    thread: InferInsertModel<typeof threadTable>
  ): Promise<typeof threadTable.$inferSelect>;
  getThreadResponses(
    threadId: number
  ): Promise<(typeof responseTable.$inferSelect & { ownerName: string })[]>;
  createResponse(
    threadId: number,
    text: string,
    ownerId: number
  ): Promise<typeof responseTable.$inferSelect & { ownerName: string }>;
  likeThread(threadId: number, ownerId: number): Promise<void>;
  unlikeThread(threadId: number, ownerId: number): Promise<void>;
  getThreadLikeStatus(threadId: number, ownerId: number): Promise<boolean>;
}

export class ThreadServiceWithPG implements ThreadService {
  db: NodePgDatabase;

  constructor(db: NodePgDatabase) {
    this.db = db;
  }

  async getThreads(type?: string) {
    const baseQuery = this.db
      .select({
        id: threadTable.id,
        title: threadTable.title,
        description: threadTable.description,
        createdAt: threadTable.createdAt,
        ownerId: threadTable.ownerId,
        threadType: threadTable.threadType,
        ownerName: ownerTable.name,
        likeCount: sql<number>`COALESCE(COUNT(DISTINCT ${threadLikeTable.ownerId}), 0)`.as("likeCount"),
        threadCountResponses: sql<number>`COALESCE(COUNT(DISTINCT ${responseTable.id}), 0)`.as("threadCountResponses"),
      })
      .from(threadTable)
      .innerJoin(ownerTable, eq(threadTable.ownerId, ownerTable.id))
      .leftJoin(threadLikeTable, eq(threadTable.id, threadLikeTable.threadId))
      .leftJoin(responseTable, eq(threadTable.id, responseTable.threadId))
      .groupBy(
        threadTable.id,
        threadTable.title,
        threadTable.description,
        threadTable.createdAt,
        threadTable.ownerId,
        threadTable.threadType,
        ownerTable.name
      );
    
    if (type && threadTypeEnum.enumValues.includes(type as any)) {
      return baseQuery.where(eq(threadTable.threadType, type as any));
    }

    return baseQuery;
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
      .select({
        id: responseTable.id,
        text: responseTable.text,
        createdAt: responseTable.createdAt,
        threadId: responseTable.threadId,
        ownerId: responseTable.ownerId,
        ownerName: ownerTable.name,
      })
      .from(responseTable)
      .innerJoin(ownerTable, eq(responseTable.ownerId, ownerTable.id))
      .where(eq(responseTable.threadId, threadId));
  }

  async createResponse(threadId: number, text: string, ownerId: number) {
    const [newResponse] = await this.db
      .insert(responseTable)
      .values({ threadId, text, ownerId })
      .returning();
    
    // Get the owner name for the response
    const ownerResult = await this.db
      .select({ name: ownerTable.name })
      .from(ownerTable)
      .where(eq(ownerTable.id, ownerId))
      .limit(1);
    
    return {
      ...newResponse,
      ownerName: ownerResult[0]?.name || 'Usuario desconocido'
    };
  }

  async likeThread(threadId: number, ownerId: number): Promise<void> {
    await this.db
      .insert(threadLikeTable)
      .values({ threadId, ownerId })
      .onConflictDoNothing();
  }

  async unlikeThread(threadId: number, ownerId: number): Promise<void> {
    await this.db
      .delete(threadLikeTable)
      .where(
        and(
          eq(threadLikeTable.threadId, threadId),
          eq(threadLikeTable.ownerId, ownerId)
        )
      );
  }

  async getThreadLikeStatus(
    threadId: number,
    ownerId: number
  ): Promise<boolean> {
    const result = await this.db
      .select()
      .from(threadLikeTable)
      .where(
        and(
          eq(threadLikeTable.threadId, threadId),
          eq(threadLikeTable.ownerId, ownerId)
        )
      )
      .limit(1);

    return result.length > 0;
  }

  async getThreadById(id: number) {
    const result = await this.db
      .select({
        id: threadTable.id,
        title: threadTable.title,
        description: threadTable.description,
        createdAt: threadTable.createdAt,
        ownerId: threadTable.ownerId,
        threadType: threadTable.threadType,
        ownerName: ownerTable.name,
        likeCount: sql<number>`COALESCE(COUNT(DISTINCT ${threadLikeTable.ownerId}), 0)`.as("likeCount"),
        threadCountResponses: sql<number>`COALESCE(COUNT(DISTINCT ${responseTable.id}), 0)`.as("threadCountResponses"),
      })
      .from(threadTable)
      .innerJoin(ownerTable, eq(threadTable.ownerId, ownerTable.id))
      .leftJoin(threadLikeTable, eq(threadTable.id, threadLikeTable.threadId))
      .leftJoin(responseTable, eq(threadTable.id, responseTable.threadId))
      .where(eq(threadTable.id, id))
      .groupBy(
        threadTable.id,
        threadTable.title,
        threadTable.description,
        threadTable.createdAt,
        threadTable.ownerId,
        threadTable.threadType,
        ownerTable.name
      )
      .limit(1);

    return result.length > 0 ? result[0] : null;
  }
}
