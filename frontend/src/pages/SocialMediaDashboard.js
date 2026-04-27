import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DailyTaskSheet from "@/components/DailyTaskSheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LogOut, Users, Layers, FileVideo, Package, Plus, Loader2, Send, Film,
  ChevronDown, ChevronUp, Sparkles, Instagram, Youtube, Facebook, CalendarDays,
  Megaphone, Palette, TrendingUp, Clock3, CheckCircle2, AlertCircle, Link2,
  Trash2, Edit3, Rocket, Target as TargetIcon, ListChecks,
} from "lucide-react";
import RoleGuidelines from "../components/RoleGuidelines";
import AttendanceCheckIn from "../components/AttendanceCheckIn";
import NotificationBell from "../components/NotificationBell";

const API = "/api";

const PRIORITY_META = {
  P1: { cls: "bg-rose-50 text-rose-700 border-rose-200", label: "P1 • Urgent" },
  P2: { cls: "bg-amber-50 text-amber-700 border-amber-200", label: "P2 • Normal" },
  P3: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "P3 • Low" },
};

const STATUS_STYLE = (s) => {
  if (s === "completed" || s === "approved" || s === "posted" || s === "published") return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (s === "submitted") return "bg-blue-100 text-blue-800 border-blue-200";
  if (s === "revision") return "bg-orange-100 text-orange-800 border-orange-200";
  if (s === "in_progress") return "bg-violet-100 text-violet-800 border-violet-200";
  if (s === "assigned" || s === "scheduled" || s === "pending") return "bg-amber-100 text-amber-800 border-amber-200";
  return "bg-stone-100 text-stone-700 border-stone-200";
};

const PLATFORM_ICON = { instagram: Instagram, facebook: Facebook, youtube: Youtube, tiktok: Film, linkedin: Link2 };

function PlatformPill({ platform }) {
  const Icon = PLATFORM_ICON[platform] || Layers;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F4F1EA] border border-[#E5E3DB] text-[10px] capitalize">
      <Icon className="w-3 h-3" /> {platform}
    </span>
  );
}

export default function SocialMediaDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [pillars, setPillars] = useState([]);
  const [influencerStats, setInfluencerStats] = useState({});
  const [influencerEntries, setInfluencerEntries] = useState([]);
  const [contentDevs, setContentDevs] = useState([]);
  const [inhouseTcs, setInhouseTcs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [calendar, setCalendar] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dialog toggles
  const [showPillar, setShowPillar] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showCal, setShowCal] = useState(false);
  const [showInf, setShowInf] = useState(false);
  const [showAsn, setShowAsn] = useState(false);

  // Forms + selection
  const [selectedScript, setSelectedScript] = useState(null);
  const [expandedPillar, setExpandedPillar] = useState(null);
  const [pillarForm, setPillarForm] = useState({ title: "", description: "" });
  const [scriptForm, setScriptForm] = useState({ pillar_id: "", title: "", script_text: "", priority: "P2", content_type: "reel", platform: "instagram", deadline: "" });
  const [assignForm, setAssignForm] = useState({ content_developer_id: "" });
  const [taskForm, setTaskForm] = useState({ title: "", description: "", assigned_to: "", priority: "medium" });
  const [calForm, setCalForm] = useState({ title: "", platform: "instagram", content_type: "post", scheduled_date: "", notes: "" });
  const [infForm, setInfForm] = useState({ influencer_name: "", contact: "", platform: "instagram", followers: "", category: "beauty", barter_type: "", status: "pending", notes: "" });
  const [asnForm, setAsnForm] = useState({ title: "", description: "", content_type: "reel", platform: "instagram", script: "", brief: "", reference_links: "", assigned_to: "", assigned_to_name: "", priority: "medium", deadline: "" });

  const fetchData = useCallback(async () => {
    try {
      const [pl, inf, t, cal, asn, cds, ih] = await Promise.all([
        axios.get(`${API}/content/pillars`).catch(() => ({ data: { pillars: [] } })),
        axios.get(`${API}/influencer/outreach`).catch(() => ({ data: { entries: [], stats: {} } })),
        axios.get(`${API}/tasks`).catch(() => ({ data: { tasks: [] } })),
        axios.get(`${API}/content-calendar`).catch(() => ({ data: { entries: [] } })),
        axios.get(`${API}/content-assignments`).catch(() => ({ data: { assignments: [] } })),
        axios.get(`${API}/content-developers`).catch(() => ({ data: { content_developers: [] } })),
        axios.get(`${API}/inhouse-telecallers`).catch(() => ({ data: { inhouse_telecallers: [] } })),
      ]);
      setPillars(pl.data.pillars || []);
      setInfluencerEntries(inf.data.entries || []);
      setInfluencerStats(inf.data.stats || {});
      setTasks(t.data.tasks || []);
      setCalendar(cal.data.entries || []);
      setAssignments(asn.data.assignments || []);
      setContentDevs(cds.data.content_developers || []);
      setInhouseTcs(ih.data.inhouse_telecallers || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, []);
  useEffect(() => { fetchData(); }, [fetchData]);

  const allScripts = useMemo(() => pillars.flatMap(p => (p.scripts || []).map(s => ({ ...s, pillar_title: p.title }))), [pillars]);
  const pendingScripts = allScripts.filter(s => s.status === 'draft' || s.status === 'assigned');

  const pipeline = useMemo(() => ({
    draft: allScripts.filter(s => s.status === 'draft'),
    inProd: allScripts.filter(s => s.status === 'assigned'),
    done: allScripts.filter(s => s.status === 'completed' || s.post_status === 'posted'),
  }), [allScripts]);

  const asnStats = useMemo(() => ({
    total: assignments.length,
    assigned: assignments.filter(a => a.status === 'assigned').length,
    inProg: assignments.filter(a => a.status === 'in_progress').length,
    submitted: assignments.filter(a => a.status === 'submitted').length,
    completed: assignments.filter(a => a.status === 'completed' || a.status === 'approved').length,
    revision: assignments.filter(a => a.status === 'revision').length,
  }), [assignments]);

  const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const weekCal = calendar.filter(c => new Date(c.scheduled_date) >= weekStart).length;

  // Actions
  const createPillar = async () => {
    if (!pillarForm.title) return toast.error("Title required");
    try { await axios.post(`${API}/content/pillars`, pillarForm); toast.success("Pillar created"); setShowPillar(false); setPillarForm({ title: "", description: "" }); fetchData(); }
    catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  };
  const createScript = async () => {
    if (!scriptForm.pillar_id || !scriptForm.title) return toast.error("Fill required fields");
    try { await axios.post(`${API}/content/scripts`, scriptForm); toast.success("Script created"); setShowScript(false); setScriptForm({ pillar_id: "", title: "", script_text: "", priority: "P2", content_type: "reel", platform: "instagram", deadline: "" }); fetchData(); }
    catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  };
  const assignScript = async () => {
    if (!selectedScript) return;
    try { await axios.post(`${API}/content/scripts/${selectedScript.id}/assign`, assignForm); toast.success("Assigned!"); setShowAssign(false); fetchData(); }
    catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  };
  const createTask = async () => {
    if (!taskForm.title || !taskForm.assigned_to) return toast.error("Fill title and assignee");
    try { await axios.post(`${API}/tasks`, { ...taskForm, status: "pending" }); toast.success("Task created"); setShowAddTask(false); setTaskForm({ title: "", description: "", assigned_to: "", priority: "medium" }); fetchData(); }
    catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  };
  const submitCal = async () => {
    if (!calForm.title) return toast.error("Title required");
    try { await axios.post(`${API}/content-calendar`, calForm); toast.success("Scheduled"); setShowCal(false); setCalForm({ title: "", platform: "instagram", content_type: "post", scheduled_date: "", notes: "" }); fetchData(); }
    catch { toast.error("Failed"); }
  };
  const submitInf = async () => {
    if (!infForm.influencer_name) return toast.error("Name required");
    try { await axios.post(`${API}/influencer/outreach`, infForm); toast.success("Influencer added"); setShowInf(false); setInfForm({ influencer_name: "", contact: "", platform: "instagram", followers: "", category: "beauty", barter_type: "", status: "pending", notes: "" }); fetchData(); }
    catch { toast.error("Failed"); }
  };
  const submitAsn = async () => {
    if (!asnForm.title || !asnForm.assigned_to) return toast.error("Title & developer required");
    try { await axios.post(`${API}/content-assignments`, asnForm); toast.success("Assigned!"); setShowAsn(false); setAsnForm({ title: "", description: "", content_type: "reel", platform: "instagram", script: "", brief: "", reference_links: "", assigned_to: "", assigned_to_name: "", priority: "medium", deadline: "" }); fetchData(); }
    catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  };

  const logout = () => { localStorage.clear(); navigate("/login"); };
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#F9F8F6]"><Loader2 className="w-8 h-8 animate-spin text-[#3B5249]" /></div>;

  const stats = [
    { l: "Content Pillars", v: pillars.length, i: Layers, c: "#3B5249", sub: `${allScripts.length} scripts` },
    { l: "In Production", v: pipeline.inProd.length, i: Film, c: "#A66E4E", sub: `${pendingScripts.length} total pending` },
    { l: "Assignments", v: asnStats.total, i: Rocket, c: "#6B8E6B", sub: `${asnStats.submitted} to review` },
    { l: "Scheduled (7d)", v: weekCal, i: CalendarDays, c: "#B08968", sub: `${calendar.length} total posts` },
    { l: "Influencers", v: influencerStats.total || 0, i: Users, c: "#7D6E83", sub: `${influencerStats.converted || 0} converted` },
  ];

  return (
    <div className="min-h-screen bg-[#F9F8F6]" data-testid="social-media-dashboard">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-[#F9F8F6]/85 border-b border-[#E5E3DB]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-xl sm:text-2xl font-medium text-[#2C3531]">Celesta <span className="text-[#3B5249] font-semibold">Glow</span></h1>
            <p className="text-xs text-[#59615D] uppercase tracking-[0.15em]">Social Media Manager · {user.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <AttendanceCheckIn />
            <Button variant="outline" onClick={logout} className="rounded-full border-[#E5E3DB] text-sm" data-testid="logout-btn"><LogOut className="w-4 h-4 mr-1" />Logout</Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Hero Strip */}
        <div className="mb-6 rounded-3xl overflow-hidden border border-[#E5E3DB] bg-gradient-to-r from-[#3B5249] via-[#4A6559] to-[#2F4338] text-white px-6 sm:px-8 py-5 flex items-center gap-4 shadow-sm">
          <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-heading text-lg leading-tight">Strategy · Create · Publish · Measure</p>
            <p className="text-xs text-white/75">Manage pillars, hand scripts to content developers, schedule the calendar, and track influencer ROI — all in one place.</p>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <Button size="sm" className="rounded-full bg-white text-[#3B5249] hover:bg-white/90" onClick={() => setShowAsn(true)} data-testid="hero-assign-btn"><Rocket className="w-3.5 h-3.5 mr-1" />Assign Content</Button>
            <Button size="sm" variant="outline" className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={() => setShowCal(true)}><CalendarDays className="w-3.5 h-3.5 mr-1" />Schedule Post</Button>
          </div>
        </div>

        <RoleGuidelines role="social_media_manager" />

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl border border-[#E5E3DB] p-4 hover:shadow-md transition-shadow" data-testid={`stat-${s.l.replace(/\s+/g, '-').toLowerCase()}`}>
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${s.c}18` }}>
                  <s.i className="w-4.5 h-4.5" style={{ color: s.c }} />
                </div>
                <TrendingUp className="w-3.5 h-3.5 text-[#B08968]" />
              </div>
              <p className="mt-3 font-heading text-2xl font-semibold text-[#2C3531]">{s.v}</p>
              <p className="text-[10px] text-[#59615D] uppercase tracking-wider mt-0.5">{s.l}</p>
              <p className="text-[10px] text-[#A66E4E] mt-1">{s.sub}</p>
            </div>
          ))}
        </div>

        <Tabs defaultValue="pillars" className="space-y-5">
          <TabsList className="bg-white border border-[#E5E3DB] rounded-full p-1 h-auto flex-wrap gap-0.5">
            {[
              { v: "pillars", l: "Content Pillars", i: Layers },
              { v: "pipeline", l: "Production", i: Film },
              { v: "approvals", l: `Posts to Approve (${allScripts.filter(s => s.post_approval_status === 'pending').length})`, i: CheckCircle2 },
              { v: "calendar", l: "Calendar", i: CalendarDays },
              { v: "assignments", l: "Assignments", i: Rocket },
              { v: "influencer", l: "Influencer", i: Megaphone },
              { v: "tasks", l: "Tasks", i: ListChecks },
              { v: "mysheet", l: "My Sheet", i: ListChecks },
            ].map(t => (
              <TabsTrigger key={t.v} value={t.v} className="rounded-full text-[11px] data-[state=active]:bg-[#3B5249] data-[state=active]:text-white px-3 py-1.5 flex items-center gap-1.5" data-testid={`smm-tab-${t.v}`}>
                <t.i className="w-3.5 h-3.5" /> {t.l}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* CONTENT PILLARS */}
          <TabsContent value="pillars">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                <div>
                  <h3 className="font-heading text-lg font-medium text-[#2C3531]">Content Pillars</h3>
                  <p className="text-[11px] text-[#59615D]">Organise your strategy into themes → turn themes into scripts → push scripts to developers.</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" className="rounded-full bg-[#3B5249] text-white text-xs" onClick={() => setShowPillar(true)} data-testid="add-pillar-btn"><Plus className="w-3.5 h-3.5 mr-1" />New Pillar</Button>
                  <Button size="sm" variant="outline" className="rounded-full text-xs border-[#3B5249] text-[#3B5249]" onClick={() => setShowScript(true)} data-testid="add-script-btn"><Plus className="w-3.5 h-3.5 mr-1" />New Script</Button>
                </div>
              </div>
              {pillars.length === 0 ? (
                <div className="text-center py-10 text-[#59615D]">
                  <Layers className="w-10 h-10 mx-auto text-[#D4A373] mb-2" />
                  <p className="text-sm">No pillars yet. Start by creating your first content pillar!</p>
                </div>
              ) : (
                <div className="space-y-3">{pillars.map(p => (
                  <div key={p.id} className="border border-[#E5E3DB] rounded-2xl overflow-hidden bg-[#FAF8F3]/50">
                    <button onClick={() => setExpandedPillar(expandedPillar === p.id ? null : p.id)} className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#F4F1EA] transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#3B5249]/10 flex items-center justify-center"><Layers className="w-4 h-4 text-[#3B5249]" /></div>
                        <div className="text-left">
                          <span className="font-medium text-sm text-[#2C3531]">{p.title}</span>
                          {p.description && <p className="text-[10px] text-[#59615D] max-w-md truncate">{p.description}</p>}
                        </div>
                        <Badge variant="outline" className="text-[9px]">{(p.scripts || []).length} scripts</Badge>
                      </div>
                      {expandedPillar === p.id ? <ChevronUp className="w-4 h-4 text-[#59615D]" /> : <ChevronDown className="w-4 h-4 text-[#59615D]" />}
                    </button>
                    {expandedPillar === p.id && (
                      <div className="px-4 pb-4 border-t border-[#E5E3DB] bg-white">
                        {(p.scripts || []).length === 0 ? <p className="text-xs text-[#59615D] py-3">No scripts under this pillar yet</p> :
                          <div className="space-y-2 mt-3">{(p.scripts || []).map(s => {
                            const devName = contentDevs.find(d => d.id === s.assigned_to)?.name;
                            const pr = PRIORITY_META[s.priority] || PRIORITY_META.P2;
                            return (
                              <div key={s.id} className="bg-[#F9F8F6] rounded-xl p-3 border border-[#EAE7DE]">
                                <div className="flex justify-between items-start gap-2">
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                                      <p className="font-medium text-xs text-[#2C3531]">{s.title}</p>
                                      <Badge className={`text-[9px] border ${pr.cls}`}>{pr.label}</Badge>
                                      <Badge variant="outline" className="text-[9px] capitalize bg-[#3B5249]/5">{s.content_type || 'reel'}</Badge>
                                      <Badge variant="outline" className="text-[9px] capitalize">{s.status}</Badge>
                                      {s.post_approval_status === 'pending' && <Badge className="bg-blue-100 text-blue-800 text-[9px]">✋ Pending Approval</Badge>}
                                      {s.post_approval_status === 'rejected' && <Badge className="bg-rose-100 text-rose-800 text-[9px]">⚠ Rejected</Badge>}
                                      {s.post_status === 'posted' && <Badge className="bg-emerald-100 text-emerald-800 text-[9px]"><CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />LIVE</Badge>}
                                    </div>
                                    {s.script_text && <p className="text-[10px] text-[#59615D] line-clamp-2 leading-relaxed">{s.script_text}</p>}
                                    {devName && <p className="text-[10px] text-[#A66E4E] mt-1">→ {devName}</p>}
                                    <div className="flex flex-wrap gap-1 mt-1.5">
                                      {s.video_link && <a href={s.video_link} target="_blank" rel="noreferrer" className="text-[9px] text-[#3B5249] hover:underline inline-flex items-center gap-0.5"><Link2 className="w-2.5 h-2.5" />Raw</a>}
                                      {s.edited_link && <a href={s.edited_link} target="_blank" rel="noreferrer" className="text-[9px] text-[#6B8E6B] hover:underline inline-flex items-center gap-0.5"><Link2 className="w-2.5 h-2.5" />Edit</a>}
                                      {s.design_link && <a href={s.design_link} target="_blank" rel="noreferrer" className="text-[9px] text-[#A66E4E] hover:underline inline-flex items-center gap-0.5"><Link2 className="w-2.5 h-2.5" />Design</a>}
                                      {s.post_link && <a href={s.post_link} target="_blank" rel="noreferrer" className="text-[9px] text-emerald-700 hover:underline inline-flex items-center gap-0.5"><Link2 className="w-2.5 h-2.5" />Live</a>}
                                    </div>
                                  </div>
                                  {s.status === 'draft' && (
                                    <Button size="sm" className="rounded-full text-[10px] bg-[#3B5249] hover:bg-[#2F4338] text-white h-7" onClick={() => { setSelectedScript(s); setAssignForm({ content_developer_id: s.assigned_to || "" }); setShowAssign(true); }}>
                                      <Rocket className="w-3 h-3 mr-1" />Assign
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}</div>}
                      </div>
                    )}
                  </div>
                ))}</div>
              )}
            </div>
          </TabsContent>

          {/* PRODUCTION PIPELINE */}
          <TabsContent value="pipeline">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-heading text-lg font-medium text-[#2C3531]">Production Pipeline</h3>
                  <p className="text-[11px] text-[#59615D]">Track every script across draft → production → done.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { title: "Draft", items: pipeline.draft, color: "#59615D", icon: Edit3, accent: "bg-stone-50 border-stone-200" },
                  { title: "In Production", items: pipeline.inProd, color: "#A66E4E", icon: Film, accent: "bg-amber-50/60 border-amber-200" },
                  { title: "Completed", items: pipeline.done, color: "#6B8E6B", icon: CheckCircle2, accent: "bg-emerald-50/60 border-emerald-200" },
                ].map((col, i) => (
                  <div key={i} className={`border rounded-2xl p-3 ${col.accent}`}>
                    <div className="flex items-center gap-2 mb-3">
                      <col.icon className="w-4 h-4" style={{ color: col.color }} />
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#2C3531]">{col.title}</p>
                      <Badge className="ml-auto bg-white border text-[9px]">{col.items.length}</Badge>
                    </div>
                    {col.items.length === 0 ? <p className="text-center py-6 text-[#59615D] text-[10px]">Empty</p> :
                      <div className="space-y-2">{col.items.map(s => {
                        const pr = PRIORITY_META[s.priority] || PRIORITY_META.P2;
                        return (
                          <div key={s.id} className="bg-white rounded-xl p-2.5 border border-[#EAE7DE] hover:shadow-sm transition">
                            <div className="flex items-center justify-between mb-1 gap-1">
                              <p className="text-xs font-medium text-[#2C3531] truncate">{s.title}</p>
                              <Badge className={`text-[8px] border shrink-0 ${pr.cls}`}>{s.priority}</Badge>
                            </div>
                            <p className="text-[9px] text-[#59615D] truncate">{s.pillar_title}</p>
                            {s.video_status !== 'pending' && (
                              <div className="flex gap-1 mt-1 flex-wrap">
                                <Badge variant="outline" className="text-[8px] capitalize">Vid: {s.video_status}</Badge>
                                <Badge variant="outline" className="text-[8px] capitalize">Edit: {s.edit_status}</Badge>
                              </div>
                            )}
                          </div>
                        );
                      })}</div>}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* POSTS TO APPROVE */}
          <TabsContent value="approvals">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <div className="mb-4">
                <h3 className="font-heading text-lg font-medium text-[#2C3531]">Posts Pending Approval</h3>
                <p className="text-[11px] text-[#59615D]">Content Developer has submitted posts — review the live link and approve or request revision. You can also post directly yourself.</p>
              </div>
              {(() => {
                const pending = allScripts.filter(s => s.post_approval_status === 'pending');
                const directable = allScripts.filter(s => s.post_status !== 'posted' && s.post_approval_status !== 'pending');
                return (<>
                  {pending.length === 0 ? (
                    <div className="text-center py-8 text-[#59615D]">
                      <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-400 mb-2" />
                      <p className="text-sm">Nothing pending approval — all caught up!</p>
                    </div>
                  ) : (
                    <div className="space-y-2 mb-5">{pending.map(s => (
                      <div key={s.id} className="border border-blue-200 bg-blue-50/40 rounded-xl p-3" data-testid={`approval-${s.id}`}>
                        <div className="flex justify-between items-start gap-2 flex-wrap">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="font-medium text-sm text-[#2C3531]">{s.title}</p>
                              <Badge variant="outline" className="text-[9px] capitalize">{s.content_type || 'reel'}</Badge>
                              <PlatformPill platform={s.platform || 'instagram'} />
                              <Badge className="text-[9px] bg-blue-100 text-blue-800 border-blue-200">✋ Pending Approval</Badge>
                            </div>
                            <p className="text-[10px] text-[#59615D] mt-0.5">Submitted by <span className="text-[#A66E4E] font-medium">{s.post_submitted_by_name || 'CD'}</span>{s.post_submitted_at && ` · ${s.post_submitted_at.slice(0, 10)}`}</p>
                            {s.post_notes && <p className="text-[10px] text-[#A66E4E] italic mt-0.5">CD: "{s.post_notes}"</p>}
                            {s.post_link && <a href={s.post_link} target="_blank" rel="noreferrer" className="text-[10px] text-blue-700 hover:underline break-all mt-1 inline-flex items-center gap-1"><Link2 className="w-2.5 h-2.5" />{s.post_link}</a>}
                          </div>
                          <div className="flex flex-col gap-1 items-end">
                            <Button size="sm" className="rounded-full text-[10px] h-7 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={async () => { try { await axios.post(`${API}/content/scripts/${s.id}/approve-post`, { action: "approve" }); toast.success("Approved — post is now live"); fetchData(); } catch (e) { toast.error(e.response?.data?.detail || "Failed"); } }} data-testid={`approve-post-${s.id}`}><CheckCircle2 className="w-3 h-3 mr-1" />Approve</Button>
                            <Button size="sm" variant="outline" className="rounded-full text-[10px] h-7 text-orange-600 border-orange-300 hover:bg-orange-50" onClick={async () => { const fb = window.prompt("Revision feedback to CD:"); if (fb) { try { await axios.post(`${API}/content/scripts/${s.id}/approve-post`, { action: "reject", feedback: fb }); toast.success("Sent back for revision"); fetchData(); } catch (e) { toast.error(e.response?.data?.detail || "Failed"); } } }}>Request Revision</Button>
                          </div>
                        </div>
                      </div>
                    ))}</div>
                  )}
                  <div className="border-t border-[#E5E3DB] pt-4">
                    <p className="text-[11px] text-[#59615D] mb-2 font-semibold uppercase tracking-wider">Or post directly (no CD submission)</p>
                    {directable.length === 0 ? (
                      <p className="text-[11px] text-[#59615D] italic">No other scripts awaiting posting.</p>
                    ) : (
                      <div className="space-y-1 max-h-64 overflow-y-auto">{directable.slice(0, 30).map(s => (
                        <div key={s.id} className="flex justify-between items-center p-2 rounded-lg hover:bg-[#FAF8F3] border border-[#EAE7DE]">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-[#2C3531] truncate">{s.title}</p>
                            <p className="text-[10px] text-[#59615D]">{s.content_type || 'reel'} · {s.platform || 'instagram'} · {s.status}</p>
                          </div>
                          <Button size="sm" variant="outline" className="rounded-full text-[9px] h-6 text-[#3B5249] border-[#3B5249]" onClick={async () => { const link = window.prompt("Live post URL:"); if (link) { try { await axios.post(`${API}/content/scripts/${s.id}/approve-post`, { action: "direct_post", post_link: link }); toast.success("Posted directly"); fetchData(); } catch (e) { toast.error(e.response?.data?.detail || "Failed"); } } }}><Rocket className="w-3 h-3 mr-1" />Post Now</Button>
                        </div>
                      ))}</div>
                    )}
                  </div>
                </>);
              })()}
            </div>
          </TabsContent>

          {/* CALENDAR */}
          <TabsContent value="calendar">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                <div>
                  <h3 className="font-heading text-lg font-medium text-[#2C3531]">Content Calendar <span className="text-sm text-[#59615D]">({calendar.length})</span></h3>
                  <p className="text-[11px] text-[#59615D]">Plan and schedule posts across platforms.</p>
                </div>
                <Button size="sm" className="rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white text-xs" onClick={() => setShowCal(true)} data-testid="add-calendar-btn"><Plus className="w-3.5 h-3.5 mr-1" />Schedule Post</Button>
              </div>
              {calendar.length === 0 ? (
                <div className="text-center py-10 text-[#59615D]">
                  <CalendarDays className="w-10 h-10 mx-auto text-[#D4A373] mb-2" />
                  <p className="text-sm">No scheduled posts yet</p>
                </div>
              ) : (
                <div className="space-y-2">{calendar.map(c => (
                  <div key={c.id} className="border border-[#E5E3DB] rounded-xl p-3 flex justify-between items-center hover:bg-[#FAF8F3] transition" data-testid={`cal-${c.id}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#3B5249]/10 flex items-center justify-center flex-shrink-0">
                        <CalendarDays className="w-4 h-4 text-[#3B5249]" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="font-medium text-sm text-[#2C3531] truncate">{c.title}</p>
                          <PlatformPill platform={c.platform} />
                          <Badge variant="outline" className="text-[9px] capitalize">{c.content_type}</Badge>
                        </div>
                        <p className="text-[10px] text-[#59615D] truncate">📅 {c.scheduled_date} · {c.notes || 'No notes'}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 items-center flex-shrink-0">
                      <Select value={c.status} onValueChange={async (v) => { await axios.put(`${API}/content-calendar/${c.id}`, { status: v }); fetchData(); }}>
                        <SelectTrigger className={`h-7 w-24 text-[9px] rounded-full border ${STATUS_STYLE(c.status)}`}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="scheduled">Scheduled</SelectItem>
                          <SelectItem value="published">Published</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500 hover:bg-red-50" onClick={async () => { if (window.confirm("Delete?")) { await axios.delete(`${API}/content-calendar/${c.id}`); fetchData(); } }}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </div>
                ))}</div>
              )}
            </div>
          </TabsContent>

          {/* ASSIGNMENTS */}
          <TabsContent value="assignments">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                <div>
                  <h3 className="font-heading text-lg font-medium text-[#2C3531]">Content Developer Assignments</h3>
                  <p className="text-[11px] text-[#59615D]">Brief + script → send to developer → review submissions.</p>
                </div>
                <Button size="sm" className="rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white text-xs" onClick={() => setShowAsn(true)} data-testid="add-assignment-btn"><Rocket className="w-3.5 h-3.5 mr-1" />Assign Content</Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-2 mb-4">
                {[
                  { l: "Total", v: asnStats.total, c: "#3B5249" },
                  { l: "Assigned", v: asnStats.assigned, c: "#D4A373" },
                  { l: "In Progress", v: asnStats.inProg, c: "#7D6E83" },
                  { l: "Submitted", v: asnStats.submitted, c: "#4E6FA0" },
                  { l: "Revision", v: asnStats.revision, c: "#B75D69" },
                  { l: "Completed", v: asnStats.completed, c: "#6B8E6B" },
                ].map(s => (
                  <div key={s.l} className="bg-[#FAF8F3] rounded-xl p-2 text-center border border-[#EAE7DE]">
                    <p className="text-[9px] text-[#59615D] uppercase tracking-wider">{s.l}</p>
                    <p className="font-heading text-xl font-semibold" style={{ color: s.c }}>{s.v}</p>
                  </div>
                ))}
              </div>
              {assignments.length === 0 ? (
                <div className="text-center py-8 text-[#59615D]">
                  <Rocket className="w-10 h-10 mx-auto text-[#D4A373] mb-2" />
                  <p className="text-sm">No assignments yet. Click "Assign Content".</p>
                </div>
              ) : (
                <div className="space-y-2" data-testid="assignment-list">{assignments.map(a => (
                  <div key={a.id} className="border border-[#E5E3DB] rounded-xl p-3 hover:bg-[#FAF8F3] transition" data-testid={`asn-${a.id}`}>
                    <div className="flex justify-between items-start gap-2 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="font-medium text-sm text-[#2C3531]">{a.title}</p>
                          <Badge variant="outline" className="text-[9px] capitalize">{a.content_type}</Badge>
                          <PlatformPill platform={a.platform} />
                          <Badge className={`text-[9px] border ${STATUS_STYLE(a.status)}`}>{a.status}</Badge>
                          {a.priority === 'high' && <Badge className="text-[9px] bg-rose-100 text-rose-800 border-rose-200">HIGH</Badge>}
                          {a.priority === 'urgent' && <Badge className="text-[9px] bg-rose-200 text-rose-900 border-rose-300">URGENT</Badge>}
                        </div>
                        <p className="text-[10px] text-[#59615D] mt-0.5">→ <span className="text-[#A66E4E] font-medium">{a.assigned_to_name}</span>{a.deadline && <> · <Clock3 className="w-2.5 h-2.5 inline" /> {a.deadline}</>}{a.revision_count > 0 && ` · Rev ${a.revision_count}`}</p>
                        {a.description && <p className="text-[10px] text-[#59615D] mt-1 line-clamp-2">{a.description}</p>}
                        {a.completion_link && <p className="text-[10px] text-blue-700 mt-1"><Link2 className="w-2.5 h-2.5 inline" /> <a href={a.completion_link} target="_blank" rel="noreferrer" className="underline">View Submission</a></p>}
                        {a.completion_notes && <p className="text-[10px] text-[#A66E4E] mt-0.5 italic">CD: "{a.completion_notes}"</p>}
                        {a.feedback && <p className="text-[10px] text-purple-700 mt-0.5">Feedback: "{a.feedback}"</p>}
                      </div>
                      <div className="flex flex-col gap-1 items-end">
                        {a.status === 'submitted' && <>
                          <Button size="sm" className="rounded-full text-[10px] h-7 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={async () => { try { await axios.put(`${API}/content-assignments/${a.id}`, { status: "completed", feedback: "Approved" }); toast.success("Approved"); fetchData(); } catch { toast.error("Failed"); } }} data-testid={`approve-${a.id}`}><CheckCircle2 className="w-3 h-3 mr-1" />Approve</Button>
                          <Button size="sm" variant="outline" className="rounded-full text-[10px] h-7 text-orange-600 border-orange-300 hover:bg-orange-50" onClick={async () => { const fb = window.prompt("Revision notes:"); if (fb) { try { await axios.put(`${API}/content-assignments/${a.id}`, { status: "revision", feedback: fb }); toast.success("Sent for revision"); fetchData(); } catch { toast.error("Failed"); } } }}>Revision</Button>
                        </>}
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-red-400 hover:bg-red-50" onClick={async () => { if (window.confirm("Delete?")) { await axios.delete(`${API}/content-assignments/${a.id}`); fetchData(); } }}><Trash2 className="w-3 h-3" /></Button>
                      </div>
                    </div>
                  </div>
                ))}</div>
              )}
            </div>
          </TabsContent>

          {/* INFLUENCER */}
          <TabsContent value="influencer">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                <div>
                  <h3 className="font-heading text-lg font-medium text-[#2C3531]">Influencer Outreach</h3>
                  <p className="text-[11px] text-[#59615D]">Track collaborations and conversion.</p>
                </div>
                <Button size="sm" className="rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white text-xs" onClick={() => setShowInf(true)} data-testid="add-influencer-btn"><Plus className="w-3.5 h-3.5 mr-1" />Add Influencer</Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
                {[
                  { l: "Total", v: influencerStats.total || 0, c: "#3B5249", i: Users },
                  { l: "Contacted", v: influencerStats.contacted || 0, c: "#A66E4E", i: Send },
                  { l: "Responded", v: influencerStats.responded || 0, c: "#7D6E83", i: TargetIcon },
                  { l: "Product Sent", v: influencerStats.product_sent || 0, c: "#B08968", i: Package },
                  { l: "Conversion %", v: influencerStats.total ? Math.round((influencerStats.converted || 0) / influencerStats.total * 100) + "%" : "0%", c: "#6B8E6B", i: TrendingUp },
                ].map((s, i) => (
                  <div key={i} className="bg-[#FAF8F3] rounded-xl p-3 border border-[#EAE7DE]">
                    <s.i className="w-3.5 h-3.5 mb-1" style={{ color: s.c }} />
                    <p className="font-heading text-xl font-semibold" style={{ color: s.c }}>{s.v}</p>
                    <p className="text-[10px] text-[#59615D] uppercase tracking-wider">{s.l}</p>
                  </div>
                ))}
              </div>
              {influencerEntries.length === 0 ? (
                <div className="text-center py-8 text-[#59615D]">
                  <Megaphone className="w-10 h-10 mx-auto text-[#D4A373] mb-2" />
                  <p className="text-sm">No outreach data yet</p>
                </div>
              ) : (
                <div className="space-y-2">{influencerEntries.slice(0, 30).map(e => (
                  <div key={e.id} className="border border-[#E5E3DB] rounded-xl p-3 flex justify-between items-center hover:bg-[#FAF8F3] transition">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#A66E4E] to-[#D4A373] flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                        {(e.influencer_name || "?").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="font-medium text-xs text-[#2C3531] truncate">{e.influencer_name}</p>
                          <PlatformPill platform={e.platform} />
                          <Badge variant="outline" className="text-[9px] capitalize">{e.category}</Badge>
                        </div>
                        <p className="text-[10px] text-[#59615D]">{e.followers} followers · {e.contact} {e.barter_type && <>· <span className="text-[#A66E4E]">{e.barter_type}</span></>}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 items-center flex-shrink-0">
                      <Select value={e.status} onValueChange={async (v) => { await axios.put(`${API}/influencer/outreach/${e.id}`, { status: v }); toast.success("Status updated"); fetchData(); }}>
                        <SelectTrigger className={`h-7 w-28 text-[9px] rounded-full border ${STATUS_STYLE(e.status)}`}><SelectValue /></SelectTrigger>
                        <SelectContent>{["pending", "contacted", "responded", "product_sent", "converted", "rejected"].map(s => <SelectItem key={s} value={s} className="text-xs capitalize">{s.replace('_', ' ')}</SelectItem>)}</SelectContent>
                      </Select>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500 hover:bg-red-50" onClick={async () => { if (window.confirm("Delete?")) { try { await axios.delete(`${API}/influencer/outreach/${e.id}`); toast.success("Deleted"); fetchData(); } catch (err) { toast.error(err.response?.data?.detail || "Delete failed"); } } }}><Trash2 className="w-3 h-3" /></Button>
                    </div>
                  </div>
                ))}</div>
              )}
            </div>
          </TabsContent>

          {/* TASKS */}
          <TabsContent value="tasks">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-heading text-lg font-medium text-[#2C3531]">Team Tasks</h3>
                  <p className="text-[11px] text-[#59615D]">Delegate work to Content Developers & In-House Telecallers.</p>
                </div>
                <Button size="sm" className="rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white text-xs" onClick={() => setShowAddTask(true)} data-testid="sm-add-task-btn"><Plus className="w-3.5 h-3.5 mr-1" />Assign Task</Button>
              </div>
              {tasks.length === 0 ? (
                <div className="text-center py-8 text-[#59615D]">
                  <ListChecks className="w-10 h-10 mx-auto text-[#D4A373] mb-2" />
                  <p className="text-sm">No tasks assigned yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">{tasks.map((t, i) => (
                  <div key={i} className="border border-[#E5E3DB] rounded-xl p-3 hover:bg-[#FAF8F3] transition">
                    <div className="flex items-start gap-2">
                      <AlertCircle className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${t.priority === 'high' ? 'text-rose-500' : t.priority === 'medium' ? 'text-amber-500' : 'text-emerald-500'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-xs text-[#2C3531]">{t.title}</p>
                        <p className="text-[10px] text-[#59615D] mt-0.5 line-clamp-2">{t.description}</p>
                        {t.assigned_to && <Badge variant="outline" className="text-[9px] mt-1">To: {t.assigned_to}</Badge>}
                      </div>
                      <Badge className={`text-[9px] border ${STATUS_STYLE(t.status)}`}>{t.status}</Badge>
                    </div>
                  </div>
                ))}</div>
              )}
            </div>
          </TabsContent>

          {/* MY SHEET */}
          <TabsContent value="mysheet"><DailyTaskSheet titleSuffix="Social Media Manager" /></TabsContent>
        </Tabs>
      </div>

      {/* PILLAR DIALOG */}
      <Dialog open={showPillar} onOpenChange={setShowPillar}>
        <DialogContent className="rounded-2xl"><DialogHeader><DialogTitle className="font-heading">New Content Pillar</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Pillar Title</Label><Input value={pillarForm.title} onChange={e => setPillarForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Product Education, Behind the Scenes" className="rounded-xl" data-testid="pillar-title-input" /></div>
            <div><Label className="text-xs">Description</Label><Textarea value={pillarForm.description} onChange={e => setPillarForm(f => ({ ...f, description: e.target.value }))} placeholder="What content falls under this pillar?" className="rounded-xl" /></div>
            <Button onClick={createPillar} className="w-full rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white">Create Pillar</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* SCRIPT DIALOG */}
      <Dialog open={showScript} onOpenChange={setShowScript}>
        <DialogContent className="rounded-2xl max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle className="font-heading">New Script / Content</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Content Pillar *</Label><Select value={scriptForm.pillar_id} onValueChange={v => setScriptForm(f => ({ ...f, pillar_id: v }))}><SelectTrigger className="rounded-xl"><SelectValue placeholder="Select pillar" /></SelectTrigger><SelectContent>{pillars.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent></Select></div>
            <div><Label className="text-xs">Title *</Label><Input value={scriptForm.title} onChange={e => setScriptForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Glow Serum Demo — Reel" className="rounded-xl" data-testid="script-title-input" /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Content Type *</Label>
                <Select value={scriptForm.content_type} onValueChange={v => setScriptForm(f => ({ ...f, content_type: v }))}>
                  <SelectTrigger className="rounded-xl" data-testid="script-content-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="reel">🎬 Reel (shoot → edit → post)</SelectItem>
                    <SelectItem value="video">📹 Long Video</SelectItem>
                    <SelectItem value="story">📸 Story (photo + caption)</SelectItem>
                    <SelectItem value="post">🖼 Static Post (design → post)</SelectItem>
                    <SelectItem value="carousel">🎠 Carousel (multiple designs)</SelectItem>
                    <SelectItem value="flyer">📰 Flyer / Poster (design only)</SelectItem>
                    <SelectItem value="ad">💰 Paid Ad (shoot + edit + design)</SelectItem>
                    <SelectItem value="blog">✍ Blog / Caption</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label className="text-xs">Platform</Label>
                <Select value={scriptForm.platform} onValueChange={v => setScriptForm(f => ({ ...f, platform: v }))}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>{["instagram", "facebook", "youtube", "tiktok", "linkedin", "twitter", "whatsapp", "blog"].map(p => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Priority</Label><Select value={scriptForm.priority} onValueChange={v => setScriptForm(f => ({ ...f, priority: v }))}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="P1">P1 • Urgent</SelectItem><SelectItem value="P2">P2 • Normal</SelectItem><SelectItem value="P3">P3 • Low</SelectItem></SelectContent></Select></div>
              <div><Label className="text-xs">Deadline</Label><Input type="date" value={scriptForm.deadline} onChange={e => setScriptForm(f => ({ ...f, deadline: e.target.value }))} className="rounded-xl" /></div>
            </div>
            <div><Label className="text-xs">Script / Brief</Label><Textarea value={scriptForm.script_text} onChange={e => setScriptForm(f => ({ ...f, script_text: e.target.value }))} placeholder="Full script, shot list, or detailed brief for the production team..." className="rounded-xl min-h-[120px]" data-testid="script-text-input" /></div>
            <div className="bg-[#FAF8F3] rounded-xl p-3 border border-[#EAE7DE] text-[10px] text-[#59615D] leading-relaxed">
              <p className="font-semibold text-[#3B5249] uppercase tracking-wider mb-1 text-[9px]">Production Steps (auto-enabled for {scriptForm.content_type})</p>
              {(() => {
                const STEP_MAP = { reel: ["Shoot","Edit","Post"], video: ["Shoot","Edit","Post"], story: ["Shoot","Design","Post"], post: ["Design","Post"], carousel: ["Design","Post"], flyer: ["Design","Post"], ad: ["Shoot","Edit","Design","Post"], blog: ["Write","Post"] };
                return (STEP_MAP[scriptForm.content_type] || STEP_MAP.reel).map((s, i, arr) => (
                  <span key={s}>{s}{i < arr.length - 1 ? " → " : ""}</span>
                ));
              })()}
            </div>
            <Button onClick={createScript} className="w-full rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white">Create Script</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ASSIGN SCRIPT DIALOG */}
      <Dialog open={showAssign} onOpenChange={setShowAssign}>
        <DialogContent className="rounded-2xl"><DialogHeader><DialogTitle className="font-heading">Assign: {selectedScript?.title}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs font-medium">Content Developer</Label><Select value={assignForm.content_developer_id} onValueChange={v => setAssignForm(f => ({ ...f, content_developer_id: v }))}><SelectTrigger className="rounded-xl"><SelectValue placeholder="Select content developer" /></SelectTrigger><SelectContent>{contentDevs.length === 0 ? <SelectItem value="none" disabled>No content developers</SelectItem> : contentDevs.map(d => <SelectItem key={d.id} value={d.id}>{d.name} ({d.email})</SelectItem>)}</SelectContent></Select></div>
            <p className="text-[10px] text-[#59615D]">This person will handle videography, editing, and design for this script.</p>
            <Button onClick={assignScript} className="w-full rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white">Assign</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* TASK DIALOG */}
      <Dialog open={showAddTask} onOpenChange={setShowAddTask}>
        <DialogContent className="rounded-2xl"><DialogHeader><DialogTitle className="font-heading">Assign Task</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Task Title</Label><Input value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Create thumbnail for launch" className="rounded-xl" /></div>
            <div><Label className="text-xs">Description</Label><Textarea value={taskForm.description} onChange={e => setTaskForm(f => ({ ...f, description: e.target.value }))} className="rounded-xl" /></div>
            <div><Label className="text-xs">Assign To</Label><Select value={taskForm.assigned_to} onValueChange={v => setTaskForm(f => ({ ...f, assigned_to: v }))}><SelectTrigger className="rounded-xl" data-testid="smm-task-assignee"><SelectValue placeholder="Select team member" /></SelectTrigger><SelectContent>
              {contentDevs.map(u => <SelectItem key={u.id} value={u.id}>{u.name} · Content Developer</SelectItem>)}
              {inhouseTcs.map(u => <SelectItem key={u.id} value={u.id}>{u.name} · Influencer Outreach</SelectItem>)}
            </SelectContent></Select></div>
            <div><Label className="text-xs">Priority</Label><Select value={taskForm.priority} onValueChange={v => setTaskForm(f => ({ ...f, priority: v }))}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="high">High</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="low">Low</SelectItem></SelectContent></Select></div>
            <Button onClick={createTask} className="w-full rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white">Create Task</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* CALENDAR DIALOG */}
      <Dialog open={showCal} onOpenChange={setShowCal}>
        <DialogContent className="rounded-2xl"><DialogHeader><DialogTitle className="font-heading">Schedule Post</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Title</Label><Input placeholder="Post title" value={calForm.title} onChange={e => setCalForm(f => ({ ...f, title: e.target.value }))} className="rounded-xl" data-testid="cal-title-input" /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Platform</Label><Select value={calForm.platform} onValueChange={v => setCalForm(f => ({ ...f, platform: v }))}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{["instagram", "facebook", "youtube", "tiktok", "linkedin", "twitter", "blog"].map(p => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent></Select></div>
              <div><Label className="text-xs">Type</Label><Select value={calForm.content_type} onValueChange={v => setCalForm(f => ({ ...f, content_type: v }))}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{["post", "reel", "story", "video", "blog", "ad"].map(p => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div><Label className="text-xs">Scheduled Date</Label><Input type="date" value={calForm.scheduled_date} onChange={e => setCalForm(f => ({ ...f, scheduled_date: e.target.value }))} className="rounded-xl" /></div>
            <div><Label className="text-xs">Notes</Label><Textarea placeholder="Notes / caption draft" value={calForm.notes} onChange={e => setCalForm(f => ({ ...f, notes: e.target.value }))} className="rounded-xl" /></div>
            <Button onClick={submitCal} className="w-full rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white" data-testid="cal-submit">Schedule</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ASSIGNMENT DIALOG */}
      <Dialog open={showAsn} onOpenChange={setShowAsn}>
        <DialogContent className="rounded-2xl max-h-[85vh] overflow-y-auto" data-testid="asn-dialog"><DialogHeader><DialogTitle className="font-heading">Assign Content to Developer</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Input placeholder="Title *" value={asnForm.title} onChange={e => setAsnForm(f => ({ ...f, title: e.target.value }))} className="rounded-xl" data-testid="asn-title-input" />
            <div className="grid grid-cols-2 gap-2">
              <Select value={asnForm.content_type} onValueChange={v => setAsnForm(f => ({ ...f, content_type: v }))}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{["reel", "post", "story", "video", "script", "design", "edit", "carousel", "ad", "other"].map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent></Select>
              <Select value={asnForm.platform} onValueChange={v => setAsnForm(f => ({ ...f, platform: v }))}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{["instagram", "facebook", "youtube", "tiktok", "linkedin", "whatsapp", "blog", "other"].map(p => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent></Select>
            </div>
            <Select value={asnForm.assigned_to} onValueChange={v => { const cd = contentDevs.find(x => x.id === v); setAsnForm(f => ({ ...f, assigned_to: v, assigned_to_name: cd?.name || "" })); }}><SelectTrigger className="rounded-xl" data-testid="asn-cd-select"><SelectValue placeholder="Select Content Developer *" /></SelectTrigger><SelectContent>{contentDevs.map(cd => <SelectItem key={cd.id} value={cd.id}>{cd.name}</SelectItem>)}</SelectContent></Select>
            <Textarea placeholder="Description / Brief" value={asnForm.description} onChange={e => setAsnForm(f => ({ ...f, description: e.target.value }))} className="rounded-xl" rows={2} />
            <Textarea placeholder="Script (full text)" value={asnForm.script} onChange={e => setAsnForm(f => ({ ...f, script: e.target.value }))} className="rounded-xl" rows={3} />
            <Input placeholder="Reference Links (comma separated)" value={asnForm.reference_links} onChange={e => setAsnForm(f => ({ ...f, reference_links: e.target.value }))} className="rounded-xl" />
            <div className="grid grid-cols-2 gap-2">
              <Select value={asnForm.priority} onValueChange={v => setAsnForm(f => ({ ...f, priority: v }))}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{["low", "medium", "high", "urgent"].map(p => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent></Select>
              <Input type="date" placeholder="Deadline" value={asnForm.deadline} onChange={e => setAsnForm(f => ({ ...f, deadline: e.target.value }))} className="rounded-xl" />
            </div>
            <Button onClick={submitAsn} className="w-full rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white" data-testid="asn-submit">Assign to Developer</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* INFLUENCER DIALOG */}
      <Dialog open={showInf} onOpenChange={setShowInf}>
        <DialogContent className="rounded-2xl"><DialogHeader><DialogTitle className="font-heading">Add Influencer</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Influencer Name *" value={infForm.influencer_name} onChange={e => setInfForm(f => ({ ...f, influencer_name: e.target.value }))} className="rounded-xl" data-testid="inf-name-input" />
            <Input placeholder="Contact (phone/email)" value={infForm.contact} onChange={e => setInfForm(f => ({ ...f, contact: e.target.value }))} className="rounded-xl" />
            <div className="grid grid-cols-2 gap-2">
              <Select value={infForm.platform} onValueChange={v => setInfForm(f => ({ ...f, platform: v }))}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{["instagram", "youtube", "facebook", "tiktok", "blog", "other"].map(p => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent></Select>
              <Input placeholder="Followers (e.g., 50k)" value={infForm.followers} onChange={e => setInfForm(f => ({ ...f, followers: e.target.value }))} className="rounded-xl" />
            </div>
            <Input placeholder="Category (beauty/fashion…)" value={infForm.category} onChange={e => setInfForm(f => ({ ...f, category: e.target.value }))} className="rounded-xl" />
            <Input placeholder="Barter type (free product / paid)" value={infForm.barter_type} onChange={e => setInfForm(f => ({ ...f, barter_type: e.target.value }))} className="rounded-xl" />
            <Button onClick={submitInf} className="w-full rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white" data-testid="inf-submit">Add</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
