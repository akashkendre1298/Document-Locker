import React, { useState } from 'react';
import { motion } from 'framer-motion';

const JoinGroupModal = ({ isOpen, onClose, onJoin }) => {
  const [inviteCode, setInviteCode] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inviteCode) return;
    onJoin(inviteCode);
    setInviteCode('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel w-full max-w-sm p-8">
        <h2 className="mb-6 text-2xl font-bold">Join with Code</h2>
        <form onSubmit={handleSubmit}>
          <input 
            autoFocus
            placeholder="Enter 8-digit code" 
            className="input-field mb-6 font-mono text-center text-xl tracking-widest uppercase"
            value={inviteCode}
            onChange={e => setInviteCode(e.target.value.toUpperCase())}
          />
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl p-3 hover:bg-white/5 font-medium transition-colors">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Join Group</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default JoinGroupModal;
