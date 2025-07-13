/// <reference path="../types/express.d.ts" />
import express from "express";
import { app } from "../services/app";
import { 
  ValidationError, 
  AuthenticationError, 
  NotFoundError 
} from "../types/errors";
import { catchAsync, sendSuccess } from "../middleware/errorHandler";

export const createOwner = catchAsync(async (
  request: express.Request,
  response: express.Response
) => {
  const { email, password, name } = request.body;
  
  if (!email || !password || !name) {
    throw new ValidationError("Email, password and name are required");
  }

  const id = await app.locals.authService.createUser(email, password, name);
  sendSuccess(response, { id, name, email }, 200);
});

export const getOwnerProfile = catchAsync(async (
  request: express.Request,
  response: express.Response
) => {
  const ownerId = request.user?.id;

  if (!ownerId) {
    throw new AuthenticationError("User not authenticated");
  }

  const ownerProfile = await request.app.locals.authService.getOwnerProfile(ownerId);

  if (!ownerProfile) {
    throw new NotFoundError("Owner");
  }

  sendSuccess(response, ownerProfile);
});

export const updateOwnerProfile = catchAsync(async (
  request: express.Request,
  response: express.Response
) => {
  const ownerId = request.user?.id;

  if (!ownerId) {
    throw new AuthenticationError("User not authenticated");
  }

  const { name, email, password } = request.body;

  // Validate that at least one field is provided
  if (!name && !email && !password) {
    throw new ValidationError("At least one field (name, email, or password) must be provided");
  }

  // Validate email format if provided
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ValidationError("Invalid email format");
  }

  // Validate password length if provided
  if (password && password.length < 8) {
    throw new ValidationError("Password must be at least 8 characters long");
  }

  const updates: { name?: string; email?: string; password?: string } = {};
  if (name) updates.name = name;
  if (email) updates.email = email;
  if (password) updates.password = password;

  const updatedProfile = await request.app.locals.authService.updateOwnerProfile(
    ownerId,
    updates
  );

  if (!updatedProfile) {
    throw new NotFoundError("Owner");
  }

  sendSuccess(response, updatedProfile);
});
