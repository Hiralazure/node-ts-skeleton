import jwt from "jsonwebtoken";
export interface UserTokenPayLoad {
  id: string;
}
const JWT_SECRET = "Iloveuyou";
export function createUserToken(payload: UserTokenPayLoad) {
  return jwt.sign(payload, JWT_SECRET);
}
export function verifyUserToken(token: string) {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as UserTokenPayLoad;
    return payload;
  } catch (error) {
    return null;
  }
}
