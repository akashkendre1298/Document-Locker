import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Camera, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { supabase } from '../supabase';

const Profile = ({ profile, session, onUpdate, onBack }) => {
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName, updated_at: new Date().toISOString() })
        .eq('id', session.user.id);

      if (error) throw error;
      onUpdate();
      alert('Profile updated successfully!');
    } catch (err) {
      console.error('Error updating profile:', err);
      alert('Failed to update profile: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `avatar_${Date.now()}.${fileExt}`;
      const filePath = `${session.user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profiles')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profiles')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', session.user.id);

      if (updateError) throw updateError;
      
      onUpdate();
    } catch (err) {
      console.error('Error uploading avatar:', err);
      alert('Avatar upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto py-10 px-6"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-text-muted hover:text-white transition-colors mb-10 group"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </button>

      <div className="glass-panel p-10 relative overflow-hidden">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl -z-10 rounded-full" />
        
        <div className="flex flex-col items-center">
          <div className="relative group mb-10">
            <div className="w-32 h-32 rounded-3xl overflow-hidden bg-white/5 border-2 border-white/10 ring-4 ring-primary/10">
              {profile?.avatar_url ? (
                <img 
                  src={profile.avatar_url} 
                  alt={profile.full_name} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/20">
                  <User size={64} />
                </div>
              )}
            </div>
            
            <button 
              onClick={() => fileInputRef.current.click()}
              disabled={uploading}
              className="absolute -bottom-2 -right-2 p-3 bg-primary rounded-2xl text-white shadow-xl shadow-primary/20 hover:bg-primary-light transition-all active:scale-95 disabled:grayscale"
            >
              {uploading ? <Loader2 className="animate-spin" size={20} /> : <Camera size={20} />}
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleAvatarUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          <form onSubmit={handleUpdate} className="w-full space-y-8">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-muted ml-1 flex items-center gap-2">
                  <User size={14} className="text-primary" /> Full Name
                </label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-field py-3"
                  placeholder="Your Name"
                  required
                />
              </div>
              
              <div className="space-y-2 opacity-60 cursor-not-allowed">
                <label className="text-sm font-medium text-text-muted ml-1 flex items-center gap-2">
                  <Mail size={14} className="text-primary" /> Email
                </label>
                <input 
                  type="email" 
                  value={session.user.email}
                  disabled
                  className="input-field py-3 bg-white/5"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-lg font-semibold"
            >
              {loading ? <Loader2 className="animate-spin" size={24} /> : (
                <>
                  <Save size={20} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
      
      <div className="mt-8 text-center">
        <p className="text-text-muted text-sm">
          Account created on {new Date(session.user.created_at).toLocaleDateString()}
        </p>
      </div>
    </motion.div>
  );
};

export default Profile;
