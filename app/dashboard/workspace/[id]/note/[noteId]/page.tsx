"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { noteApi, historyApi } from "@/lib/api";

interface Note {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  type: "public" | "private";
  isDraft: boolean;
  workspaceId: string;
}

interface History {
  _id: string;
  previousTitle: string;
  previousContent: string;
  changedByUserId: any;
  createdAt: string;
}

export default function NoteEditorPage() {
  const router = useRouter();
  const params = useParams();
  const workspaceId = params.id as string;
  const noteId = params.noteId as string;
  const isNew = noteId === "new";

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    tags: "",
    type: "private" as "public" | "private",
    isDraft: true,
  });
  const [history, setHistory] = useState<History[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!isNew) {
      loadNote();
      loadHistory();
    }
  }, [noteId]);

  const loadNote = async () => {
    try {
      const response = await noteApi.getById(noteId);
      const note = response.data;
      setFormData({
        title: note.title,
        content: note.content,
        tags: note.tags.join(", "),
        type: note.type,
        isDraft: note.isDraft,
      });
    } catch (err: any) {
      setError(err.message);
    }
  };

  const loadHistory = async () => {
    try {
      const response = await historyApi.getNoteHistory(noteId);
      setHistory(response.data);
    } catch (err: any) {
      console.error("Failed to load history:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(",").map((t) => t.trim()).filter(Boolean),
        workspaceId,
      };

      if (isNew) {
        await noteApi.create(payload);
        setSuccess("Note created successfully!");
      } else {
        await noteApi.update(noteId, payload);
        setSuccess("Note updated successfully!");
        loadHistory(); // Reload history after update
      }

      setTimeout(() => {
        router.push(`/dashboard/workspace/${workspaceId}`);
      }, 1000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreHistory = async (historyId: string) => {
    if (!confirm("Are you sure you want to restore this version?")) return;

    try {
      await noteApi.restoreHistory(noteId, historyId);
      setSuccess("History restored successfully!");
      loadNote();
      loadHistory();
      setShowHistory(false);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <button
            onClick={() => router.push(`/dashboard/workspace/${workspaceId}`)}
            className="text-blue-600 hover:text-blue-700 mb-2 flex items-center text-sm"
          >
            ← Back to Workspace
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isNew ? "Create New Note" : "Edit Note"}
          </h1>
        </div>

        {!isNew && (
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            {showHistory ? "Hide History" : "View History"}
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Editor Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="My Note Title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Content *
              </label>
              <textarea
                required
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                rows={12}
                placeholder="Write your note content here..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="design, architecture, planning"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Visibility
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as "public" | "private" })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="private">Private</option>
                  <option value="public">Public</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={formData.isDraft ? "draft" : "published"}
                  onChange={(e) => setFormData({ ...formData, isDraft: e.target.value === "draft" })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => router.push(`/dashboard/workspace/${workspaceId}`)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Saving..." : isNew ? "Create Note" : "Update Note"}
              </button>
            </div>
          </form>
        </div>

        {/* History Sidebar */}
        {showHistory && !isNew && (
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">History (7 days)</h2>
              
              {history.length === 0 ? (
                <p className="text-gray-500 text-sm">No history yet</p>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <div key={item._id} className="border border-gray-200 rounded-lg p-3">
                      <div className="text-xs text-gray-500 mb-2">
                        {new Date(item.createdAt).toLocaleString()}
                      </div>
                      <div className="text-sm font-medium text-gray-900 mb-1">
                        {item.previousTitle}
                      </div>
                      <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                        {item.previousContent}
                      </p>
                      <button
                        onClick={() => handleRestoreHistory(item._id)}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
