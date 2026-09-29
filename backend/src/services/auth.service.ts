import { User } from "../models/User.model";
import { comparePassword, hashPassword } from "../utils/password";
import { signAccessToken } from "../utils/jwt";
import { ApiError } from "../middleware/error.middleware";
import { LoginInput } from "../schemas/auth.schema";

// Compared against when the email doesn't exist, so response time doesn't
// reveal which emails are registered.
let dummyHashPromise: Promise<string> | null = null;
function getDummyHash(): Promise<string> {
  if (!dummyHashPromise) dummyHashPromise = hashPassword("timing-safe-dummy-password");
  return dummyHashPromise;
}

export async function login(input: LoginInput) {
  const user = await User.findOne({ email: input.email.toLowerCase() });

  if (!user) {
    await comparePassword(input.password, await getDummyHash());
    throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  const accessToken = signAccessToken({
    id: String(user._id),
    email: user.email,
    role: user.role,
  });

  return {
    accessToken,
    user: {
      id: String(user._id),
      email: user.email,
      role: user.role,
    },
  };
}
