import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Users, 
  LogOut, 
  ChevronRight,
  Hash,
  Shield,
  User,
  Settings,
  Lock,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../supabase';

const Sidebar = ({ groups, activeGroup, onSelectGroup, onOpenCreate, onOpenJoin, onOpenProfile, profile, isOpen, onClose }) => {
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const SidebarContent = (
    <aside className="w-full lg:w-80 bg-white/5 border-r border-white/10 flex flex-col h-screen backdrop-blur-xl relative">
      {/* Mobile Close Button */}
      <div className="lg:hidden absolute top-6 right-6 z-50">
        <button 
          onClick={onClose}
          className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all border border-white/10"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-8">
        <div className="flex items-center gap-3 mb-10 group cursor-default">
          <div className="h-12 w-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20 rotate-3 group-hover:rotate-6 transition-transform">
            <Lock size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Family Doc</h1>
            <p className="text-text-muted text-xs font-bold uppercase tracking-widest bg-white/5 w-fit px-1.5 py-0.5 rounded leading-none mt-1">Locker</p>
          </div>
        </div>

        <div className="space-y-2">
          <button 
            onClick={() => { onOpenCreate(); if (window.innerWidth < 1024) onClose(); }}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 rounded-2xl"
          >
            <Plus size={20} />
            <span>Create New Group</span>
          </button>
          <button 
            onClick={() => { onOpenJoin(); if (window.innerWidth < 1024) onClose(); }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-white transition-all border border-white/5 hover:border-white/10"
          >
            <Hash size={20} className="text-primary" />
            <span>Join with Code</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 custom-scrollbar">
        <div className="mb-4 px-4">
          <p className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Your Groups</p>
        </div>
        
        <div className="space-y-1">
          {groups.map((group) => (
            <button
              key={group.id}
              onClick={() => {
                onSelectGroup(group);
                if (window.innerWidth < 1024) onClose();
              }}
              className={`w-full text-left px-4 py-3.5 rounded-2xl flex items-center gap-3 transition-all ${
                activeGroup?.id === group.id 
                ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]' 
                : 'text-text-muted hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className={`p-2 rounded-xl ${activeGroup?.id === group.id ? 'bg-white/20' : 'bg-white/5'}`}>
                <Users size={18} />
              </div>
              <span className="font-semibold truncate pr-2">{group.name}</span>
              {activeGroup?.id === group.id && (
                <div className="ml-auto w-2 h-2 rounded-full bg-white animate-pulse" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 mt-auto border-t border-white/10 bg-white/[0.02]">
        <div className="flex flex-col gap-2">
          <button 
            onClick={() => { onOpenProfile(); if (window.innerWidth < 1024) onClose(); }}
            className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 transition-all text-text-muted hover:text-white group"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/10 flex items-center justify-center border border-white/10 shrink-0 group-hover:border-primary/50 transition-colors">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} className="w-full h-full object-cover" alt="" />
              ) : (
                <User size={20} />
              )}
            </div>
            <div className="flex-1 text-left overflow-hidden">
              <p className="text-sm font-bold truncate leading-none mb-1">
                {profile?.full_name || 'My Profile'}
              </p>
              <p className="text-[10px] text-text-muted truncate lowercase uppercase tracking-wider">
                Manage Account
              </p>
            </div>
            <Settings size={18} className="text-text-muted group-hover:rotate-45 transition-transform" />
          </button>

          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 text-text-muted hover:text-red-500 transition-all text-sm font-medium group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-red-500/20 transition-colors shrink-0">
              <LogOut size={18} />
            </div>
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex shrink-0">
        {SidebarContent}
      </div>

      {/* Mobile Sidebar (Drawer) */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-[110] lg:hidden w-[85%] max-w-[320px]"
            >
              {SidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
