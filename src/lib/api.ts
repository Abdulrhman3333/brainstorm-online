import { getAdminKey, getNickname, getUserId } from "./identity";
import type { Snapshot, VoteValue } from "./types";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request(
  path: string,
  init: RequestInit & { code?: string } = {}
): Promise<Record<string, unknown>> {
  const { code, ...rest } = init;
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "x-user-id": getUserId(),
  };
  if (code) {
    const adminKey = getAdminKey(code);
    if (adminKey) headers["x-admin-key"] = adminKey;
  }

  const res = await fetch(path, { ...rest, headers });
  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    // empty body
  }
  if (!res.ok) {
    throw new ApiError(
      typeof data.error === "string" ? data.error : "حدث خطأ غير متوقع",
      res.status
    );
  }
  return data;
}

export async function createSession(
  title: string
): Promise<{ code: string; adminKey: string }> {
  return (await request("/api/sessions", {
    method: "POST",
    body: JSON.stringify({ title }),
  })) as unknown as { code: string; adminKey: string };
}

export async function getSnapshot(
  code: string,
  version: number,
  signal?: AbortSignal
): Promise<{ changed: boolean; snapshot?: Snapshot }> {
  const uid = getUserId();
  const q = new URLSearchParams({ u: uid });
  if (version > 0) q.set("v", String(version));
  const data = await request(`/api/sessions/${encodeURIComponent(code)}?${q}`, {
    signal,
  });
  if (data.session) {
    return { changed: true, snapshot: data as unknown as Snapshot };
  }
  return { changed: false };
}

export async function createTopic(code: string, title: string): Promise<void> {
  await request(`/api/sessions/${encodeURIComponent(code)}/topics`, {
    method: "POST",
    code,
    body: JSON.stringify({ title }),
  });
}

export async function deleteTopic(code: string, topicId: string): Promise<void> {
  await request(`/api/topics/${encodeURIComponent(topicId)}`, {
    method: "DELETE",
    code,
  });
}

export async function createIdea(
  code: string,
  topicId: string,
  title: string,
  description: string
): Promise<void> {
  await request(`/api/topics/${encodeURIComponent(topicId)}/ideas`, {
    method: "POST",
    code,
    body: JSON.stringify({ title, description, authorName: getNickname() }),
  });
}

export async function updateIdea(
  code: string,
  ideaId: string,
  title: string,
  description: string
): Promise<void> {
  await request(`/api/ideas/${encodeURIComponent(ideaId)}`, {
    method: "PATCH",
    code,
    body: JSON.stringify({ title, description }),
  });
}

export async function deleteIdea(code: string, ideaId: string): Promise<void> {
  await request(`/api/ideas/${encodeURIComponent(ideaId)}`, {
    method: "DELETE",
    code,
  });
}

export async function voteIdea(
  code: string,
  ideaId: string,
  value: VoteValue
): Promise<void> {
  await request(`/api/ideas/${encodeURIComponent(ideaId)}/vote`, {
    method: "POST",
    code,
    body: JSON.stringify({ value }),
  });
}

export async function addComment(
  code: string,
  ideaId: string,
  text: string
): Promise<void> {
  await request(`/api/ideas/${encodeURIComponent(ideaId)}/comments`, {
    method: "POST",
    code,
    body: JSON.stringify({ text, authorName: getNickname() }),
  });
}

export async function updateComment(
  code: string,
  commentId: string,
  text: string
): Promise<void> {
  await request(`/api/comments/${encodeURIComponent(commentId)}`, {
    method: "PATCH",
    code,
    body: JSON.stringify({ text }),
  });
}

export async function deleteComment(
  code: string,
  commentId: string
): Promise<void> {
  await request(`/api/comments/${encodeURIComponent(commentId)}`, {
    method: "DELETE",
    code,
  });
}

export async function voteComment(
  code: string,
  commentId: string,
  value: VoteValue
): Promise<void> {
  await request(`/api/comments/${encodeURIComponent(commentId)}/vote`, {
    method: "POST",
    code,
    body: JSON.stringify({ value }),
  });
}
