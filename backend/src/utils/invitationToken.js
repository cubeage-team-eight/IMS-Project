import {
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const TOKEN_BYTES = 32;
const RAW_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const TOKEN_HASH_PATTERN = /^[a-f0-9]{64}$/i;

const isValidRawToken = (token) => {
  if (typeof token !== "string" || !RAW_TOKEN_PATTERN.test(token)) {
    return false;
  }

  const decodedToken = Buffer.from(token, "base64url");

  return (
    decodedToken.length === TOKEN_BYTES &&
    decodedToken.toString("base64url") === token
  );
};

const hashValidatedToken = (token) =>
  createHash("sha256").update(token, "utf8").digest("hex");

export const generateInvitationToken = () => {
  const rawToken = randomBytes(TOKEN_BYTES).toString("base64url");

  return {
    rawToken,
    tokenHash: hashValidatedToken(rawToken),
  };
};

export const hashInvitationToken = (rawToken) => {
  if (!isValidRawToken(rawToken)) {
    throw new TypeError("Invalid invitation token.");
  }

  return hashValidatedToken(rawToken);
};

export const verifyInvitationToken = (rawToken, expectedHash) => {
  if (
    !isValidRawToken(rawToken) ||
    typeof expectedHash !== "string" ||
    !TOKEN_HASH_PATTERN.test(expectedHash)
  ) {
    return false;
  }

  const actualHashBuffer = Buffer.from(hashValidatedToken(rawToken), "hex");
  const expectedHashBuffer = Buffer.from(expectedHash, "hex");

  if (actualHashBuffer.length !== expectedHashBuffer.length) {
    return false;
  }

  return timingSafeEqual(actualHashBuffer, expectedHashBuffer);
};
