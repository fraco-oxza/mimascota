/// <reference path="../types/express.d.ts" />
import { Request, Response } from "express";
import { ThreadService } from "../services/thread";

export const getThreads = async (req: Request, res: Response) => {
  const { type } = req.query;
  const threadService: ThreadService = req.app.locals.threadService;
  const threads = await threadService.getThreads(type as string);
  res.json(threads);
};

export const getThreadById = async (req: Request, res: Response): Promise<any> => {
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;
  
  try {
    const thread = await threadService.getThreadById(parseInt(id));
    if (!thread) {
      return res.status(404).json({ error: "Thread not found" });
    }
    res.json(thread);
  } catch (error) {
    console.error("Error fetching thread:", error);
    res.status(500).json({ error: "Failed to fetch thread" });
  }
};

export const createThread = async (
  req: Request,
  res: Response
): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const threadService: ThreadService = req.app.locals.threadService;
  const thread = await threadService.createThread({
    ...req.body,
    ownerId: req.user.id,
  });
  res.status(201).json(thread);
};

export const getThreadResponses = async (req: Request, res: Response) => {
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;
  const responses = await threadService.getThreadResponses(parseInt(id));
  res.json(responses);
};

export const createResponse = async (
  req: Request,
  res: Response
): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;
  const response = await threadService.createResponse(
    parseInt(id),
    req.body.text,
    req.user.id
  );
  res.status(201).json(response);
};

export const likeThread = async (req: Request, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;

  try {
    await threadService.likeThread(parseInt(id), req.user.id);
    res.status(200).json({ message: "Thread liked successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to like thread" });
  }
};

export const unlikeThread = async (
  req: Request,
  res: Response
): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;

  try {
    await threadService.unlikeThread(parseInt(id), req.user.id);
    res.status(200).json({ message: "Thread unliked successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to unlike thread" });
  }
};

export const getThreadLikeStatus = async (
  req: Request,
  res: Response
): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;

  try {
    const isLiked = await threadService.getThreadLikeStatus(
      parseInt(id),
      req.user.id
    );
    res.status(200).json({ isLiked });
  } catch (error) {
    res.status(500).json({ error: "Failed to get like status" });
  }
};
