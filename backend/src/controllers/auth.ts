import express from "express";
import { 
  ValidationError, 
  AuthenticationError 
} from "../types/errors";
import { catchAsync, sendSuccess } from "../middleware/errorHandler";

export const authorize = catchAsync(async (
  request: express.Request,
  response: express.Response
) => {
  const { email, password } = request.body;

  if (!email || !password) {
    throw new AuthenticationError("Email and password are required");
  }

  const token = await request.app.locals.authService.createSession(
    email,
    password
  );
  
  response.status(200).json({ token });
});
