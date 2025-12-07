// API Client for Workspace Notes Backend

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface ApiResponse<T = any> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// Generic API function
async function api<T = any>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const data = await res.json();
  
  if (!res.ok) {
    throw new Error(data.message || "API Error");
  }

  return data;
}

// Auth APIs
export const authApi = {
  register: (data: { companyName: string; name: string; email: string; password: string }) =>
    api("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  
  login: (data: { email: string; password: string }) =>
    api("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  
  logout: () =>
    api("/auth/logout", { method: "POST" }),
  
  getMe: () =>
    api("/user/me"),
};

// Company APIs
export const companyApi = {
  getMyCompany: () =>
    api("/companies/my"),
};

// Workspace APIs
export const workspaceApi = {
  create: (data: { name: string; description?: string }) =>
    api("/workspaces", { method: "POST", body: JSON.stringify(data) }),
  
  getMyWorkspaces: () =>
    api("/workspaces/my"),
  
  getById: (id: string) =>
    api(`/workspaces/${id}`),
  
  update: (id: string, data: { name?: string; description?: string }) =>
    api(`/workspaces/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  
  delete: (id: string) =>
    api(`/workspaces/${id}`, { method: "DELETE" }),
};

// Note APIs
export const noteApi = {
  create: (data: { workspaceId: string; title: string; content: string; tags?: string[]; type?: "public" | "private"; isDraft?: boolean }) =>
    api("/notes", { method: "POST", body: JSON.stringify(data) }),
  
  getById: (id: string) =>
    api(`/notes/${id}`),
  
  update: (id: string, data: { title?: string; content?: string; tags?: string[]; type?: "public" | "private"; isDraft?: boolean }) =>
    api(`/notes/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  
  delete: (id: string) =>
    api(`/notes/${id}`, { method: "DELETE" }),
  
  getWorkspaceNotes: (workspaceId: string, search?: string) =>
    api(`/notes/workspace/${workspaceId}${search ? `?q=${search}` : ""}`),
  
  getPublicDirectory: (search?: string, sort?: string) =>
    api(`/notes/public?${search ? `q=${search}&` : ""}${sort ? `sort=${sort}` : ""}`),
  
  restoreHistory: (noteId: string, historyId: string) =>
    api(`/notes/${noteId}/history/${historyId}/restore`, { method: "POST" }),
};

// Vote APIs
export const voteApi = {
  vote: (data: { noteId: string; voterUserId: string; type: "up" | "down" }) =>
    api("/votes", { method: "POST", body: JSON.stringify(data) }),
  
  getVotesByNote: (noteId: string) =>
    api(`/votes/note/${noteId}`),
  
  deleteVote: (noteId: string) =>
    api(`/votes/note/${noteId}`, { method: "DELETE" }),
};

// History APIs
export const historyApi = {
  getNoteHistory: (noteId: string) =>
    api(`/history/note/${noteId}`),
  
  getHistoryById: (id: string) =>
    api(`/history/${id}`),
};

export default api;
