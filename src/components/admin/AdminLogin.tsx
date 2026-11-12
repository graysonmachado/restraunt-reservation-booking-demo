import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { navigate } from '../../router';
import { StaffRole } from '../../types';
import { ShieldCheck, Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle, Sparkles } from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('demo@restaurant.com');
  const [password, setPassword] = useState('1234');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<StaffRole>('administrator');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const res = restaurantStore.loginWithCredentials(email, password);
    if (res.success) {
      navigate('/admin/dashboard');
    } else {
      setError(res.error || 'Invalid credentials');
    }
  };

  const handleOneClickDemo = (role: StaffRole) => {
    restaurantStore.loginDemoUser(role);
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <a href="#/" className="inline-block">
          <span className="text-3xl font-display font-medium text-neutral-100 hover:text-amber-200 transition-colors">
            The Grand Table
          </span>
        </a>
        <div className="flex items-center justify-center gap-1.5 text-xs text-amber-400/90 font-mono">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Operator & Management Console</span>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
          
          {/* DEMO NOTICE BANNER (Clearly identified as required) */}
          <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>DEMO AUTHENTICATION MODE</span>
              </span>
              <span className="text-[10px] font-mono text-amber-400 uppercase bg-amber-500/20 px-2 py-0.5 rounded">
                Simulated Auth
              </span>
            </div>

            <div className="text-xs text-neutral-300 space-y-1">
              <div>Email: <code className="font-mono text-amber-300 font-semibold">demo@restaurant.com</code></div>
              <div>Password: <code className="font-mono text-amber-300 font-semibold">1234</code></div>
            </div>

            <p className="text-[11px] text-neutral-400 pt-1 leading-relaxed border-t border-amber-500/20">
              Note: In production, this demo interface is replaced by server-side bcrypt password hashing, session tokens, and strict HTTP-only cookies.
            </p>
          </div>

          {/* Quick One-Click Entry */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
              Quick One-Click Demo Access
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleOneClickDemo('administrator')}
                className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-100 rounded-lg text-xs font-medium text-left transition-colors border border-neutral-700/60 cursor-pointer"
              >
                <span className="font-semibold block text-amber-300">General Manager</span>
                <span className="text-[10px] text-neutral-400">Full operations access</span>
              </button>
              <button
                type="button"
                onClick={() => handleOneClickDemo('owner')}
                className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-100 rounded-lg text-xs font-medium text-left transition-colors border border-neutral-700/60 cursor-pointer"
              >
                <span className="font-semibold block text-amber-300">Restaurant Owner</span>
                <span className="text-[10px] text-neutral-400">Executive & revenue</span>
              </button>
              <button
                type="button"
                onClick={() => handleOneClickDemo('reservation_staff')}
                className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-100 rounded-lg text-xs font-medium text-left transition-colors border border-neutral-700/60 cursor-pointer"
              >
                <span className="font-semibold block text-amber-300">Head Host</span>
                <span className="text-[10px] text-neutral-400">Tables & reservations</span>
              </button>
              <button
                type="button"
                onClick={() => handleOneClickDemo('kitchen_staff')}
                className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-100 rounded-lg text-xs font-medium text-left transition-colors border border-neutral-700/60 cursor-pointer"
              >
                <span className="font-semibold block text-amber-300">Executive Chef</span>
                <span className="text-[10px] text-neutral-400">Kitchen pre-orders</span>
              </button>
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-neutral-800" />
            <span className="flex-shrink mx-4 text-[11px] text-neutral-500 uppercase tracking-wider">
              Or Sign In With Credentials
            </span>
            <div className="flex-grow border-t border-neutral-800" />
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-950/40 border border-red-800/60 rounded-lg text-xs text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Staff Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 pl-9 pr-3 py-2.5 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 pl-9 pr-10 py-2.5 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-neutral-500 hover:text-neutral-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs rounded-lg transition-all shadow-lg shadow-amber-400/10 flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider mt-2"
            >
              <span>Authenticate & Enter Console</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2 text-center">
            <a
              href="#/"
              className="text-xs text-neutral-400 hover:text-neutral-200 transition-colors"
            >
              ← Return to Public Customer Website
            </a>
          </div>

        </div>
      </div>

    </div>
  );
};
