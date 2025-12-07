"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { noteApi, workspaceApi } from "@/lib/api";
import { useAuth } from "@/store/auth.store";

interface Note {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  type: "public" | "private";
  isDraft: boolean;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  updatedAt: string;
}

interface Workspace {
  _id: string;
  name: string;
  description?: string;
}

export default function WorkspaceNotesPage() {
  const router = useRouter();
  const params = useParams();
  const workspaceId = params.id as string;
  const { user } = useAuth();

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);

  const isOwner = user?.role === "OWNER";

  useEffect(() => {
    loadWorkspace();
    loadNotes();
  }, [workspaceId]);

  const loadWorkspace = async () => {
    try {
      const response = await workspaceApi.getById(workspaceId);
      setWorkspace(response.data);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const loadNotes = async (search?: string) => {
    try {
      const response = await noteApi.getWorkspaceNotes(workspaceId, search);
      setNotes(response.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setLoading(true);
    loadNotes(searchQuery);
  };

  const handleDelete = async (noteId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent navigation to note detail
    
    if (!isOwner) {
      alert("Only OWNER can delete notes");
      return;
    }
    
    if (!confirm("Are you sure you want to delete this note? This action cannot be undone.")) {
      return;
    }
    
    setDeletingNoteId(noteId);
    try {
      await noteApi.delete(noteId);
      loadNotes(searchQuery); // Reload notes
    } catch (err: any) {
      alert(err.message || "Failed to delete note");
    } finally {
      setDeletingNoteId(null);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading notes...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <button
            onClick={() => router.push("/dashboard")}
            className="text-blue-600 hover:text-blue-700 mb-2 flex items-center text-sm"
          >
            ← Back to Workspaces
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{workspace?.name}</h1>
          {workspace?.description && (
            <p className="text-gray-600">{workspace.description}</p>
          )}
          {!isOwner && (
            <p className="text-xs text-amber-600 mt-2">
              📌 Note: Only OWNER can create, edit, and delete notes
            </p>
          )}
        </div>
        
        {isOwner && (
          <button
            onClick={() => router.push(`/dashboard/workspace/${workspaceId}/note/new`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Create Note
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Search notes by title..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Search
          </button>
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery("");
                loadNotes();
              }}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Notes List */}
      {notes.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
          <p className="text-gray-500 mb-4">
            {searchQuery ? "No notes found matching your search" : "No notes in this workspace yet"}
          </p>
          <button
            onClick={() => router.push(`/dashboard/workspace/${workspaceId}/note/new`)}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Create your first note
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {notes.map((note) => (
            <div
              key={note._id}
              className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200 relative"
            >
              <div className="flex justify-between items-start mb-2">
                <div 
                  onClick={() => router.push(`/dashboard/workspace/${workspaceId}/note/${note._id}`)}
                  className="flex-1 cursor-pointer"
                >
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    {note.title}
                    {note.isDraft && (
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                        DRAFT
                      </span>
                    )}
                    {note.type === "public" && !note.isDraft && (
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                        PUBLIC
                      </span>
                    )}
                    {note.type === "private" && (
                      <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                        PRIVATE
                      </span>
                    )}
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-xs text-gray-500">
                    Updated {new Date(note.updatedAt).toLocaleDateString()}
                  </div>
                  {isOwner && (
                    <button
                      onClick={(e) => handleDelete(note._id, e)}
                      disabled={deletingNoteId === note._id}
                      className="px-3 py-1 text-sm text-red-600 hover:text-red-700 border border-red-300 rounded hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingNoteId === note._id ? "Deleting..." : "Delete"}
                    </button>
                  )}
                </div>
              </div>

              <div 
                onClick={() => router.push(`/dashboard/workspace/${workspaceId}/note/${note._id}`)}
                className="cursor-pointer"
              >
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{note.content}</p>

                {note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {note.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {note.type === "public" && (
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>👍 {note.upvotes}</span>
                    <span>👎 {note.downvotes}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
