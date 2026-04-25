import { hash, verify } from "@node-rs/argon2";

const hashingConfig = {
  algorithm: 2,
  memoryCost: 19_456,
  timeCost: 3,
  parallelism: 1,
  outputLen: 32,
};

export async function hashPassword(password: string) {
  return hash(password, hashingConfig);
}

export async function verifyPassword(
  password: string,
  passwordHash: string | null | undefined,
) {
  if (!passwordHash) {
    return false;
  }

  return verify(passwordHash, password, hashingConfig);
}
