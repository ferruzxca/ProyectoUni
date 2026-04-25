import { z } from "zod";
import { resolveDatabaseUrl } from "@/src/lib/database-url";

const booleanFlag = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z
    .string()
    .default("mysql://campus_user:campus_password@localhost:3306/campus_elevate"),
  NEXTAUTH_URL: z.string().url().default("http://localhost:3000"),
  NEXTAUTH_SECRET: z
    .string()
    .min(32)
    .default("change-this-with-a-long-random-secret-at-least-32-characters"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  PLATFORM_NAME: z.string().default("Campus Elevate LMS"),
  NEXT_PUBLIC_PLATFORM_NAME: z.string().optional(),
  DEFAULT_ADMIN_EMAIL: z
    .string()
    .email()
    .default("admin@campuselevate.local"),
  DEFAULT_ADMIN_PASSWORD: z.string().default("Admin12345!"),
  DEFAULT_EXAM_ATTEMPTS: z.coerce.number().int().min(1).default(1),
  REQUIRE_COURSE_APPROVAL: booleanFlag,
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASSWORD: z.string().optional().default(""),
  SMTP_FROM: z.string().default("Campus Elevate <no-reply@campuselevate.local>"),
  STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  STORAGE_LOCAL_ROOT: z.string().default("./storage"),
  S3_ENDPOINT: z.string().optional().default(""),
  S3_REGION: z.string().default("us-east-1"),
  S3_BUCKET: z.string().default("campus-elevate"),
  S3_ACCESS_KEY: z.string().optional().default(""),
  S3_SECRET_KEY: z.string().optional().default(""),
  S3_FORCE_PATH_STYLE: booleanFlag,
});

const parsed = envSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL: resolveDatabaseUrl(process.env),
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  APP_URL: process.env.APP_URL,
  PLATFORM_NAME: process.env.PLATFORM_NAME,
  NEXT_PUBLIC_PLATFORM_NAME: process.env.NEXT_PUBLIC_PLATFORM_NAME,
  DEFAULT_ADMIN_EMAIL: process.env.DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD: process.env.DEFAULT_ADMIN_PASSWORD,
  DEFAULT_EXAM_ATTEMPTS: process.env.DEFAULT_EXAM_ATTEMPTS,
  REQUIRE_COURSE_APPROVAL: process.env.REQUIRE_COURSE_APPROVAL,
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: process.env.SMTP_PORT,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASSWORD: process.env.SMTP_PASSWORD,
  SMTP_FROM: process.env.SMTP_FROM,
  STORAGE_DRIVER: process.env.STORAGE_DRIVER,
  STORAGE_LOCAL_ROOT: process.env.STORAGE_LOCAL_ROOT,
  S3_ENDPOINT: process.env.S3_ENDPOINT,
  S3_REGION: process.env.S3_REGION,
  S3_BUCKET: process.env.S3_BUCKET,
  S3_ACCESS_KEY: process.env.S3_ACCESS_KEY,
  S3_SECRET_KEY: process.env.S3_SECRET_KEY,
  S3_FORCE_PATH_STYLE: process.env.S3_FORCE_PATH_STYLE,
});

export const env = {
  ...parsed,
  NEXT_PUBLIC_PLATFORM_NAME:
    parsed.NEXT_PUBLIC_PLATFORM_NAME || parsed.PLATFORM_NAME,
};
