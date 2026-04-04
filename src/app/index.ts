import express from "express";
import type { Express } from "express";

export function createApplication(): Express {
  const app = express();
  app.get("/hello", (req, res) => {
    return res.json({ message: "Welcom to my first Ts project" });
  });
  return app;
}
