import React from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { AreaTrendChart, TimeSlotBarChart, DonutDistributionChart } from '../common/ChartComponents';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Clock, 
  Calendar, 
  Percent, 
  ArrowUpRight 
} from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  const reservations = restaurantStore.getReservations();
  const kpis = restaurantStore.calculateKpis();

  // Booking lead time distribution
  const leadTimes = [
    { label: 'Same Day (< 12h)', count: 18, color: '#F59E0B' },
    { label: '1 - 3 Days Prior', count: 28, color: '#10B981' },
    { label: '4 - 7 Days Prior', count: 14, color: '#3B82F6' },
    { label: '1 - 3 Weeks Prior', count: 10, color: '#8B5CF6' }
  ];

  // Party size breakdown
  const partySizeData = [
    { slot: '1-2 Covers', count: 32 },
    { slot: '3-4 Covers', count: 24 },
    { slot: '5-6 Covers', count: 12 },
    { slot: '7-8 Covers', count: 6 },
    { slot: '9+ Covers', count: 3 }
  ];

  // Area popularity
  const areaPopularity = [
    { label: 'Main Dining Hall', value: 48 },
    { label: 'The Garden Terrace', value: 26 },
    { label: 'Cellar Private Suite', value: 16 },
    { label: "Chef's Counter", value: 10 }
  ];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8">
      
      {/* Header */}
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
          Operational Intelligence
        </span>
        <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
          Analytics & Capacity Metrics
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Longitudinal booking lead times, party size preferences, and peak dining room utilization.
        </p>
      </div>

      {/* Top 4 Insight Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-1">
          <span className="text-neutral-500 text-xs block">Average Booking Lead Time</span>
          <span className="font-mono text-xl font-bold text-neutral-100">3.4 Days</span>
          <span className="text-[10px] text-emerald-400 font-sans block">+0.8 days advance planning</span>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-1">
          <span className="text-neutral-500 text-xs block">Peak Service Window</span>
          <span className="font-mono text-xl font-bold text-amber-400">19:30 – 20:30</span>
          <span className="text-[10px] text-neutral-400 font-sans block">94% table occupancy</span>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-1">
          <span className="text-neutral-500 text-xs block">Turnover Duration</span>
          <span className="font-mono text-xl font-bold text-neutral-100">105 Minutes</span>
          <span className="text-[10px] text-neutral-400 font-sans block">Standard turn window</span>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-1">
          <span className="text-neutral-500 text-xs block">No-Show Ratio</span>
          <span className="font-mono text-xl font-bold text-emerald-400">1.8%</span>
          <span className="text-[10px] text-emerald-400 font-sans block">-2.4% vs industry baseline</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Party Size Distribution */}
        <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-4">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-semibold">
              Guest Clustering
            </span>
            <h3 className="text-lg font-semibold text-neutral-100">
              Party Size Frequency
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Distribution of table sizes requested across all reservations.
            </p>
          </div>
          <TimeSlotBarChart data={partySizeData} height={200} />
        </div>

        {/* Lead Time Distribution Donut */}
        <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-semibold">
              Advance Bookings
            </span>
            <h3 className="text-lg font-semibold text-neutral-100">
              Lead Time Distribution
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              How far in advance guests secure their Mayfair dining tables.
            </p>
          </div>
          <DonutDistributionChart items={leadTimes} />
          <div className="text-[11px] text-neutral-500 text-center">
            Over 62% of guests book at least 24 hours prior.
          </div>
        </div>

      </div>

    </div>
  );
};
