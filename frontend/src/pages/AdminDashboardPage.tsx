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
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-slate-400">Administrator privileges required to view this console.</p>
        <Link to="/" className="mt-4 inline-block text-electric-500 font-semibold">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-purple/20 text-accent-purple text-xs font-bold mb-2">
            <ShieldAlert className="w-3.5 h-3.5" /> Platform Admin Operations
          </div>
          <h1 className="text-3xl font-extrabold text-white">BidVelocity Control Center</h1>
        </div>
        <button
          onClick={fetchAdminData}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-xs font-semibold text-slate-200 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl bg-navy-800 border border-navy-700">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase">Total Users</span>
            <Users className="w-4 h-4 text-electric-500" />
          </div>
          <div className="text-3xl font-black text-white">{users.length}</div>
        </div>

        <div className="p-6 rounded-2xl bg-navy-800 border border-navy-700">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase">Total Auctions</span>
            <Gavel className="w-4 h-4 text-accent-purple" />
          </div>
          <div className="text-3xl font-black text-white">{auctions.length}</div>
        </div>

        <div className="p-6 rounded-2xl bg-navy-800 border border-navy-700">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase">Active Listings</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
          </div>
          <div className="text-3xl font-black text-emerald-400">
            {auctions.filter(a => a.status === 'ACTIVE').length}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-navy-800 border border-navy-700">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase">Gateway Cluster</span>
            <Server className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-lg font-black text-white">Port 8080 Active</div>
        </div>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* User directory */}
        <div className="bg-navy-800 rounded-3xl border border-navy-700/80 p-6">
          <h3 className="text-lg font-bold text-white mb-4">Registered Platform Accounts</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-navy-700 text-slate-400">
                  <th className="py-2.5">ID</th>
                  <th className="py-2.5">Username</th>
                  <th className="py-2.5">Email</th>
                  <th className="py-2.5">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-700/60">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 font-mono text-slate-500">#{u.id}</td>
                    <td className="py-2.5 font-bold text-white">{u.username}</td>
                    <td className="py-2.5 text-slate-400">{u.email}</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.role === 'ADMIN' ? 'bg-accent-purple/20 text-accent-purple' : 'bg-navy-900 text-slate-300'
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

        {/* Auction control */}
        <div className="bg-navy-800 rounded-3xl border border-navy-700/80 p-6">
          <h3 className="text-lg font-bold text-white mb-4">Auction Status & Winner Clearance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-navy-700 text-slate-400">
                  <th className="py-2.5">Title</th>
                  <th className="py-2.5">Highest Bid</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-700/60">
                {auctions.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 font-semibold text-white truncate max-w-[150px]">{a.title}</td>
                    <td className="py-2.5 font-black text-emerald-400">${(a.currentHighestBid || a.startingPrice).toFixed(2)}</td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-navy-900 text-slate-300">
                        {a.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <Link to={`/auctions/${a.id}`} className="text-electric-500 font-semibold hover:underline">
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
  );
};
