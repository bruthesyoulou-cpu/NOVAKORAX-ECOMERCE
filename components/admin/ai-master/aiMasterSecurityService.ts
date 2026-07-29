export type SecurityLog = {
  id: string;
  action: string;
  adminUser: string;
  timestamp: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  status: 'SECURED' | 'BLOCKED' | 'LOGGED';
};

export const securityService = {
  logAction(action: string, adminUser: string = 'Admin Principal', severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO'): SecurityLog {
    const newLog: SecurityLog = {
      id: Date.now().toString(),
      action,
      adminUser,
      timestamp: new Date().toLocaleTimeString(),
      severity,
      status: severity === 'CRITICAL' ? 'BLOCKED' : 'LOGGED'
    };

    // Stockage persistant dans le localStorage pour le monitoring de l'IA Master
    const existingLogs = JSON.parse(localStorage.getItem('novakorax_security_logs') || '[]');
    localStorage.setItem('novakorax_security_logs', JSON.stringify([newLog, ...existingLogs]));
    
    return newLog;
  },

  getLogs(): SecurityLog[] {
    return JSON.parse(localStorage.getItem('novakorax_security_logs') || '[]');
  }
};