import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { AuthUser } from "../types";

export function signAccessToken(payload: AuthUser): string {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
  };
  return jwt.sign(payload, env.jwtSecret, options);
}

export function verifyAccessToken(token: string): AuthUser {
  return jwt.verify(token, env.jwtSecret) as AuthUser;
}
