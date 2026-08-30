'use client';

import React from 'react';
import AdminFinancesTab from './finances/AdminFinancesTab';

type SubscriptionsPaymentsProps = {
  isDarkMode: boolean;
};

export default function SubscriptionsPayments({ isDarkMode }: SubscriptionsPaymentsProps) {
  return (
    <div className="space-y-6">
      <AdminFinancesTab isDarkMode={isDarkMode} />
    </div>
  );
}