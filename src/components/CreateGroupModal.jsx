import React, { useState } from 'react';
import { motion } from 'framer-motion';

const CreateGroupModal = ({ isOpen, onClose, onCreate }) => {
  const [groupName, setGroupName] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!groupName) return;
    onCreate(groupName);
    setGroupName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel w-full max-w-sm p-8">
        <h2 className="mb-6 text-2xl font-bold">Create Family Group</h2>
        <form onSubmit={handleSubmit}>
          <input 
            autoFocus
            placeholder="Group Name (e.g., The Millers)" 
            className="input-field mb-6"
            value={groupName}
            onChange={e => setGroupName(e.target.value)}
          />
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl p-3 hover:bg-white/5 font-medium transition-colors">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Create</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateGroupModal;
