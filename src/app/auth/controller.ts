import type { Request, Response } from "express";
import { signupPayloadModel, signinPayloadModel } from "./models";
import { db } from "../../db";
import { usersTable } from "../../db/schema";
import { eq } from "drizzle-orm";
import { createHmac, randomBytes } from "node:crypto";
import { createUserToken, UserTokenPayLoad } from "./utils/token";
class AuthencationController {
  public async handleSignup(req: Request, res: Response) {
    const validationResult = await signupPayloadModel.safeDecodeAsync(req.body);
    if (!validationResult.success)
      return res.status(400).json({
        message: "body validation failed",
        error: validationResult.error.issues,
      });
    const { firstName, lastName, email, password } = validationResult.data;
    const usersEmailResult = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email));
    if (usersEmailResult.length > 0) {
      return res.status(400).json({
        message: `User with email ${email} already exist`,
      });
    }
    const salt = randomBytes(32).toString("hex");
    const hash = createHmac("sha256", salt).update(password).digest("hex");
    const [result] = await db
      .insert(usersTable)
      .values({
        firstName,
        lastName,
        email,
        password: hash,
        salt,
      })
      .returning({ id: usersTable.id });
    return res.status(201).json({
      message: "User has successfully created",
      data: { id: result?.id },
    });
  }
  public async handleSignin(req: Request, res: Response) {
    const validationResult = await signinPayloadModel.safeParseAsync(req.body);
    if (!validationResult.success)
      return res.status(400).json({
        message: "Body Validation failed",
        error: validationResult.error.issues,
      });
    const { email, password } = validationResult.data;
    const [userSelect] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email));
    if (!userSelect)
      return res
        .status(404)
        .json({ message: `user with email ${email} does not exists` });

    const salt = userSelect.salt!;
    const hash = createHmac("sha256", salt).update(password).digest("hex");
    if (userSelect.password !== hash)
      return res
        .status(400)
        .json({ message: "User email or pass word is incorrect" });
    const token = createUserToken({ id: userSelect.id });
    return res.status(200).json({ message: "sign successfully", token });
  }

  public async handleMe(req: Request, res: Response) {
    //@ts-ignore
    const { id } = req.user! as UserTokenPayLoad;
    const [userResult] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, id));
    return res.json({
      email: userResult?.email,
    });
  }
}

export default AuthencationController;
