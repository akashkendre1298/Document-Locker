import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, Hash, File, Download, Trash2, Loader2, Calendar, User, Search, X } from 'lucide-react';
import { supabase } from '../supabase';

const Dashboard = ({ activeGroup, documents, loading, onUpload, onDelete, onDeleteGroup, searchQuery, setSearchQuery, currentUserId }) => {
  const fileInputRef = useRef(null);

  if (!activeGroup) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onUpload(file);
    }
    e.target.value = '';
  };

  const handleDownload = async (doc) => {
    try {
      const { data, error } = await supabase.storage
        .from('documents')
        .download(doc.storage_path);

      if (error) throw error;

      const url = window.URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.file_name;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Download failed:", err);
      alert("Download failed: " + err.message);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <motion.div 
      key={activeGroup.id}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="h-full max-w-6xl mx-auto space-y-6 sm:space-y-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent truncate pb-1">
              {activeGroup.name}
            </h1>
            {currentUserId === activeGroup.owner_id && (
              <button 
                onClick={() => onDeleteGroup(activeGroup.id)}
                className="p-2.5 rounded-xl hover:bg-red-500/10 text-text-muted hover:text-red-500 transition-all shrink-0 hover:scale-105 active:scale-95"
                title="Delete Entire Group"
              >
                <Trash2 size={20} />
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3">
            <p className="text-text-muted text-xs sm:text-sm flex items-center gap-2 bg-white/5 w-fit px-3 py-1.5 rounded-full border border-white/10">
              <Hash size={14} className="text-primary" /> 
              Invite Code: <span className="font-mono font-bold text-primary select-all cursor-pointer hover:text-white transition-colors">{activeGroup.invite_code}</span>
            </p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full lg:w-auto">
          <div className="relative w-full sm:w-72 group">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors" />
            <input 
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field input-field-icon w-full text-sm py-3"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-white p-1"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <button 
            onClick={() => fileInputRef.current.click()}
            className="btn-primary flex items-center gap-2 py-3 px-6 shadow-lg shadow-primary/20 w-full sm:w-auto justify-center hover:scale-[1.02] active:scale-95 transition-transform"
          >
            <Upload size={20} />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      <div className="space-y-4 pb-20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-3">
            <span>Documents</span>
            <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-lg">
              {documents.length}
            </span>
          </h2>
          {searchQuery && (
            <p className="text-sm text-text-muted">
              Showing results for "<span className="text-white">{searchQuery}</span>"
            </p>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-white/10">
            <Loader2 className="animate-spin text-primary mb-4" size={40} />
            <p className="text-text-muted">Loading documents...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="glass-panel p-20 text-center border-dashed flex flex-col items-center">
            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6 border border-white/10">
              <File className="text-white/20" size={40} />
            </div>
            <h3 className="text-xl font-medium mb-2">No documents found</h3>
            <p className="text-text-muted max-w-sm mb-8">
              {searchQuery ? "Try searching for something else or clear the filter." : "Start by uploading your first document to this group."}
            </p>
            {!searchQuery && (
              <button
                onClick={() => fileInputRef.current.click()}
                className="text-primary hover:text-primary-light font-medium flex items-center gap-2 transition-colors"
              >
                <Upload size={18} />
                Upload Now
              </button>
            )}
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="btn-primary py-2 px-6"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-3">
            {documents.map((doc) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={doc.id}
                className="group glass-panel p-4 flex items-center justify-between hover:bg-white/10 transition-all border-white/5 hover:border-white/20"
              >
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors flex-shrink-0">
                    <File size={24} />
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="font-medium truncate pr-4 text-base">{doc.file_name}</h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-text-muted mt-1 uppercase tracking-wider font-bold">
                      <span className="flex items-center gap-1.5">
                        <User size={12} className="text-primary" /> {doc.profiles?.full_name || 'Anonymous'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar size={12} className="text-primary" /> {new Date(doc.created_at).toLocaleDateString()}
                      </span>
                      <span className="bg-white/5 px-2 py-0.5 rounded text-white/40">
                        {formatSize(doc.file_size)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleDownload(doc)}
                    className="p-2.5 rounded-xl hover:bg-white/10 text-text-muted hover:text-white transition-all"
                    title="Download"
                  >
                    <Download size={20} />
                  </button>
                  <button
                    onClick={() => onDelete(doc)}
                    className="p-2.5 rounded-xl hover:bg-red-500/10 text-text-muted hover:text-red-500 transition-all"
                    title="Delete"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Dashboard;
