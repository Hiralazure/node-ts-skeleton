import type { Request, Response, NextFunction } from "express";
import { verifyUserToken } from "../utils/token";
export function authenticationMiddleware() {
  return function (req: Request, res: Response, next: NextFunction) {
    const header = req.headers["authorization"];
    if (!header) next();
    if (!header?.startsWith("Bearer")) {
      return res
        .status(400)
        .json({ error: "authentication header must start with bearer" });
    }
    const token = header.split(" ")[1];
    if (!token)
      return res.status(400).json({
        error: "authentication header must start with bearer and token",
      });
    const user = verifyUserToken(token);
    //@ts-ignore
    req.user = user;
    next();
  };
}
export function restrictToAuthenticatedUser() {
  return function (req: Request, res: Response, next: NextFunction) {
    //@ts-ignore
    if (!req.user)
      return res.status(401).json({ error: "Authencitcation required" });
    return next();
  };
}
