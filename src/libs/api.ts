import "server-only";

import axios, { isAxiosError, type AxiosInstance } from "axios";
import { cookies } from "next/headers";
import { cache } from "react";

/**
 * Cookie httpOnly com o token de sessão (64 hex).
 * Quem grava é uma Server Action depois de `login` ou `registerUser`.
 * `cookies().set` não funciona durante o render de um Server Component.
 */
export const SESSION_COOKIE = "token";

const ERROR_CODES = [
  "VALIDATION_ERROR",
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "CONFLICT",
  "INTERNAL_ERROR",
] as const;

export type ApiErrorCode = (typeof ERROR_CODES)[number];

export type ApiErrorDetail = {
  path: string;
  message: string;
};

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: ApiErrorDetail[];
  };
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: ApiErrorDetail[];

  constructor(status: number, error: ApiErrorBody["error"]) {
    super(error.message);
    this.name = "ApiError";
    this.status = status;
    this.code = error.code;
    this.details = error.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export type Health = {
  status: "ok" | "error";
  database: "up" | "down";
  timestamp: string;
};

export type RegisterRequest = {
  name: string;
  email: string;
  password: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type CreatePostRequest = {
  title: string;
  content: string;
  premium?: boolean;
};

export type UpdatePostRequest =
  | { title: string; content?: string }
  | { title?: string; content: string };

export type CreateReplyRequest = {
  content: string;
};

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  avatarUrl: string | null;
  premium: boolean;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
};

export type Me = {
  id: number;
  name: string;
  email: string;
  avatarUrl: string | null;
  premium: boolean;
  createdAt: string;
};

export type Author = {
  id: number;
  name: string;
};

export type PostSummary = {
  id: number;
  title: string;
  content: string;
  imageUrl: string | null;
  premium: boolean;
  createdAt: string;
  author: Author;
  likesCount: number;
  repliesCount: number;
};

export type Reply = {
  id: number;
  content: string;
  createdAt: string;
  author: Author;
};

export type PostDetail = PostSummary & {
  likedByMe: boolean;
  replies: Reply[];
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PostList = {
  data: PostSummary[];
  meta: PaginationMeta;
};

export type LikesCount = {
  likes: number;
};

export type CheckoutSession = {
  url: string;
};

export type UploadFolder = "posts" | "avatars";

type AuthMode = "none" | "optional" | "required";

type RequestConfig = {
  method: "GET" | "POST" | "PUT" | "DELETE";
  url: string;
  data?: unknown;
  params?: Record<string, string | number>;
  headers?: Record<string, string>;
  responseType?: "arraybuffer";
  validateStatus?: (status: number) => boolean;
};

function getBackendUrl(): string {
  const url = process.env.BACKEND_URL?.trim();
  if (!url) {
    throw new Error("BACKEND_URL is not set");
  }
  return url.replace(/\/+$/, "");
}

let client: AxiosInstance | undefined;

function getClient(): AxiosInstance {
  client ??= axios.create({
    baseURL: getBackendUrl(),
    headers: { Accept: "application/json" },
  });
  return client;
}

function isErrorDetail(value: unknown): value is ApiErrorDetail {
  if (typeof value !== "object" || value === null) return false;
  const detail = value as { path?: unknown; message?: unknown };
  return typeof detail.path === "string" && typeof detail.message === "string";
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== "object" || value === null || !("error" in value)) {
    return false;
  }

  const error = value.error;
  if (typeof error !== "object" || error === null) return false;

  const body = error as {
    code?: unknown;
    message?: unknown;
    details?: unknown;
  };

  if (typeof body.message !== "string" || typeof body.code !== "string") {
    return false;
  }

  if (!(ERROR_CODES as readonly string[]).includes(body.code)) {
    return false;
  }

  if (body.details === undefined) return true;

  return Array.isArray(body.details) && body.details.every(isErrorDetail);
}

function decodePayload(data: unknown): unknown {
  if (typeof data === "string") {
    try {
      return JSON.parse(data) as unknown;
    } catch {
      return data;
    }
  }

  if (data instanceof ArrayBuffer) {
    return decodePayload(new TextDecoder().decode(data));
  }

  if (ArrayBuffer.isView(data)) {
    const bytes = new Uint8Array(
      data.buffer,
      data.byteOffset,
      data.byteLength,
    );
    return decodePayload(new TextDecoder().decode(bytes));
  }

  return data;
}

function toArrayBuffer(data: unknown): ArrayBuffer {
  if (data instanceof ArrayBuffer) return data;

  if (ArrayBuffer.isView(data)) {
    return data.buffer.slice(
      data.byteOffset,
      data.byteOffset + data.byteLength,
    ) as ArrayBuffer;
  }

  throw new ApiError(500, {
    code: "INTERNAL_ERROR",
    message: "Internal server error",
  });
}

function normalizeError(error: unknown): Error {
  if (!isAxiosError(error)) {
    return error instanceof Error ? error : new Error("Unexpected error");
  }

  const status = error.response?.status ?? 0;
  const data = decodePayload(error.response?.data);

  if (isApiErrorBody(data)) {
    return new ApiError(status, data.error);
  }

  if (!error.response) {
    return new ApiError(0, {
      code: "INTERNAL_ERROR",
      message: error.message || "Backend unavailable",
    });
  }

  return new ApiError(status, {
    code: "INTERNAL_ERROR",
    message: "Internal server error",
  });
}

async function readToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value?.trim();
  return token || undefined;
}

async function authorizationHeader(
  mode: AuthMode,
): Promise<Record<string, string> | undefined> {
  if (mode === "none") return undefined;

  const token = await readToken();
  if (!token) {
    if (mode === "required") {
      throw new ApiError(401, {
        code: "UNAUTHORIZED",
        message: "Missing or invalid token",
      });
    }
    return undefined;
  }

  return { Authorization: `Bearer ${token}` };
}

async function send<T>(config: RequestConfig, auth: AuthMode): Promise<T> {
  const authorization = await authorizationHeader(auth);

  try {
    const response = await getClient().request<T>({
      method: config.method,
      url: config.url,
      data: config.data,
      params: config.params,
      responseType: config.responseType,
      // `undefined` here replaces axios's default and accepts every status.
      ...(config.validateStatus
        ? { validateStatus: config.validateStatus }
        : {}),
      headers: {
        ...config.headers,
        ...authorization,
      },
    });
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

function imageBody(image: Blob): FormData {
  const body = new FormData();
  const filename =
    image instanceof File && image.name !== "" ? image.name : "image";
  body.append("image", image, filename);
  return body;
}

/** URL absoluta de um `imageUrl` ou `avatarUrl` relativo (`/uploads/...`). */
export function assetUrl(path: string | null): string | null {
  if (path == null || path === "") return null;
  if (/^https?:\/\//i.test(path)) return path;
  const base = getBackendUrl();
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
}

export const getHealth = cache(async function getHealth(): Promise<Health> {
  return send<Health>(
    {
      method: "GET",
      url: "/api/health",
      validateStatus: (status) => status === 200 || status === 503,
    },
    "none",
  );
});

export async function registerUser(
  body: RegisterRequest,
): Promise<AuthSession> {
  return send<AuthSession>(
    { method: "POST", url: "/api/auth/register", data: body },
    "none",
  );
}

export async function login(body: LoginRequest): Promise<AuthSession> {
  return send<AuthSession>(
    { method: "POST", url: "/api/auth/login", data: body },
    "none",
  );
}

export const listPosts = cache(async function listPosts(
  page?: number,
): Promise<PostList> {
  return send<PostList>(
    {
      method: "GET",
      url: "/api/posts",
      params: page === undefined ? undefined : { page },
    },
    "optional",
  );
});

export async function createPost(
  body: CreatePostRequest,
): Promise<PostSummary> {
  return send<PostSummary>(
    { method: "POST", url: "/api/posts", data: body },
    "required",
  );
}

export const getPost = cache(async function getPost(
  id: number,
): Promise<PostDetail> {
  return send<PostDetail>(
    { method: "GET", url: `/api/posts/${id}` },
    "optional",
  );
});

export async function updatePost(
  id: number,
  body: UpdatePostRequest,
): Promise<PostSummary> {
  return send<PostSummary>(
    { method: "PUT", url: `/api/posts/${id}`, data: body },
    "required",
  );
}

export async function deletePost(id: number): Promise<void> {
  await send<unknown>({ method: "DELETE", url: `/api/posts/${id}` }, "required");
}

export async function updatePostImage(
  id: number,
  image: Blob,
): Promise<PostSummary> {
  return send<PostSummary>(
    {
      method: "PUT",
      url: `/api/posts/${id}/image`,
      data: imageBody(image),
    },
    "required",
  );
}

export async function likePost(id: number): Promise<LikesCount> {
  return send<LikesCount>(
    { method: "POST", url: `/api/posts/${id}/likes` },
    "required",
  );
}

export async function unlikePost(id: number): Promise<LikesCount> {
  return send<LikesCount>(
    { method: "DELETE", url: `/api/posts/${id}/likes` },
    "required",
  );
}

export async function createReply(
  id: number,
  body: CreateReplyRequest,
): Promise<Reply> {
  return send<Reply>(
    { method: "POST", url: `/api/posts/${id}/replies`, data: body },
    "required",
  );
}

export async function deleteReply(id: number, replyId: number): Promise<void> {
  await send<unknown>(
    { method: "DELETE", url: `/api/posts/${id}/replies/${replyId}` },
    "required",
  );
}

export const getMe = cache(async function getMe(): Promise<Me> {
  return send<Me>({ method: "GET", url: "/api/me" }, "required");
});

export async function createCheckout(): Promise<CheckoutSession> {
  return send<CheckoutSession>(
    { method: "POST", url: "/api/me/checkout" },
    "required",
  );
}

export async function updateAvatar(image: Blob): Promise<Me> {
  return send<Me>(
    { method: "PUT", url: "/api/me/avatar", data: imageBody(image) },
    "required",
  );
}

export const getUpload = cache(async function getUpload(
  folder: UploadFolder,
  filename: string,
): Promise<ArrayBuffer> {
  const data = await send<ArrayBuffer>(
    {
      method: "GET",
      url: `/uploads/${encodeURIComponent(folder)}/${encodeURIComponent(filename)}`,
      responseType: "arraybuffer",
      headers: { Accept: "image/webp" },
    },
    "none",
  );
  return toArrayBuffer(data);
});
