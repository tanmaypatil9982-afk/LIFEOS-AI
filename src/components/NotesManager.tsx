import { useState, FormEvent } from "react";
import { Plus, BookOpen, Trash2, Calendar, FileText, ChevronRight } from "lucide-react";
import { Note } from "../types";
import { motion } from "motion/react";

interface NotesManagerProps {
  notes: Note[];
  isDarkMode: boolean;
  onAddNote: (title: string, content: string) => void;
  onDeleteNote: (id: string) => void;
}

export default function NotesManager({ notes, isDarkMode, onAddNote, onDeleteNote }: NotesManagerProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onAddNote(title.trim(), content);
    setTitle("");
    setContent("");
    setIsCreating(false);
  };

  const selectedNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold font-display uppercase tracking-wider">Unified Workspace Documents</h3>
          <p className="text-xs text-slate-400">Jot thoughts, plans, and technical summaries</p>
        </div>

        <button
          id="btn-add-note-toggle"
          onClick={() => setIsCreating(!isCreating)}
          className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer ${
            isCreating 
              ? "bg-slate-500 text-white hover:bg-slate-600"
              : isDarkMode ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.3)]" : "bg-cyan-600 hover:bg-cyan-700 text-white shadow-md"
          }`}
        >
          <Plus className="w-4 h-4" />
          {isCreating ? "Cancel" : "Compose Document"}
        </button>
      </div>

      {/* Creation form */}
      {isCreating && (
        <motion.div
          id="create-note-form-panel"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-5 rounded-2xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Document Title</label>
              <input
                id="inp-note-title"
                type="text"
                required
                placeholder="e.g. Brainstorming Q3 Goals & Milestones"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Markdown Content</label>
              <textarea
                id="inp-note-content"
                required
                placeholder="Support rich journaling. Jot down ideas, code snippets, or links..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
              />
            </div>

            <button
              id="btn-create-note-submit"
              type="submit"
              className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${isDarkMode ? "bg-cyan-500 text-slate-950 font-semibold" : "bg-cyan-600 text-white"}`}
            >
              Commit Note
            </button>
          </form>
        </motion.div>
      )}

      {/* Main Grid: Notes list (Left) and Content Preview (Right) */}
      {notes.length === 0 ? (
        <div className={`p-8 rounded-2xl border text-center shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
          <BookOpen className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
          <p className="text-xs text-slate-400">Your documents directory is empty. Compose a note to establish the context.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[460px]">
          
          {/* Notes Sidebar List (Span 4) */}
          <div className="md:col-span-4 overflow-y-auto space-y-2 pr-2 h-full">
            {notes.map((n) => {
              const isActive = selectedNote?.id === n.id;
              return (
                <div
                  key={n.id}
                  id={`note-row-${n.id}`}
                  onClick={() => {
                    setActiveNoteId(n.id);
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    isActive
                      ? isDarkMode ? "bg-cyan-500/10 border-cyan-500/40 text-white" : "bg-cyan-50 border-cyan-200 text-cyan-900"
                      : isDarkMode ? "bg-cyber-card-dark border-slate-800 hover:border-slate-700" : "bg-cyber-card-light border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <FileText className={`w-4 h-4 shrink-0 ${isActive ? "text-cyan-500" : "text-slate-400"}`} />
                    <div className="overflow-hidden">
                      <h4 className="text-xs font-semibold truncate leading-tight">{n.title}</h4>
                      <span className="text-[9px] text-slate-400 font-mono block mt-1">{n.updatedAt?.split("T")[0]}</span>
                    </div>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 text-slate-400 ${isActive ? "opacity-100" : "opacity-40"}`} />
                </div>
              );
            })}
          </div>

          {/* Active Note Preview Panel (Span 8) */}
          <div className="md:col-span-8 h-full">
            {selectedNote ? (
              <div className={`p-6 rounded-2xl border flex flex-col h-full shadow-sm overflow-hidden ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
                
                {/* Header detail */}
                <div className="flex items-center justify-between border-b pb-4 mb-4 border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-sm font-bold font-display">{selectedNote.title}</h3>
                    <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>LAST_UPDATED: {selectedNote.updatedAt || "N/A"}</span>
                    </div>
                  </div>

                  <button
                    id={`delete-note-btn-${selectedNote.id}`}
                    onClick={() => {
                      onDeleteNote(selectedNote.id);
                      if (activeNoteId === selectedNote.id) {
                        setActiveNoteId(null);
                      }
                    }}
                    className="p-2 rounded-lg border border-slate-100 dark:border-slate-850 hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer bg-transparent"
                    title="Delete document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Content body */}
                <div className="flex-grow overflow-y-auto pr-2">
                  <div className={`text-xs leading-relaxed whitespace-pre-wrap ${isDarkMode ? "text-slate-200" : "text-slate-700"}`}>
                    {selectedNote.content}
                  </div>
                </div>

              </div>
            ) : (
              <div className={`p-6 rounded-2xl border text-center flex flex-col items-center justify-center h-full ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
                <p className="text-xs text-slate-400">Select a document from the left directory sidebar.</p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
