import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import type { AuctionItem } from '../types';
import { ShieldAlert, Users, Gavel, Server, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [aucRes, usrRes] = await Promise.allSettled([
        api.get('/auctions'),
        api.get('/users'),
      ]);

      if (aucRes.status === 'fulfilled') {
        const d = aucRes.value.data;
        setAuctions(Array.isArray(d) ? d : d.content || []);
      }
      if (usrRes.status === 'fulfilled') {
        const u = usrRes.value.data;
        setUsers(Array.isArray(u) ? u : u.content || []);
      }
    } catch (err) {
      console.error("Admin fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  if (user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="max-w-md w-full bg-white border border-cream-border rounded-sm p-10 shadow-sm space-y-4">
          <ShieldAlert className="w-10 h-10 text-gold mx-auto mb-2" />
          <h2 className="font-serif text-2xl font-bold text-neutral-900">Restricted Console</h2>
          <p className="text-xs text-neutral-500">Administrator credentials are required to view the platform control center.</p>
          <Link to="/" className="inline-block px-6 py-2.5 rounded-sm bg-midnight hover:bg-gold hover:text-midnight text-white text-xs uppercase tracking-wider font-bold transition-all shadow-sm">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream text-neutral-900 py-12 px-6 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-cream-border">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold block mb-1">
              Platform Administration
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
              BidVelocity Control Center
            </h1>
          </div>
          <button
            onClick={fetchAdminData}
            className="flex items-center gap-2 px-5 py-2.5 rounded-sm bg-white hover:bg-cream border border-cream-border text-xs uppercase tracking-wider font-bold text-neutral-700 transition-all shadow-sm self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* Metrics Row: White cards on cream backdrop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-sm bg-white border border-cream-border shadow-sm">
            <div className="flex items-center justify-between text-neutral-500 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Users</span>
              <Users className="w-4 h-4 text-gold" />
            </div>
            <div className="font-serif text-3xl font-bold text-neutral-900">{users.length}</div>
          </div>

          <div className="p-6 rounded-sm bg-white border border-cream-border shadow-sm">
            <div className="flex items-center justify-between text-neutral-500 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Active Lots</span>
              <Gavel className="w-4 h-4 text-gold" />
            </div>
            <div className="font-serif text-3xl font-bold text-neutral-900">{auctions.length}</div>
          </div>

          <div className="p-6 rounded-sm bg-white border border-cream-border shadow-sm">
            <div className="flex items-center justify-between text-neutral-500 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Live Auctions</span>
              <span className="w-2 h-2 rounded-full bg-gold animate-pulse"></span>
            </div>
            <div className="font-serif text-3xl font-bold text-neutral-900">
              {auctions.filter(a => a.status === 'ACTIVE').length}
            </div>
          </div>

          <div className="p-6 rounded-sm bg-white border border-cream-border shadow-sm">
            <div className="flex items-center justify-between text-neutral-500 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Gateway Cluster</span>
              <Server className="w-4 h-4 text-gold" />
            </div>
            <div className="text-sm font-bold font-mono text-neutral-900">Port 8080 Active</div>
          </div>
        </div>

        {/* Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm">
            <h3 className="font-serif text-xl font-bold text-neutral-900 mb-6">Registered Platform Accounts</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-cream-border text-neutral-500 uppercase tracking-wider text-[10px]">
                    <th className="py-2.5">ID</th>
                    <th className="py-2.5">Username</th>
                    <th className="py-2.5">Email</th>
                    <th className="py-2.5">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-border font-mono">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 text-neutral-400">#{u.id}</td>
                      <td className="py-3 font-bold text-neutral-900">{u.username}</td>
                      <td className="py-3 text-neutral-500">{u.email}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase tracking-wider border ${
                          u.role === 'ADMIN' ? 'bg-midnight text-gold border-white/20' : 'bg-cream text-neutral-700 border-cream-border'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm">
            <h3 className="font-serif text-xl font-bold text-neutral-900 mb-6">Live Auction State</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-cream-border text-neutral-500 uppercase tracking-wider text-[10px]">
                    <th className="py-2.5">Lot Title</th>
                    <th className="py-2.5">Highest Bid</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-border">
                  {auctions.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 font-bold text-neutral-900 truncate max-w-[150px]">{a.title}</td>
                      <td className="py-3 font-mono font-bold text-neutral-900">${(a.currentHighestBid || a.startingPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase tracking-wider border ${
                          a.status === 'ACTIVE' ? 'bg-midnight text-gold border-white/20' : 'bg-cream text-neutral-600 border-cream-border'
                        }`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Link to={`/auctions/${a.id}`} className="text-xs uppercase tracking-wider font-bold text-gold hover:underline">
                          Audit →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
