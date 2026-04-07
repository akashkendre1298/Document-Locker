import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Lock, Shield, ArrowRight, AlertCircle, User, Menu } from 'lucide-react';

// Components
import Auth from './components/Auth';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import EmptyState from './components/EmptyState';
import CreateGroupModal from './components/CreateGroupModal';
import JoinGroupModal from './components/JoinGroupModal';
import Profile from './components/Profile';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [groups, setGroups] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null);
  const [isJoining, setIsJoining] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Password Reset State
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState(null);

  useEffect(() => {
    // 1. Check for password reset in URL
    const hash = window.location.hash;
    if (hash && hash.includes('type=recovery')) {
      setIsResettingPassword(true);
    }

    // 2. Setup session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setGroups([]);
        setActiveGroup(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (activeGroup) {
      fetchDocuments(activeGroup.id);
    } else {
      setDocuments([]);
    }
  }, [activeGroup]);

  const filteredDocuments = documents.filter(doc => {
    const s = searchQuery.toLowerCase();
    return (
      doc.file_name.toLowerCase().includes(s) || 
      (doc.profiles?.full_name || '').toLowerCase().includes(s)
    );
  });

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (data) setProfile(data);
      fetchGroups(userId);
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  const fetchGroups = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('group_members')
        .select('group_id, groups(*)')
        .eq('profile_id', userId);

      if (data) {
        const userGroups = data.map(m => m.groups);
        setGroups(userGroups);

        if (activeGroup) {
          const updatedActive = userGroups.find(g => g.id === activeGroup.id);
          if (updatedActive) setActiveGroup(updatedActive);
        }
      }
    } catch (err) {
      console.error("Error fetching groups:", err);
    }
  };

  const fetchDocuments = async (groupId) => {
    setDocsLoading(true);
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*, profiles(full_name)')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (err) {
      console.error("Error fetching documents:", err);
      setActiveGroup(null);
      setActiveView('dashboard');
    } finally {
      setDocsLoading(false);
    }
  };

  const handleDeleteGroup = async (groupId) => {
    if (!confirm("Are you sure you want to permanently delete this group? This action cannot be undone.")) return;

    try {
      const { error } = await supabase
        .from('groups')
        .delete()
        .eq('id', groupId);

      if (error) throw error;

      setActiveGroup(null);
      fetchGroups(session.user.id);
      alert("Group deleted successfully.");
    } catch (err) {
      console.error("Error deleting group:", err);
      alert("Failed to delete group: " + err.message);
    }
  };

  const onUpdateProfile = () => {
    if (session) fetchProfile(session.user.id);
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setResetError('Password must be at least 6 characters.');
      return;
    }

    setResetLoading(true);
    setResetError(null);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setResetLoading(false);

    if (error) {
      setResetError(error.message);
    } else {
      setIsResettingPassword(false);
      window.location.hash = '';
      alert('Password updated successfully!');
    }
  };

  const handleJoinGroup = async (inviteCode) => {
    try {
      const { data: group, error: gError } = await supabase
        .from('groups')
        .select('id')
        .eq('invite_code', inviteCode)
        .maybeSingle();

      if (gError) throw gError;
      if (!group) {
        alert("Invalid invite code. Please check and try again.");
        return;
      }

      const { error: joinError } = await supabase.from('group_members').insert({
        group_id: group.id,
        profile_id: session.user.id,
        role: 'member'
      });

      if (joinError) throw joinError;

      fetchGroups(session.user.id);
      setIsJoining(false);
      alert("Successfully joined group!");
    } catch (err) {
      console.error("Error joining group:", err);
      alert("Failed to join group: " + err.message);
    }
  };

  const handleCreateGroup = async (groupName) => {
    const newInviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();

    const { data: group, error } = await supabase
      .from('groups')
      .insert({
        name: groupName,
        owner_id: session.user.id,
        invite_code: newInviteCode
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating group:", error);
      alert("Failed to create group: " + error.message);
      return;
    }

    if (group) {
      const { error: memberError } = await supabase.from('group_members').insert({
        group_id: group.id,
        profile_id: session.user.id,
        role: 'admin'
      });

      if (memberError) {
        console.error("Error adding admin member:", memberError);
        alert("Group created, but failed to join as admin: " + memberError.message);
      } else {
        fetchGroups(session.user.id);
        setIsCreating(false);
      }
    }
  };

  const handleUploadDocument = async (file) => {
    if (!activeGroup || !session) return;

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `${activeGroup.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase
        .from('documents')
        .insert({
          group_id: activeGroup.id,
          uploader_id: session.user.id,
          file_name: file.name,
          storage_path: filePath,
          file_size: file.size,
          mime_type: file.type
        });

      if (dbError) throw dbError;

      fetchDocuments(activeGroup.id);
      alert("Document uploaded successfully!");
    } catch (err) {
      console.error("Error uploading document:", err);
      alert("Upload failed: " + err.message);
    }
  };

  const handleDeleteDocument = async (doc) => {
    if (!confirm("Are you sure you want to delete this document?")) return;

    try {
      const { error: storageError } = await supabase.storage
        .from('documents')
        .remove([doc.storage_path]);

      if (storageError) throw storageError;

      const { error: dbError } = await supabase
        .from('documents')
        .delete()
        .eq('id', doc.id);

      if (dbError) throw dbError;

      fetchDocuments(activeGroup.id);
    } catch (err) {
      console.error("Error deleting document:", err);
      alert("Delete failed: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-dark text-white space-y-4">
        <Loader2 className="animate-spin text-primary" size={48} />
        <p className="text-text-muted animate-pulse font-medium">Securing connection...</p>
      </div>
    );
  }

  if (isResettingPassword) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 bg-dark">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel w-full max-w-md p-10">
          <div className="text-center mb-10">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white">
              <Lock size={32} />
            </div>
            <h1 className="text-3xl font-bold mb-2">Update Password</h1>
            <p className="text-text-muted">Enter your new secure password below.</p>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-6">
            {resetError && (
              <div className="flex items-center gap-3 rounded-xl bg-red-500/10 p-4 text-sm text-red-500 border border-red-500/20">
                <AlertCircle size={18} />
                <p>{resetError}</p>
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted ml-1">New Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="input-field"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <button type="submit" disabled={resetLoading} className="btn-primary w-full flex items-center justify-center gap-2">
              {resetLoading ? <Loader2 className="animate-spin" size={20} /> : 'Update Password'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  if (!session) return <Auth />;

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen bg-dark text-white overflow-hidden relative">
        <Sidebar
          groups={groups}
          activeGroup={activeGroup}
          profile={profile}
          onSelectGroup={(g) => { setActiveGroup(g); setActiveView('dashboard'); }}
          onOpenCreate={() => setIsCreating(true)}
          onOpenJoin={() => setIsJoining(true)}
          onOpenProfile={() => setActiveView('profile')}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          {/* Mobile Header */}
          <header className="lg:hidden flex items-center justify-between p-4 bg-white/5 border-b border-white/10 backdrop-blur-xl sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <Lock size={20} />
              </div>
              <span className="font-bold tracking-tight">Family Doc</span>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-xl bg-white/5 text-text-muted hover:text-white transition-all border border-white/10 active:scale-95"
            >
              <Menu size={24} />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-10">
            <AnimatePresence mode="wait">
              {activeView === 'profile' ? (
                <Profile 
                  key="profile"
                  profile={profile} 
                  session={session} 
                  onUpdate={onUpdateProfile}
                  onBack={() => setActiveView('dashboard')}
                />
              ) : !activeGroup ? (
                <EmptyState key="empty" />
              ) : (
                <Dashboard 
                   key="dashboard"
                   activeGroup={activeGroup} 
                   documents={filteredDocuments}
                   searchQuery={searchQuery}
                   setSearchQuery={setSearchQuery}
                   loading={docsLoading}
                   onUpload={handleUploadDocument}
                   onDelete={handleDeleteDocument}
                   onDeleteGroup={handleDeleteGroup}
                   currentUserId={session.user.id}
                />
              )}
            </AnimatePresence>
          </div>
        </main>

        <CreateGroupModal
          isOpen={isCreating}
          onClose={() => setIsCreating(false)}
          onCreate={handleCreateGroup}
        />

        <JoinGroupModal
          isOpen={isJoining}
          onClose={() => setIsJoining(false)}
          onJoin={handleJoinGroup}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;
