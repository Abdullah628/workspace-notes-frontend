"use client";

import { useState, useEffect } from "react";
import { noteApi, voteApi } from "@/lib/api";
import { useAuth } from "@/store/auth.store";

interface Note {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  type: string;
  isDraft: boolean;
  upvotes: number;
  downvotes: number;
  workspaceId: any;
  authorUserId: any;
  companyId: any;
  createdAt: string;
  updatedAt: string;
}

export default function PublicDirectoryPage() {
  const user = useAuth((state) => state.user);
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("new");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [votingNoteId, setVotingNoteId] = useState<string | null>(null);

  useEffect(() => {
    loadNotes();
  }, [sortBy]);

  const loadNotes = async (search?: string) => {
    setLoading(true);
    try {
      const response = await noteApi.getPublicDirectory(search, sortBy);
      setNotes(response.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    loadNotes(searchQuery);
  };

  const handleVote = async (noteId: string, type: "up" | "down") => {
    if (!user) return;
    
    setVotingNoteId(noteId);
    try {
      await voteApi.vote({
        noteId,
        voterUserId: user._id,
        type,
      });
      // Reload notes to get updated vote counts
      loadNotes(searchQuery);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setVotingNoteId(null);
    }
  };

  if (loading && notes.length === 0) {
    return <div className="text-center py-12">Loading public notes...</div>;
  }

  console.log("Rendering notes:", notes)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Public Directory</h1>
        <p className="text-gray-600">Browse all published public notes from all companies</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Search and Sort */}
      <div className="bg-white p-4 rounded-lg shadow space-y-4">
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

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-700 font-medium">Sort by:</span>
          <div className="flex gap-2">
            {[
              { value: "new", label: "Newest" },
              { value: "old", label: "Oldest" },
              { value: "upvotes", label: "Most Upvotes" },
              { value: "downvotes", label: "Most Downvotes" },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setSortBy(option.value)}
                className={`px-3 py-1 text-sm rounded-md ${
                  sortBy === option.value
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notes List */}
      {notes.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
          <p className="text-gray-500">
            {searchQuery ? "No notes found matching your search" : "No public notes yet"}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
            
          {notes.map((note) => (
            <div
              key={note._id}
              className="bg-white p-6 rounded-lg shadow border border-gray-200"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {note.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-3">{note.content}</p>
                </div>
              </div>

              {/* Tags */}
              {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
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

              {/* Metadata */}
              <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                <div className="flex items-center gap-4">
                  <span>Workspace: {note.workspaceId?.name || "Unknown"}</span>
                  <span>•</span>
                  <span>Company: {note.companyId?.name || "Unknown"}</span>
                </div>
                <span>{new Date(note.createdAt).toLocaleDateString()}</span>
              </div>

              {/* Voting */}
              <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                <button
                  onClick={() => handleVote(note._id, "up")}
                  disabled={votingNoteId === note._id}
                  className="flex items-center gap-1 px-3 py-1 bg-green-50 text-green-700 rounded-md hover:bg-green-100 disabled:opacity-50"
                >
                  <span>👍</span>
                  <span className="font-medium">{note.upvotes}</span>
                </button>
                <button
                  onClick={() => handleVote(note._id, "down")}
                  disabled={votingNoteId === note._id}
                  className="flex items-center gap-1 px-3 py-1 bg-red-50 text-red-700 rounded-md hover:bg-red-100 disabled:opacity-50"
                >
                  <span>👎</span>
                  <span className="font-medium">{note.downvotes}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
