import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { 
  Settings, 
  RotateCcw, 
  Download, 
  ShieldCheck, 
  Database, 
  Server, 
  Check, 
  AlertTriangle,
  Code2
} from 'lucide-react';

export const PlatformSettings: React.FC = () => {
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleResetDemoData = () => {
    if (confirm('Reset entire SaaS environment to default sample state? This wipes test edits and restores all seed tables, reservations, and customer records.')) {
      restaurantStore.resetToSeedData();
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 3000);
    }
  };

  const handleExportBackupJson = () => {
    const raw = localStorage.getItem('tablecraft_saas_data_v1') || '{}';
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tablecraft_saas_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      
      {/* Header */}
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
          Platform Architecture & Operations
        </span>
        <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
          System Settings & Demo Controller
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Manage data persistence, backup state, and examine production database readiness.
        </p>
      </div>

      {/* DEMO MODE CONTROLLER CARD */}
      <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-5">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-base font-semibold text-neutral-100">
                Interactive Demonstration Data Layer
              </h3>
              <p className="text-xs text-neutral-400">
                All changes persist in browser storage. Restore the original pristine demonstration data anytime.
              </p>
            </div>
          </div>

          <span className="text-[10px] uppercase font-mono px-2.5 py-1 rounded font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            Demo Sandbox Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
            <span className="text-xs font-semibold text-neutral-200 block">Restore Default Seed Data</span>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Resets all 24 tables, 65+ reservations across past and future dates, customer CRM histories, and meal orders to pristine demonstration defaults.
            </p>
            <button
              onClick={handleResetDemoData}
              className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-amber-400 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Entire Demo Dataset</span>
            </button>
            {resetSuccess && (
              <span className="text-xs text-emerald-400 font-mono block">
                ✓ Dataset restored to seed state.
              </span>
            )}
          </div>

          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
            <span className="text-xs font-semibold text-neutral-200 block">Export Full JSON Database Backup</span>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Export all stored entities (tables, reservations, menu catalog, customers, audit logs, and settings) as an independent JSON snapshot.
            </p>
            <button
              onClick={handleExportBackupJson}
              className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download JSON Backup</span>
            </button>
          </div>
        </div>
      </div>

      {/* PRODUCTION DATABASE ADAPTER DOCUMENTATION */}
      <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-200 border-b border-neutral-800 pb-3">
          <Server className="w-4 h-4 text-amber-400" />
          <span>Production Architecture Readiness (PostgreSQL / Supabase Migration)</span>
        </div>

        <p className="text-xs text-neutral-300 leading-relaxed">
          The application state is architected around an extensible repository pattern in <code className="text-amber-400 font-mono">restaurantStore.ts</code>. To deploy with a hosted backend:
        </p>

        <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2 text-xs font-mono text-neutral-300">
          <div className="text-amber-300 font-semibold">// 1. Database Entities Configured:</div>
          <div className="text-neutral-400">restaurants, tables, reservations, customers, menu_items, meal_orders, staff, payments, activity_logs</div>
          <div className="text-amber-300 font-semibold pt-2">// 2. Security Controls Prepared:</div>
          <div className="text-neutral-400">Row-Level Security (RLS) on restaurant_id, server-side JWT session validation, Twilio / SendGrid OTP transport.</div>
        </div>
      </div>

    </div>
  );
};
