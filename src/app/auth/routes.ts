import express from "express";
import type { Router } from "express";
import AuthencationController from "./controller";
import {
  restrictToAuthenticatedUser,
  authenticationMiddleware,
} from "./middleware/auth.middleware";

const authenticationController = new AuthencationController();
export const authRouter: Router = express.Router();
authRouter.post(
  "/sign-up",
  authenticationController.handleSignup.bind(authenticationController),
);
authRouter.post(
  "/sign-in",
  authenticationController.handleSignin.bind(authenticationController),
);

authRouter.get(
  "/me",
  authenticationMiddleware(),
  restrictToAuthenticatedUser(),
  authenticationController.handleMe.bind(authenticationController),
);
