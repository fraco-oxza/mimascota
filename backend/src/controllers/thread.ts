/// <reference path="../types/express.d.ts" />
import { Request, Response } from "express";
import { ThreadService } from "../services/thread";
import { 
  AuthenticationError, 
  NotFoundError 
} from "../types/errors";
import { catchAsync, sendSuccess } from "../middleware/errorHandler";

export const getThreads = catchAsync(async (req: Request, res: Response) => {
  const { type } = req.query;
  const threadService: ThreadService = req.app.locals.threadService;
  const threads = await threadService.getThreads(type as string);
  sendSuccess(res, threads);
});

export const getThreadById = catchAsync(async (req: Request, res: Response): Promise<any> => {
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;
  
  const thread = await threadService.getThreadById(parseInt(id));
  if (!thread) {
    throw new NotFoundError("Thread");
  }
  sendSuccess(res, thread);
});

export const createThread = catchAsync(async (
  req: Request,
  res: Response
): Promise<any> => {
  if (!req.user) {
    throw new AuthenticationError("Unauthorized");
  }
  const threadService: ThreadService = req.app.locals.threadService;
  const thread = await threadService.createThread({
    ...req.body,
    ownerId: req.user.id,
  });
  sendSuccess(res, thread, 201);
});

export const getThreadResponses = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;
  const responses = await threadService.getThreadResponses(parseInt(id));
  sendSuccess(res, responses);
});

export const createResponse = catchAsync(async (
  req: Request,
  res: Response
): Promise<any> => {
  if (!req.user) {
    throw new AuthenticationError("Unauthorized");
  }
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;
  const response = await threadService.createResponse(
    parseInt(id),
    req.body.text,
    req.user.id
  );
  sendSuccess(res, response, 201);
});

export const likeThread = catchAsync(async (req: Request, res: Response): Promise<any> => {
  if (!req.user) {
    throw new AuthenticationError("Unauthorized");
  }
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;

  await threadService.likeThread(parseInt(id), req.user.id);
  sendSuccess(res, { message: "Thread liked successfully" });
});

export const unlikeThread = catchAsync(async (
  req: Request,
  res: Response
): Promise<any> => {
  if (!req.user) {
    throw new AuthenticationError("Unauthorized");
  }
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;

  await threadService.unlikeThread(parseInt(id), req.user.id);
  sendSuccess(res, { message: "Thread unliked successfully" });
});

export const getThreadLikeStatus = catchAsync(async (
  req: Request,
  res: Response
): Promise<any> => {
  if (!req.user) {
    throw new AuthenticationError("Unauthorized");
  }
  const { id } = req.params;
  const threadService: ThreadService = req.app.locals.threadService;

  const isLiked = await threadService.getThreadLikeStatus(
    parseInt(id),
    req.user.id
  );
  sendSuccess(res, { isLiked });
});
