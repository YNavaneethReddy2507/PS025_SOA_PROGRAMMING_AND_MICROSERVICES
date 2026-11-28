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
      <div className="min-h-[calc(100vh-3.5rem)] bg-background flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="max-w-md w-full bg-ivory text-black border border-box-border rounded-lg p-8 shadow-md">
          <ShieldAlert className="w-12 h-12 text-cherry mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-black mb-2">Access Denied</h2>
          <p className="text-neutral-700 text-sm mb-6">Administrator privileges required to view this console.</p>
          <Link to="/" className="px-5 py-2.5 rounded-md bg-cherry text-ivory font-semibold text-sm hover:bg-cherry-hover transition-colors shadow-sm">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background py-10 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between pb-6 border-b border-ivory/20">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-ivory text-black border border-box-border text-xs font-bold mb-2 shadow-sm">
              <ShieldAlert className="w-3.5 h-3.5 text-cherry" /> Platform Admin Operations
            </div>
            <h1 className="text-3xl font-extrabold text-ivory">BidVelocity Control Center</h1>
          </div>
          <button
            onClick={fetchAdminData}
            className="flex items-center gap-2 px-4 py-2 rounded-md bg-ivory text-black border border-box-border text-xs font-bold hover:bg-ivory/90 transition shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* Metrics Row: #FCF6F5 cards with black text */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-lg bg-ivory text-black border border-box-border shadow-md">
            <div className="flex items-center justify-between text-neutral-700 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Total Users</span>
              <Users className="w-4 h-4 text-cherry" />
            </div>
            <div className="text-3xl font-black font-mono text-black">{users.length}</div>
          </div>

          <div className="p-6 rounded-lg bg-ivory text-black border border-box-border shadow-md">
            <div className="flex items-center justify-between text-neutral-700 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Total Auctions</span>
              <Gavel className="w-4 h-4 text-cherry" />
            </div>
            <div className="text-3xl font-black font-mono text-black">{auctions.length}</div>
          </div>

          <div className="p-6 rounded-lg bg-ivory text-black border border-box-border shadow-md">
            <div className="flex items-center justify-between text-neutral-700 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Active Listings</span>
              <span className="w-2.5 h-2.5 rounded-full bg-cherry animate-pulse"></span>
            </div>
            <div className="text-3xl font-black font-mono text-black">
              {auctions.filter(a => a.status === 'ACTIVE').length}
            </div>
          </div>

          <div className="p-6 rounded-lg bg-ivory text-black border border-box-border shadow-md">
            <div className="flex items-center justify-between text-neutral-700 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Gateway Cluster</span>
              <Server className="w-4 h-4 text-cherry" />
            </div>
            <div className="text-lg font-black text-black">Port 8080 Active</div>
          </div>
        </div>

        {/* Tables: #FCF6F5 cards with black text */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User directory */}
          <div className="bg-ivory text-black rounded-lg border border-box-border p-6 shadow-md">
            <h3 className="text-base font-bold text-black mb-4">Registered Platform Accounts</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-box-border text-neutral-700">
                    <th className="py-2.5">ID</th>
                    <th className="py-2.5">Username</th>
                    <th className="py-2.5">Email</th>
                    <th className="py-2.5">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-box-border font-mono">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 text-neutral-600">#{u.id}</td>
                      <td className="py-2.5 font-bold text-black">{u.username}</td>
                      <td className="py-2.5 text-neutral-700">{u.email}</td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          u.role === 'ADMIN' ? 'bg-cherry text-ivory border-cherry' : 'bg-white text-black border-box-border'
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
          <div className="bg-ivory text-black rounded-lg border border-box-border p-6 shadow-md">
            <h3 className="text-base font-bold text-black mb-4">Auction Status & Winner Clearance</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-box-border text-neutral-700">
                    <th className="py-2.5">Title</th>
                    <th className="py-2.5">Highest Bid</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-box-border">
                  {auctions.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 font-bold text-black truncate max-w-[150px]">{a.title}</td>
                      <td className="py-2.5 font-bold font-mono text-cherry">${(a.currentHighestBid || a.startingPrice).toFixed(2)}</td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          a.status === 'ACTIVE' ? 'bg-cherry text-ivory border-cherry' : 'bg-white text-black border-box-border'
                        }`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <Link to={`/auctions/${a.id}`} className="text-black font-bold hover:underline">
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
