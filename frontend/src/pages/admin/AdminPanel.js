import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Calendar, TrendingUp, Shield, Trash2, Power, Search, BarChart2 } from 'lucide-react';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import Navbar from '../../components/layout/Navbar';
import StatCard from '../../components/ui/StatCard';
import { adminAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const TABS = ['Overview', 'Users', 'Events'];

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    Promise.all([
      adminAPI.getAnalytics(),
      adminAPI.getUsers({ limit: 50 }),
      adminAPI.getAllEvents({ limit: 50 }),
    ]).then(([aRes, uRes, eRes]) => {
      setAnalytics(aRes.data.data);
      setUsers(uRes.data.data);
      setEvents(eRes.data.data);
    }).catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    try {
      await adminAPI.deleteUser(id);
      setUsers(prev => prev.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await adminAPI.toggleUserStatus(id);
      setUsers(prev => prev.map(u => u._id === id ? res.data.data : u));
      toast.success(res.data.message);
    } catch {
      toast.error('Failed to toggle status');
    }
  };

  const handleDeleteEvent = async (id, title) => {
    if (!window.confirm(`Delete event "${title}"? Registered students will be notified.`)) return;
    try {
      const { eventsAPI } = await import('../../utils/api');
      const res = await eventsAPI.delete(id);
      setEvents(prev => prev.filter(e => e._id !== id));
      toast.success(res.data.message || 'Event deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete event');
    }
  };

  const filteredUsers = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchRole = !roleFilter || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const roleColors = { student: '#22d3ee', organizer: '#a78bfa', admin: '#f472b6' };

  return (
    <div style={{ minHeight: '100vh', paddingTop: 68 }}>
      <Navbar />
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '48px 24px 80px' }}>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#f472b6,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={22} color="white" />
            </div>
            <div>
              <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 32, color: 'var(--text-primary)', margin: 0 }}>Admin Panel</h1>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>Platform management & oversight</p>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 32, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 14, padding: 4, maxWidth: 360 }}>
          {TABS.map((tab, i) => (
            <button key={tab} onClick={() => setActiveTab(i)} style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 13, background: activeTab === i ? 'linear-gradient(135deg,#f472b6,#a78bfa)' : 'transparent', color: activeTab === i ? 'white' : 'var(--text-secondary)', transition: 'all 0.2s ease' }}>
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 16 }} />)}
              </div>
            ) : analytics && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
                  <StatCard icon={<Users size={20} />} label="Total Users" value={analytics.stats.totalUsers} color="#6366f1" delay={0} />
                  <StatCard icon={<Calendar size={20} />} label="Total Events" value={analytics.stats.totalEvents} color="#22d3ee" delay={0.1} />
                  <StatCard icon={<TrendingUp size={20} />} label="Registrations" value={analytics.stats.totalRegistrations} color="#4ade80" delay={0.2} />
                  <StatCard icon={<BarChart2 size={20} />} label="Active Events" value={analytics.stats.activeEvents} color="#f472b6" delay={0.3} />
                </div>

                {/* Charts */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 28 }}>
                  {/* Registrations trend */}
                  <div style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '24px' }}>
                    <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', margin: '0 0 20px' }}>Registration Trend (7 days)</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={analytics.registrationTrend}>
                        <XAxis dataKey="_id" tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: 10, fontFamily: 'DM Sans' }} />
                        <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', strokeWidth: 0 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Users by role */}
                  <div style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '24px' }}>
                    <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', margin: '0 0 20px' }}>Users by Role</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={analytics.usersByRole} layout="vertical">
                        <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
                        <YAxis dataKey="_id" type="category" tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: 10, fontFamily: 'DM Sans' }} />
                        <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Recent Users */}
                <div style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '24px' }}>
                  <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', margin: '0 0 16px' }}>Recent Users</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {analytics.recentUsers.map(u => (
                      <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{u.name}</div>
                          <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
                        </div>
                        <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: 'capitalize', fontFamily: 'DM Sans, sans-serif', background: `${roleColors[u.role]}20`, color: roleColors[u.role], border: `1px solid ${roleColors[u.role]}40` }}>
                          {u.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* Users Tab */}
        {activeTab === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                <Search size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input className="input-glass" placeholder="Search users..." value={userSearch} onChange={e => setUserSearch(e.target.value)} style={{ paddingLeft: 40 }} />
              </div>
              <select className="input-glass" value={roleFilter} onChange={e => setRoleFilter(e.target.value)} style={{ minWidth: 140, cursor: 'pointer' }}>
                <option value="">All Roles</option>
                <option value="student">Student</option>
                <option value="organizer">Organizer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 20, overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Department</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u, i) => (
                      <motion.tr key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg,#6366f1,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                              {u.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{u.name}</div>
                              <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: 'capitalize', fontFamily: 'DM Sans, sans-serif', background: `${roleColors[u.role] || '#94a3b8'}20`, color: roleColors[u.role] || '#94a3b8', border: `1px solid ${roleColors[u.role] || '#94a3b8'}40` }}>
                            {u.role}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)' }}>{u.department || '—'}</td>
                        <td style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{format(new Date(u.createdAt), 'MMM d, yyyy')}</td>
                        <td>
                          <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, fontFamily: 'DM Sans, sans-serif', background: u.isActive ? 'rgba(74,222,128,0.15)' : 'rgba(239,68,68,0.15)', color: u.isActive ? '#4ade80' : '#f87171', border: `1px solid ${u.isActive ? 'rgba(74,222,128,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
                            {u.isActive ? 'Active' : 'Banned'}
                          </span>
                        </td>
                        <td>
                          {u.role !== 'admin' && (
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button onClick={() => handleToggleStatus(u._id)} title={u.isActive ? 'Deactivate' : 'Activate'} style={{ width: 32, height: 32, borderRadius: 8, background: u.isActive ? 'rgba(251,191,36,0.1)' : 'rgba(74,222,128,0.1)', border: `1px solid ${u.isActive ? 'rgba(251,191,36,0.3)' : 'rgba(74,222,128,0.3)'}`, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: u.isActive ? '#fbbf24' : '#4ade80' }}>
                                <Power size={13} />
                              </button>
                              <button onClick={() => handleDeleteUser(u._id, u.name)} title="Delete" style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171' }}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Events Tab */}
        {activeTab === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 20, overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Organizer</th>
                      <th>Date</th>
                      <th>Registrations</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((e, i) => (
                      <motion.tr key={e._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                        <td>
                          <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{e.title}</div>
                          <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>📍 {e.venue}</div>
                        </td>
                        <td style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)' }}>{e.organizerId?.name || '—'}</td>
                        <td style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{format(new Date(e.date), 'MMM d, yyyy')}</td>
                        <td style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-primary)', fontWeight: 600 }}>{e.registeredCount} / {e.capacity}</td>
                        <td>
                          <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: 'capitalize', fontFamily: 'DM Sans, sans-serif', background: e.status === 'published' ? 'rgba(74,222,128,0.15)' : 'rgba(148,163,184,0.15)', color: e.status === 'published' ? '#4ade80' : '#94a3b8', border: `1px solid ${e.status === 'published' ? 'rgba(74,222,128,0.3)' : 'rgba(148,163,184,0.3)'}` }}>
                            {e.status}
                          </span>
                        </td>
                        <td>
                          <button onClick={() => handleDeleteEvent(e._id, e.title)} style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171' }}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
