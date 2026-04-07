import React from 'react';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';

const EmptyState = () => {
  return (
    <motion.div 
      key="empty"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex h-full flex-col items-center justify-center text-center opacity-60"
    >
      <Users size={64} className="mb-4 text-primary" />
      <h2 className="text-2xl font-bold">Select a Family Group</h2>
      <p className="text-text-muted">Or create a new one to start sharing documents.</p>
    </motion.div>
  );
};

export default EmptyState;
