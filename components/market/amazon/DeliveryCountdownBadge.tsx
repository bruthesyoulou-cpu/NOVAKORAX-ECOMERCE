'use client';

import React, { useState, useEffect } from 'react';
import { Truck, Clock } from 'lucide-react';

export default function DeliveryCountdownBadge() {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0 });
  const [isToday, setIsToday] = useState(true);

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const cutoff = new Date();
      cutoff.setHours(14, 0, 0, 0); // 14h00 cutoff

      if (now < cutoff) {
        setIsToday(true);
        const diffMs = cutoff.getTime() - now.getTime();
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft({ hours, minutes });
      } else {
        setIsToday(false);
        // Livraison demain, décompte jusqu'au cutoff de demain
        const tomorrowCutoff = new Date();
        tomorrowCutoff.setDate(now.getDate() + 1);
        tomorrowCutoff.setHours(14, 0, 0, 0);
        const diffMs = tomorrowCutoff.getTime() - now.getTime();
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft({ hours, minutes });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 60000); // Mise à jour chaque minute

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs text-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.15)]">
      <div className="p-2 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF] shrink-0">
        <Truck size={16} />
      </div>
      <div className="space-y-0.5">
        <p className="font-bold flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
          <Clock size={12} />
          {isToday ? (
            <span>Livraison aujourd'hui par coursier</span>
          ) : (
            <span>Livraison garantie demain</span>
          )}
        </p>
        <p className="text-[11px] text-slate-300 leading-tight">
          Commandez dans les <strong className="text-white font-mono">{timeLeft.hours}h {timeLeft.minutes}min</strong> pour expédition express.
        </p>
      </div>
    </div>
  );
}
