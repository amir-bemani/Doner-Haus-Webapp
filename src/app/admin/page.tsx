"use client"
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Ticket, Gift, TrendingUp, Search, RefreshCw, Lock, ShieldCheck, Star, BarChart2, Award } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { getCustomers, getPendingReviews, createBroadcast, clearBroadcasts, verifyReview } from '@/features/admin/actions';
import { getCustomerAnalytics, getGlobalGiftAnalytics } from '@/features/admin/analytics';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthGuard } from '@/features/auth/useAuthGuard';

export default function AdminPage() {
  const authed = useAuthGuard('admin');
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'registry' | 'broadcast' | 'reviews' | 'analytics'>('registry');
  const [expandedCustomer, setExpandedCustomer] = useState<string | null>(null);
  const [broadcastForm, setBroadcastForm] = useState({ title: '', content: '', target: 'ALL', targetValue: '' });

  const { data: customers = [], isLoading: customersLoading, refetch: refetchCustomers } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: getCustomers
  });

  const { data: pendingReviews = [], isLoading: reviewsLoading, refetch: refetchReviews } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: getPendingReviews
  });

  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ['admin-analytics', expandedCustomer],
    queryFn: () => expandedCustomer ? getCustomerAnalytics(expandedCustomer) : null,
    enabled: !!expandedCustomer
  });

  const loading = customersLoading || reviewsLoading;

  const broadcastMutation = useMutation({
    mutationFn: createBroadcast,
    onSuccess: () => {
      setBroadcastForm({ title: '', content: '', target: 'ALL', targetValue: '' });
      toast.success('Broadcast Message Sent!');
    },
    onError: () => toast.error('Failed to send broadcast.')
  });

  const clearBroadcastsMutation = useMutation({
    mutationFn: clearBroadcasts,
    onSuccess: () => toast.success('Broadcasts cleared')
  });

  const reviewMutation = useMutation({
    mutationFn: ({ customerId, action }: { customerId: string, action: 'approve' | 'reject' }) => verifyReview(customerId, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
      toast.success('Review verified successfully');
    },
    onError: () => toast.error('Failed to verify review')
  });

  const actionLoading = broadcastMutation.isPending || clearBroadcastsMutation.isPending || reviewMutation.isPending;

  if (!authed) return <div className="min-h-screen bg-obsidian-base flex items-center justify-center"><div className="w-8 h-8 border-2 border-gold/20 border-t-gold rounded-full animate-spin" /></div>;

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    broadcastMutation.mutate(broadcastForm);
  };

  const handleClearBroadcasts = () => {
    if (!confirm('Clear all broadcasts?')) return;
    clearBroadcastsMutation.mutate();
  };

  const handleReviewAction = (customerId: string, action: 'approve' | 'reject') => {
    reviewMutation.mutate({ customerId, action });
  };

  const fetchData = () => {
    refetchCustomers();
    refetchReviews();
  };

  const filtered = customers.filter((c: any) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    c.membershipCode.includes(search)
  );

  const totalCoupons = customers.reduce((acc: number, c: any) => acc + c.coupons, 0);
  const totalGifts = customers.filter((c: any) => c.receivedFirstGift).length;

  const isMockDB = !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return (
    <div className="min-h-screen bg-obsidian-base pt-20 md:pt-32 pb-10 md:pb-20 px-4 md:px-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-8 md:space-y-12">



        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 md:gap-12 border-b border-white/5 pb-8 md:pb-12">
          <div className="space-y-4">
            <div className="text-[10px] text-gold uppercase tracking-[0.4em] mb-2 font-bold">Management Intel</div>
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white uppercase tracking-tighter">Club <span className="text-outline">Insights</span></h1>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-600 w-5 h-5 group-focus-within:text-gold transition-colors" />
              <Input
                placeholder="FILTER MEMBERS..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-80 pl-16"
              />
            </div>
            <Button
              onClick={fetchData}
              variant="outline"
              className="w-16 h-16 p-0"
            >
              <RefreshCw className={`w-6 h-6 ${loading ? 'animate-spin text-gold' : 'text-gray-400'}`} />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 border-b border-white/5 pb-4">
          {['registry', 'analytics', 'broadcast', 'reviews'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-8 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${activeTab === tab ? 'bg-gold text-black shadow-[0_0_20px_rgba(255,107,0,0.3)]' : 'bg-white/5 text-gray-500 hover:text-white'}`}
            >
              {tab === 'analytics' ? '📊 ' + tab : tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            { label: "Elite Members", val: customers.length, icon: Users, color: "text-gold" },
            { label: "Active Stamps", val: totalCoupons, icon: Ticket, color: "text-blue-500" },
            { label: "Gifts Claimed", val: totalGifts, icon: Gift, color: "text-green-500" },
            { label: "Performance", val: customers.length > 0 ? (totalCoupons / customers.length).toFixed(1) + " avg" : "—", icon: TrendingUp, color: "text-purple-500" }
          ].map((stat, i) => (
            <Card key={i} className="p-6 md:p-8">
              <div className="relative z-10 space-y-6">
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/5">
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-gray-500 mb-2">{stat.label}</p>
                  <p className="text-4xl font-display font-bold text-white tracking-tighter">{stat.val}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="space-y-8">
          {activeTab === 'registry' && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-display font-bold text-white uppercase">Member Registry</h2>
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-600 font-mono">{filtered.length} RECORDS FOUND</span>
              </div>

              <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl relative">
                <div className="scanline opacity-5"></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white/5">
                        <th className="px-6 md:px-10 py-4 md:py-6 text-[9px] font-bold uppercase tracking-[0.4em] text-gray-500">Profile</th>
                        <th className="px-6 md:px-10 py-4 md:py-6 text-[9px] font-bold uppercase tracking-[0.4em] text-gray-500">Security Code</th>
                        <th className="px-6 md:px-10 py-4 md:py-6 text-[9px] font-bold uppercase tracking-[0.4em] text-gray-500 text-center">Loyalty Status</th>
                        <th className="px-6 md:px-10 py-4 md:py-6 text-[9px] font-bold uppercase tracking-[0.4em] text-gray-500">Gift Status</th>
                        <th className="px-6 md:px-10 py-4 md:py-6 text-[9px] font-bold uppercase tracking-[0.4em] text-gray-500">Registered</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {customersLoading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="animate-pulse">
                            <td className="px-6 md:px-10 py-6"><Skeleton className="h-10 w-32" /></td>
                            <td className="px-6 md:px-10 py-6"><Skeleton className="h-6 w-24" /></td>
                            <td className="px-6 md:px-10 py-6"><Skeleton className="h-8 w-full" /></td>
                            <td className="px-6 md:px-10 py-6"><Skeleton className="h-6 w-16" /></td>
                            <td className="px-6 md:px-10 py-6"><Skeleton className="h-4 w-20" /></td>
                          </tr>
                        ))
                      ) : (
                        <AnimatePresence>
                          {filtered.map((c: any, i: number) => (
                            <React.Fragment key={c.id}>
                              <motion.tr
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                onClick={() => setExpandedCustomer(expandedCustomer === c.membershipCode ? null : c.membershipCode)}
                                className="hover:bg-white/[0.02] transition-colors group cursor-pointer"
                              >
                                <td className="px-6 md:px-10 py-4 md:py-6">
                                  <div className="flex flex-col">
                                    <span className="font-bold text-white text-md md:text-lg group-hover:text-gold transition-colors">{c.name}</span>
                                    <span className="text-[10px] font-mono text-gray-600 tracking-widest uppercase">{c.phone}</span>
                                  </div>
                                </td>
                                <td className="px-6 md:px-10 py-4 md:py-6">
                                  <span className="px-3 py-1 bg-black rounded-lg border border-white/5 font-mono text-xs tracking-widest text-gold text-center block w-fit">
                                    {c.membershipCode}
                                  </span>
                                </td>
                                <td className="px-6 md:px-10 py-4 md:py-6">
                                  <div className="flex flex-col items-center gap-1">
                                    <div className="flex items-baseline gap-1.5">
                                      <span className="font-display font-bold text-lg md:text-xl text-gold">{c.coupons}</span>
                                      <span className="text-[9px] text-gray-600 font-mono">/ {c.totalStamps || c.coupons} Ges.</span>
                                    </div>
                                    <div className="w-20 md:w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                                      <div
                                        className={`h-full ${c.coupons >= 12 ? 'bg-green-500' : c.coupons >= 5 ? 'bg-gold' : 'bg-gray-600'} shadow-[0_0_8px_rgba(255,107,0,0.3)]`}
                                        style={{ width: `${Math.min((c.coupons / 20) * 100, 100)}%` }}
                                      />
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 md:px-10 py-4 md:py-6 text-center">
                                  <Badge variant={c.receivedFirstGift ? 'green' : 'gold'}>
                                    {c.receivedFirstGift ? 'CLAIMED' : 'PENDING'}
                                  </Badge>
                                </td>
                                <td className="px-6 md:px-10 py-4 md:py-6 text-gray-600 font-mono text-[10px] flex items-center justify-between">
                                  {new Date(c.createdAt).toLocaleDateString('de-DE')}
                                  <Search className={`w-4 h-4 transition-transform ${expandedCustomer === c.membershipCode ? 'rotate-90 text-gold' : 'text-gray-600'}`} />
                                </td>
                              </motion.tr>

                              {/* EXPANADABLE ANALYTICS ROW */}
                              {expandedCustomer === c.membershipCode && (
                                <motion.tr
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="bg-black/40 border-b border-white/5"
                                >
                                  <td colSpan={5} className="p-0">
                                    <div className="p-6 md:p-10">
                                      {analyticsLoading ? (
                                        <div className="flex gap-4"><Skeleton className="h-24 w-1/3" /><Skeleton className="h-24 w-1/3" /><Skeleton className="h-24 w-1/3" /></div>
                                      ) : analyticsData ? (
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                          <div className="bg-obsidian-surface border border-white/10 rounded-2xl p-6">
                                            <div className="text-[9px] uppercase tracking-[0.2em] text-gray-500 mb-2 font-bold flex justify-between">Lifetime Value <TrendingUp className="w-3 h-3 text-green-500" /></div>
                                            <div className="text-3xl font-display font-bold text-white mb-1">€{analyticsData.totalRevenue}</div>
                                            <div className="text-[10px] text-gray-500">{analyticsData.totalPurchases} Orders</div>
                                          </div>

                                          <div className="bg-obsidian-surface border border-white/10 rounded-2xl p-6">
                                            <div className="text-[9px] uppercase tracking-[0.2em] text-gray-500 mb-2 font-bold flex justify-between">Avg. Frequency <RefreshCw className="w-3 h-3 text-blue-500" /></div>
                                            <div className="text-3xl font-display font-bold text-white mb-1">{analyticsData.averageDaysBetweenVisits || '-'} <span className="text-lg">Days</span></div>
                                            <div className="text-[10px] text-gray-500">Last seen {analyticsData.daysSinceLastVisit} days ago</div>
                                          </div>

                                          <div className="bg-obsidian-surface border border-white/10 rounded-2xl p-6">
                                            <div className="text-[9px] uppercase tracking-[0.2em] text-gray-500 mb-2 font-bold flex justify-between">Gold Time <Star className="w-3 h-3 text-gold" /></div>
                                            <div className="text-2xl font-display font-bold text-white mb-1">{analyticsData.preferredTime}</div>
                                            <div className="text-[10px] text-gold uppercase tracking-widest">{analyticsData.preferredDay}</div>
                                          </div>

                                          <div className="bg-obsidian-surface border border-white/10 rounded-2xl p-6">
                                            <div className="text-[9px] uppercase tracking-[0.2em] text-gray-500 mb-2 font-bold flex justify-between">Churn Risk <ShieldCheck className="w-3 h-3 text-red-500" /></div>
                                            <div>
                                              <Badge variant={analyticsData.churnRisk === 'HIGH' ? 'red' : analyticsData.churnRisk === 'MEDIUM' ? 'gold' : 'green'}>
                                                {analyticsData.churnRisk} RISK
                                              </Badge>
                                            </div>
                                            <div className="text-[10px] text-gray-500 mt-3 leading-relaxed">
                                              {analyticsData.churnRisk === 'HIGH' ? 'Customer might be lost. Send a broadcast.' : analyticsData.churnRisk === 'MEDIUM' ? 'Pacing is slower than usual.' : 'Healthy purchasing rhythm.'}
                                            </div>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="text-center text-gray-500 text-xs py-10 uppercase tracking-widest font-bold">No purchase history yet</div>
                                      )}
                                    </div>
                                  </td>
                                </motion.tr>
                              )}
                            </React.Fragment>
                          ))}
                        </AnimatePresence>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'broadcast' && (
            <div className="max-w-2xl space-y-8">
              <h2 className="text-2xl font-display font-bold text-white uppercase tracking-tight">Broadcast Center</h2>
              <Card className="p-8">
                <form onSubmit={handleBroadcast} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Message Title</label>
                    <Input
                      placeholder="e.g. WEEKEND SPECIAL"
                      value={broadcastForm.title}
                      onChange={e => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Target Audience</label>
                      <select
                        className="w-full h-12 bg-black/40 border border-white/10 rounded-xl px-4 text-xs text-white focus:outline-none focus:border-gold transition-colors appearance-none"
                        value={broadcastForm.target}
                        onChange={e => setBroadcastForm({ ...broadcastForm, target: e.target.value })}
                      >
                        <option value="ALL">ALL MEMBERS</option>
                        <option value="PHONE">BY PHONE NUMBER</option>
                        <option value="CODE">BY MEMBER CODE</option>
                      </select>
                    </div>
                    {broadcastForm.target !== 'ALL' && (
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Target Value</label>
                        <Input
                          placeholder={broadcastForm.target === 'PHONE' ? '017...' : '6-digit code'}
                          value={broadcastForm.targetValue}
                          onChange={e => setBroadcastForm({ ...broadcastForm, targetValue: e.target.value })}
                          required
                        />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Content</label>
                    <textarea
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-gold transition-colors min-h-[120px]"
                      placeholder="Type your message to members..."
                      value={broadcastForm.content}
                      onChange={e => setBroadcastForm({ ...broadcastForm, content: e.target.value })}
                      required
                    />
                  </div>
                  <div className="flex gap-4">
                    <Button type="submit" variant="gold" className="flex-1" disabled={actionLoading}>
                      {actionLoading ? 'SENDING...' : 'SEND TO ALL MEMBERS'}
                    </Button>
                    <Button type="button" variant="outline" onClick={handleClearBroadcasts} className="border-red-500/30 text-red-500 hover:bg-red-500/10">
                      CLEAR ALL
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-display font-bold text-white uppercase tracking-tight">Review Verifications</h2>
                <span className="text-[10px] font-bold uppercase tracking-widest text-gold animate-pulse">{pendingReviews.length} PENDING APPROVAL</span>
              </div>

              <div className="grid gap-4">
                {reviewsLoading ? (
                  Array.from({ length: 2 }).map((_, i) => (
                    <Card key={i} className="p-6 md:p-8 flex items-center justify-between gap-6">
                      <div className="flex gap-6 items-center"><Skeleton className="h-12 w-12 rounded-full" /><div className="space-y-3"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-40" /></div></div>
                      <Skeleton className="h-10 w-40" />
                    </Card>
                  ))
                ) : pendingReviews.length === 0 ? (
                  <div className="text-gray-500 text-sm font-mono p-12 glass-panel rounded-2xl text-center uppercase tracking-widest border border-dashed border-white/10">
                    No pending reviews to verify
                  </div>
                ) : (
                  pendingReviews.map((rev: any) => (
                    <Card key={rev.id} className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="flex items-center gap-6">
                        <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center border border-gold/20">
                          <Star className="w-6 h-6 text-gold fill-gold" />
                        </div>
                        <div>
                          <h4 className="text-lg font-bold text-white">{rev.name}</h4>
                          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">{rev.membershipCode} • {rev.phone}</p>
                        </div>
                      </div>
                      <div className="flex gap-3 w-full md:w-auto">
                        <Button
                          onClick={() => handleReviewAction(rev.id, 'approve')}
                          variant="gold"
                          className="flex-1 md:flex-none"
                          disabled={actionLoading}
                        >
                          APPROVE (+1 STAMP)
                        </Button>
                        <Button
                          onClick={() => handleReviewAction(rev.id, 'reject')}
                          variant="outline"
                          className="flex-1 md:flex-none border-white/10 text-gray-500"
                          disabled={actionLoading}
                        >
                          REJECT
                        </Button>
                      </div>
                    </Card>
                  ))
                )}
              </div>

              <div className="mt-12 p-6 glass-panel rounded-2xl border border-gold/20 bg-gold/5">
                <p className="text-[10px] font-bold text-gold uppercase tracking-[0.2em] mb-2">Instructions:</p>
                <p className="text-xs text-gray-400 leading-relaxed font-light">
                  1. Check your Google Business Profile for new reviews from these names.<br />
                  2. If verified, click Approve to automatically add +1 stamp to their account.<br />
                  3. If no review is found, click Reject to reset their status.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab customers={customers} customersLoading={customersLoading} />
          )}
        </div>
      </div>
    </div>
  );
}

function AnalyticsTab({ customers, customersLoading }: { customers: any[], customersLoading: boolean }) {
  const [searchCode, setSearchCode] = useState('');
  const [selectedCode, setSelectedCode] = useState('');

  const { data: analyticsData, isLoading: analyticsLoading, refetch } = useQuery({
    queryKey: ['individual-analytics', selectedCode],
    queryFn: () => selectedCode ? getCustomerAnalytics(selectedCode) : null,
    enabled: !!selectedCode,
  });

  const { data: globalGifts, isLoading: globalGiftsLoading } = useQuery({
    queryKey: ['global-gifts'],
    queryFn: getGlobalGiftAnalytics
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedCode(searchCode.trim());
  };

  // Overall computed stats from all customers
  const totalStamps = customers.reduce((acc: number, c: any) => acc + c.coupons, 0);
  const avgStamps = customers.length > 0 ? (totalStamps / customers.length).toFixed(1) : '0';
  const topCustomers = [...customers].sort((a: any, b: any) => b.coupons - a.coupons).slice(0, 5);
  const tier5 = customers.filter((c: any) => c.coupons >= 5 && c.coupons < 9).length;
  const tier9 = customers.filter((c: any) => c.coupons >= 9 && c.coupons < 12).length;
  const tier12 = customers.filter((c: any) => c.coupons >= 12 && c.coupons < 20).length;
  const tier20 = customers.filter((c: any) => c.coupons >= 20).length;
  const newThisWeek = customers.filter((c: any) => {
    const d = new Date(c.createdAt);
    return (Date.now() - d.getTime()) < 7 * 24 * 3600 * 1000;
  }).length;

  return (
    <div className="space-y-10">
      <h2 className="text-2xl font-display font-bold text-white uppercase">Analytics Center</h2>

      {/* ─── OVERALL SECTION ─── */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <BarChart2 className="w-5 h-5 text-gold" />
          <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-gray-400">Gesamtübersicht — Alle Mitglieder</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Gesamt Mitglieder', val: customers.length, color: 'text-gold' },
            { label: 'Gesamt Stempel', val: totalStamps, color: 'text-blue-400' },
            { label: 'Ø Stempel/Person', val: avgStamps, color: 'text-purple-400' },
            { label: 'Neu diese Woche', val: newThisWeek, color: 'text-green-400' },
          ].map((s, i) => (
            <Card key={i} className="p-6">
              <p className="text-[9px] uppercase tracking-[0.3em] text-gray-500 mb-3 font-bold">{s.label}</p>
              <p className={`text-4xl font-display font-bold ${s.color}`}>{s.val}</p>
            </Card>
          ))}
        </div>

        {/* Global Gifts Claimed */}
        <Card className="p-6">
          <p className="text-[9px] uppercase tracking-[0.3em] text-gray-500 mb-6 font-bold flex justify-between">
            Einlösungen (Insgesamt) <Gift className="w-4 h-4 text-green-500" />
          </p>
          {globalGiftsLoading ? (
            <div className="flex gap-4 animate-pulse"><div className="h-10 w-full bg-white/5 rounded"></div></div>
          ) : globalGifts ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                <p className="text-2xl font-display font-bold text-amber-500 mb-1">{globalGifts.mug}</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Kaffeebecher</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                <p className="text-2xl font-display font-bold text-yellow-500 mb-1">{globalGifts.fries}</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Pommes</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                <p className="text-2xl font-display font-bold text-green-500 mb-1">{globalGifts.doner}</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Döner</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                <p className="text-2xl font-display font-bold text-gold mb-1">{globalGifts.teller}</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Döner Teller</p>
              </div>
            </div>
          ) : null}
        </Card>

        {/* Tier distribution */}
        <Card className="p-6">
          <p className="text-[9px] uppercase tracking-[0.3em] text-gray-500 mb-6 font-bold">Prämien-Stufen Verteilung</p>
          <div className="space-y-4">
            {[
              { label: '☕ Mug (5+)', count: tier5, total: customers.length, color: 'bg-amber-500' },
              { label: '🍟 Fries (9+)', count: tier9, total: customers.length, color: 'bg-yellow-500' },
              { label: '🎫 Döner (12+)', count: tier12, total: customers.length, color: 'bg-green-500' },
              { label: '🏆 Teller (20+)', count: tier20, total: customers.length, color: 'bg-gold' },
            ].map((tier, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-300 font-bold">{tier.label}</span>
                  <span className="text-xs font-mono text-gray-500">{tier.count} Mitglieder</span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${tier.color} transition-all duration-700`}
                    style={{ width: `${tier.total > 0 ? (tier.count / tier.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top customers */}
        {topCustomers.length > 0 && (
          <Card className="p-6">
            <p className="text-[9px] uppercase tracking-[0.3em] text-gray-500 mb-6 font-bold">🏅 Top Mitglieder nach Stempeln</p>
            <div className="space-y-3">
              {topCustomers.map((c: any, i: number) => (
                <div key={c.id} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className={`text-sm font-display font-bold ${i === 0 ? 'text-gold' : i === 1 ? 'text-gray-300' : 'text-gray-600'}`}>#{i + 1}</span>
                    <div>
                      <p className="text-sm font-bold text-white">{c.name}</p>
                      <p className="text-[10px] font-mono text-gray-600">{c.membershipCode}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-display font-bold text-gold">{c.coupons}</span>
                        <span className="text-[9px] text-gray-600">verbl.</span>
                      </div>
                      <div className="text-[9px] text-gray-600 font-mono">{c.totalStamps || c.coupons} gesamt</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* ─── INDIVIDUAL SECTION ─── */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <Award className="w-5 h-5 text-gold" />
          <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-gray-400">Einzel-Analyse — Pro Mitglied</h3>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3 max-w-lg">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 w-4 h-4" />
            <Input
              placeholder="Mitgliedscode oder Telefon eingeben…"
              value={searchCode}
              onChange={e => setSearchCode(e.target.value)}
              className="pl-12"
            />
          </div>
          <Button type="submit" variant="primary">Analysieren</Button>
        </form>

        {/* Also allow clicking any customer from the top list */}
        {customers.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {customers.slice(0, 10).map((c: any) => (
              <button
                key={c.id}
                onClick={() => { setSearchCode(c.membershipCode); setSelectedCode(c.membershipCode); }}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border ${selectedCode === c.membershipCode
                  ? 'bg-gold text-black border-gold'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
                  }`}
              >
                {c.name}
              </button>
            ))}
            {customers.length > 10 && (
              <span className="text-[10px] text-gray-600 self-center">+{customers.length - 10} weitere</span>
            )}
          </div>
        )}

        {selectedCode && (
          <div className="mt-4">
            {analyticsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
              </div>
            ) : analyticsData ? (
              <div className="space-y-4">
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                  Analytics für: <span className="text-gold">{customers.find((c: any) => c.membershipCode === selectedCode)?.name || selectedCode}</span>
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="p-6">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-gray-500 mb-3 font-bold">Stempel Gesamt</p>
                    <p className="text-3xl font-display font-bold text-white mb-1">{analyticsData.lifetimeStamps}</p>
                    <p className="text-[10px] text-gold">{analyticsData.currentStamps} verbleibend</p>
                  </Card>
                  <Card className="p-6">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-gray-500 mb-3 font-bold flex justify-between">Lifetime Value <TrendingUp className="w-3 h-3 text-green-500" /></p>
                    <p className="text-3xl font-display font-bold text-white mb-1">€{analyticsData.totalRevenue}</p>
                    <p className="text-[10px] text-gray-500">{analyticsData.totalPurchases} Käufe</p>
                  </Card>
                  <Card className="p-6">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-gray-500 mb-3 font-bold flex justify-between">Ø Frequenz <RefreshCw className="w-3 h-3 text-blue-500" /></p>
                    <p className="text-3xl font-display font-bold text-white mb-1">
                      {analyticsData.averageDaysBetweenVisits || '—'} <span className="text-base text-gray-500">Tage</span>
                    </p>
                    <p className="text-[10px] text-gray-500">vor {analyticsData.daysSinceLastVisit} Tagen zuletzt</p>
                  </Card>
                  <Card className="p-6">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-gray-500 mb-3 font-bold flex justify-between">Abwanderungsrisiko <ShieldCheck className="w-3 h-3 text-red-500" /></p>
                    <Badge variant={analyticsData.churnRisk === 'HIGH' ? 'red' : analyticsData.churnRisk === 'MEDIUM' ? 'gold' : 'green'}>
                      {analyticsData.churnRisk === 'HIGH' ? '⚠️ HOCH' : analyticsData.churnRisk === 'MEDIUM' ? '📉 MITTEL' : '✅ NIEDRIG'}
                    </Badge>
                    <p className="text-[10px] text-gray-500 mt-3 leading-relaxed">
                      {analyticsData.churnRisk === 'HIGH' ? 'Broadcast senden!' : analyticsData.churnRisk === 'MEDIUM' ? 'Frequenz nimmt ab.' : 'Aktiver Kunde.'}
                    </p>
                  </Card>
                </div>

                <Card className="p-6">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-gray-500 mb-3 font-bold flex items-center justify-between"><span className="flex items-center gap-2"><Gift className="w-4 h-4 text-gold" /> Prämien-Historie (Dieses Mitglied)</span></p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mt-4">
                    <div className="bg-black/20 rounded-lg p-4 border border-white/5 hover:border-amber-500/30 transition-colors">
                      <p className="text-3xl font-display font-bold text-amber-500 mb-1">{analyticsData.giftsClaimed?.mug || 0}</p>
                      <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Kaffeebecher</p>
                    </div>
                    <div className="bg-black/20 rounded-lg p-4 border border-white/5 hover:border-yellow-500/30 transition-colors">
                      <p className="text-3xl font-display font-bold text-yellow-500 mb-1">{analyticsData.giftsClaimed?.fries || 0}</p>
                      <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Pommes</p>
                    </div>
                    <div className="bg-black/20 rounded-lg p-4 border border-white/5 hover:border-green-500/30 transition-colors">
                      <p className="text-3xl font-display font-bold text-green-500 mb-1">{analyticsData.giftsClaimed?.doner || 0}</p>
                      <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Döner</p>
                    </div>
                    <div className="bg-black/20 rounded-lg p-4 border border-white/5 hover:border-gold/30 transition-colors">
                      <p className="text-3xl font-display font-bold text-gold mb-1">{analyticsData.giftsClaimed?.teller || 0}</p>
                      <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Döner Teller</p>
                    </div>
                  </div>
                </Card>

                {analyticsData.logs && analyticsData.logs.length > 0 ? (
                  <Card className="p-6">
                    <p className="text-[9px] uppercase tracking-[0.3em] text-gray-500 mb-4 font-bold">Letzte Aktivitäten</p>
                    <div className="space-y-2">
                      {analyticsData.logs.map((log: any, i: number) => (
                        <div key={i} className="flex items-center justify-between text-xs border-b border-white/5 pb-2">
                          <span className={`font-mono font-bold uppercase ${log.action === 'add_purchase' ? 'text-green-400' :
                            log.action?.includes('redeem') ? 'text-gold' : 'text-gray-400'
                            }`}>
                            {log.action === 'add_purchase' ? '+ Kauf' :
                              log.action === 'redeem_doner' ? '🎫 Döner eingelöst' :
                                log.action === 'redeem_mug' ? '☕ Mug eingelöst' :
                                  log.action === 'redeem_fries_full' ? '🍟 Pommes eingelöst' :
                                    log.action === 'redeem_teller' ? '🏆 Teller eingelöst' :
                                      log.action}
                          </span>
                          <span className="text-gray-600">{new Date(log.createdAt).toLocaleString('de-DE')}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                ) : (
                  <div className="text-center py-6 text-gray-600 text-[11px] uppercase tracking-widest border border-dashed border-white/10 rounded-xl">
                    Noch keine Aktivitäten im Log — werden ab nächster Nutzung angezeigt
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="animate-spin w-6 h-6 border-2 border-gold border-t-transparent rounded-full mx-auto" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
