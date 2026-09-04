'use client';

import { Sparkles, Edit3 } from 'lucide-react';

type SmartReplyBoxProps = {
  suggestedText: string;
};

export default function SmartReplyBox({ suggestedText }: SmartReplyBoxProps) {
  const handleInsert = () => {
    // Émission d'un événement global pour que LiveChatSupport intercepte le texte
    window.dispatchEvent(new CustomEvent('insert-smart-reply', { detail: suggestedText }));
  };

  return (
    <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 space-y-3 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-2 opacity-10">
        <Sparkles size={40} />
      </div>
      
      <div className="flex items-center gap-2">
        <Sparkles size={14} className="text-purple-400" />
        <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider">Réponse Magique KATH</h4>
      </div>
      
      <p className="text-sm text-purple-100/90 italic border-l-2 border-purple-500/50 pl-3">
        "{suggestedText}"
      </p>
      
      <button 
        onClick={handleInsert}
        className="w-full py-2.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/40 border border-purple-500/50 text-purple-300 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(168,85,247,0.15)]"
      >
        <Edit3 size={14} /> 📝 Insérer la suggestion de KATH
      </button>
    </div>
  );
}
