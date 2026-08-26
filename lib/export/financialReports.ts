/**
 * 📊 SERVICE D'EXPORTATION FINANCIÈRE - NOVAKORAX
 * Génère des rapports de transactions au format CSV et PDF.
 */

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  currency: string;
  type: 'sale' | 'purchase' | 'withdrawal' | 'deposit';
  gateway: 'wave' | 'orange_money' | 'card' | 'wire';
  status: 'completed' | 'pending' | 'failed';
}

export function exportTransactionsToCSV(transactions: Transaction[]): string {
  const headers = ['ID', 'Date', 'Amount', 'Currency', 'Type', 'Gateway', 'Status'];
  const rows = transactions.map(t => [
    t.id,
    t.date,
    t.amount.toString(),
    t.currency,
    t.type,
    t.gateway,
    t.status
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  
  if (typeof window !== 'undefined') {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rapport_financier_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  return csvContent;
}

export function exportTransactionsToPDF(transactions: Transaction[]): string {
  // Simulation de génération PDF (génère un récapitulatif textuel imprimable haute lisibilité)
  let content = `===============================================\n`;
  content += `   NOVAKORAX STREETWEAR - RAPPORT FINANCIER    \n`;
  content += `   Généré le : ${new Date().toLocaleDateString()} \n`;
  content += `===============================================\n\n`;

  transactions.forEach((t, i) => {
    content += `${i + 1}. [${t.date}] Transac: ${t.id}\n`;
    content += `   Type: ${t.type.toUpperCase()} | Montant: ${t.amount} ${t.currency}\n`;
    content += `   Via: ${t.gateway.toUpperCase()} | Statut: ${t.status.toUpperCase()}\n`;
    content += `-----------------------------------------------\n`;
  });

  if (typeof window !== 'undefined') {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rapport_financier_${Date.now()}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return content;
}
