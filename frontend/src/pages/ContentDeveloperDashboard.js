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
  LogOut, Loader2, Video, Film, Palette, Link as LinkIcon, Check,
  Sparkles, Upload, CheckCircle2, Clock3, CalendarDays, Camera, FileCheck2,
  ListChecks, Flame, ArrowRight, Inbox, Target as TargetIcon,
} from "lucide-react";
import RoleGuidelines from "../components/RoleGuidelines";
import AttendanceCheckIn from "../components/AttendanceCheckIn";
import NotificationBell from "../components/NotificationBell";

const API = "/api";

const PRIORITY_META = {
  P1: { cls: "bg-rose-50 text-rose-700 border-rose-200", label: "P1" },
  P2: { cls: "bg-amber-50 text-amber-700 border-amber-200", label: "P2" },
  P3: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "P3" },
};

const STATUS_STYLE = (s) => {
  if (s === "completed" || s === "approved" || s === "posted") return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (s === "submitted") return "bg-blue-100 text-blue-800 border-blue-200";
  if (s === "revision") return "bg-orange-100 text-orange-800 border-orange-200";
  if (s === "in_progress") return "bg-violet-100 text-violet-800 border-violet-200";
  return "bg-amber-100 text-amber-800 border-amber-200";
};

function StepPill({ label, status, icon: Icon, link, onClick, active, disabled }) {
  const done = status === "uploaded" || status === "posted";
  const na = status === "n/a" || disabled;
  const cls = na
    ? "bg-stone-100 border-stone-200 text-stone-400 opacity-60"
    : done
      ? "bg-emerald-50 border-emerald-300 text-emerald-800"
      : status === "assigned"
        ? "bg-amber-50 border-amber-300 text-amber-800"
        : "bg-stone-50 border-stone-200 text-stone-600";
  return (
    <div className={`rounded-xl p-2.5 text-center border ${cls} transition-all ${onClick && !done && !na ? "cursor-pointer hover:scale-[1.02]" : ""}`} onClick={onClick && !done && !na ? onClick : undefined}>
      <div className="flex items-center justify-center gap-1 mb-1">
        <Icon className="w-3.5 h-3.5" />
        {done && <CheckCircle2 className="w-3 h-3" />}
      </div>
      <p className="text-[10px] font-medium uppercase tracking-wider">{label}</p>
      <p className="text-[9px] opacity-80 capitalize">{na ? "n/a" : (status || "pending")}</p>
      {link && <a href={link} target="_blank" rel="noreferrer" className="text-[9px] underline block mt-0.5">View</a>}
    </div>
  );
}

const CONTENT_TYPE_META = {
  reel:     { label: "Reel",       icon: "🎬", steps: { video: true,  edit: true,  design: false, post: true } },
  video:    { label: "Video",      icon: "📹", steps: { video: true,  edit: true,  design: false, post: true } },
  story:    { label: "Story",      icon: "📸", steps: { video: true,  edit: false, design: true,  post: true } },
  post:     { label: "Static Post",icon: "🖼", steps: { video: false, edit: false, design: true,  post: true } },
  carousel: { label: "Carousel",   icon: "🎠", steps: { video: false, edit: false, design: true,  post: true } },
  flyer:    { label: "Flyer",      icon: "📰", steps: { video: false, edit: false, design: true,  post: true } },
  ad:       { label: "Ad",         icon: "💰", steps: { video: true,  edit: true,  design: true,  post: true } },
  blog:     { label: "Blog",       icon: "✍",  steps: { video: false, edit: false, design: false, post: true } },
};

export default function ContentDeveloperDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [tasks, setTasks] = useState([]);
  const [generalTasks, setGeneralTasks] = useState([]);
  const [shootPlans, setShootPlans] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showUpload, setShowUpload] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [uploadType, setUploadType] = useState("video");
  const [uploadLink, setUploadLink] = useState("");

  const [showShoot, setShowShoot] = useState(false);
  const [shootForm, setShootForm] = useState({ title: "", shoot_date: new Date().toISOString().slice(0, 10), location: "", deadline: "", notes: "" });

  const [updatingAsn, setUpdatingAsn] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: "in_progress", completion_link: "", completion_notes: "" });

  const fetchData = useCallback(async () => {
    try {
      const [ct, gt, sp, asn] = await Promise.all([
        axios.get(`${API}/content/my-tasks`).catch(() => ({ data: { tasks: [] } })),
        axios.get(`${API}/tasks`).catch(() => ({ data: { tasks: [] } })),
        axios.get(`${API}/shoot-plans`).catch(() => ({ data: { plans: [] } })),
        axios.get(`${API}/content-assignments`).catch(() => ({ data: { assignments: [] } })),
      ]);
      setTasks(ct.data.tasks || []);
      setGeneralTasks(gt.data.tasks || []);
      setShootPlans(sp.data.plans || []);
      setAssignments(asn.data.assignments || []);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);
  useEffect(() => { fetchData(); }, [fetchData]);

  const pending = useMemo(() => tasks.filter(t => t.status !== 'completed'), [tasks]);
  const completed = useMemo(() => tasks.filter(t => t.status === 'completed'), [tasks]);

  const activeAsn = useMemo(() => assignments.filter(a => a.status !== 'completed' && a.status !== 'approved'), [assignments]);
  const urgentAsn = useMemo(() => activeAsn.filter(a => a.priority === 'high' || a.priority === 'urgent' || a.status === 'revision'), [activeAsn]);

  const today = new Date().toISOString().slice(0, 10);
  const todaysShoots = shootPlans.filter(p => p.shoot_date === today && p.status !== 'completed' && p.status !== 'cancelled');
  const overdueShoots = shootPlans.filter(p => p.deadline && p.deadline < today && p.status !== 'completed' && p.status !== 'cancelled');

  const handleUpload = async () => {
    if (!selectedTask || !uploadLink) return toast.error("Enter a link");
    try {
      if (uploadType === "submit_post") {
        await axios.post(`${API}/content/scripts/${selectedTask.id}/submit-post`, { post_link: uploadLink, notes: "" });
        toast.success("Submitted to SMM for approval");
      } else {
        const updates = {};
        if (uploadType === "video") { updates.video_link = uploadLink; updates.video_status = "uploaded"; }
        else if (uploadType === "edit") { updates.edited_link = uploadLink; updates.edit_status = "uploaded"; }
        else if (uploadType === "design") { updates.design_link = uploadLink; updates.design_status = "uploaded"; }
        else if (uploadType === "post") { updates.post_link = uploadLink; updates.post_status = "posted"; updates.status = "completed"; }
        await axios.put(`${API}/content/scripts/${selectedTask.id}`, updates);
        toast.success("Updated!");
      }
      setShowUpload(false); setUploadLink(""); fetchData();
    } catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  };

  const submitAsn = async () => {
    try {
      await axios.put(`${API}/content-assignments/${updatingAsn.id}`, updateForm);
      toast.success("Updated — SMM notified");
      setUpdatingAsn(null); fetchData();
    } catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  };

  const submitShoot = async () => {
    if (!shootForm.title) return toast.error("Title required");
    try {
      await axios.post(`${API}/shoot-plans`, shootForm);
      toast.success("Shoot plan added");
      setShowShoot(false);
      setShootForm({ title: "", shoot_date: new Date().toISOString().slice(0, 10), location: "", deadline: "", notes: "" });
      fetchData();
    } catch { toast.error("Failed"); }
  };

  const logout = () => { localStorage.clear(); navigate("/login"); };
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#F9F8F6]"><Loader2 className="w-8 h-8 animate-spin text-[#3B5249]" /></div>;

  return (
    <div className="min-h-screen bg-[#F9F8F6]" data-testid="content-developer-dashboard">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-[#F9F8F6]/85 border-b border-[#E5E3DB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-xl font-medium text-[#2C3531]">Celesta <span className="text-[#3B5249] font-semibold">Glow</span></h1>
            <p className="text-xs text-[#59615D] uppercase tracking-[0.15em]">Content Developer · {user.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <AttendanceCheckIn />
            <Button variant="outline" onClick={logout} className="rounded-full border-[#E5E3DB] text-sm"><LogOut className="w-4 h-4 mr-1" />Logout</Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5">
        {/* Hero */}
        <div className="mb-5 rounded-3xl overflow-hidden border border-[#E5E3DB] bg-gradient-to-br from-[#A66E4E] via-[#B08968] to-[#8A5A3B] text-white px-6 py-5 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center flex-shrink-0">
            <Camera className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-heading text-lg leading-tight">Shoot · Edit · Design · Publish</p>
            <p className="text-xs text-white/85">{activeAsn.length} active assignment(s){urgentAsn.length > 0 && <> · <span className="font-semibold">{urgentAsn.length} need urgent attention</span></>}{todaysShoots.length > 0 && <> · 📅 {todaysShoots.length} shoot(s) today</>}</p>
          </div>
          {urgentAsn.length > 0 && (
            <Badge className="bg-rose-500/90 border-rose-300 text-white text-[10px] animate-pulse"><Flame className="w-3 h-3 mr-1" />{urgentAsn.length} URGENT</Badge>
          )}
        </div>

        <RoleGuidelines role="content_developer" />

        {/* Quick stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-5">
          {[
            { l: "Pending", v: pending.length, i: Clock3, c: "#D4A373" },
            { l: "Completed", v: completed.length, i: CheckCircle2, c: "#6B8E6B" },
            { l: "Videos Shot", v: tasks.filter(t => t.video_status === 'uploaded').length, i: Video, c: "#3B5249" },
            { l: "Edits Done", v: tasks.filter(t => t.edit_status === 'uploaded').length, i: Film, c: "#7D6E83" },
            { l: "Designs", v: tasks.filter(t => t.design_status === 'uploaded').length, i: Palette, c: "#A66E4E" },
            { l: "Assignments", v: activeAsn.length, i: Inbox, c: "#B08968" },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-2xl border border-[#E5E3DB] p-3 hover:shadow-md transition">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2" style={{ backgroundColor: `${s.c}18` }}>
                <s.i className="w-4 h-4" style={{ color: s.c }} />
              </div>
              <p className="font-heading text-xl font-semibold text-[#2C3531]">{s.v}</p>
              <p className="text-[10px] text-[#59615D] uppercase tracking-wider">{s.l}</p>
            </div>
          ))}
        </div>

        {/* Overdue banner */}
        {overdueShoots.length > 0 && (
          <div className="mb-4 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-600" />
            <p className="text-xs text-rose-800"><span className="font-semibold">{overdueShoots.length} overdue shoot{overdueShoots.length > 1 ? 's' : ''}</span> — check the Shoot Plans tab.</p>
          </div>
        )}

        <Tabs defaultValue="assignments" className="space-y-4">
          <TabsList className="bg-white border border-[#E5E3DB] rounded-full p-1 h-auto flex-wrap gap-0.5">
            {[
              { v: "assignments", l: `Inbox (${activeAsn.length})`, i: Inbox, "data-testid": "cd-tab-assignments" },
              { v: "scripts", l: `Scripts (${pending.length})`, i: Film, "data-testid": "cd-tab-scripts" },
              { v: "completed", l: `Completed (${completed.length})`, i: CheckCircle2, "data-testid": "cd-tab-completed" },
              { v: "shoots", l: `Shoots (${shootPlans.length})`, i: Camera, "data-testid": "cd-tab-shoots" },
              { v: "general", l: "Team Tasks", i: ListChecks, "data-testid": "cd-tab-general" },
              { v: "mysheet", l: "My Sheet", i: TargetIcon, "data-testid": "cd-tab-mysheet" },
            ].map(t => (
              <TabsTrigger key={t.v} value={t.v} data-testid={t["data-testid"]} className="rounded-full text-[11px] data-[state=active]:bg-[#3B5249] data-[state=active]:text-white px-3 py-1.5 flex items-center gap-1.5">
                <t.i className="w-3.5 h-3.5" /> {t.l}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* ASSIGNMENTS INBOX */}
          <TabsContent value="assignments">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <div className="mb-3">
                <h3 className="font-heading text-lg font-medium text-[#2C3531]">Inbox from Social Media Manager</h3>
                <p className="text-[11px] text-[#59615D]">New briefs, scripts and references land here. Update status as you go — SMM is auto-notified.</p>
              </div>
              {activeAsn.length === 0 ? (
                <div className="text-center py-10 text-[#59615D]">
                  <Inbox className="w-10 h-10 mx-auto text-[#D4A373] mb-2" />
                  <p className="text-sm">All caught up! No pending assignments.</p>
                </div>
              ) : (
                <div className="space-y-2">{activeAsn.map(a => (
                  <div key={a.id} className="border border-[#E5E3DB] rounded-xl p-3 hover:bg-[#FAF8F3] transition" data-testid={`my-asn-${a.id}`}>
                    <div className="flex justify-between items-start gap-2 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="font-medium text-sm text-[#2C3531]">{a.title}</p>
                          <Badge variant="outline" className="text-[9px] capitalize">{a.content_type}</Badge>
                          <Badge variant="outline" className="text-[9px] capitalize">{a.platform}</Badge>
                          <Badge className={`text-[9px] border ${STATUS_STYLE(a.status)}`}>{a.status.replace('_', ' ')}</Badge>
                          {a.priority === 'high' && <Badge className="text-[9px] bg-rose-100 text-rose-800 border-rose-200"><Flame className="w-2.5 h-2.5 mr-0.5" />HIGH</Badge>}
                          {a.priority === 'urgent' && <Badge className="text-[9px] bg-rose-200 text-rose-900 border-rose-300"><Flame className="w-2.5 h-2.5 mr-0.5" />URGENT</Badge>}
                        </div>
                        <p className="text-[10px] text-[#59615D] mt-0.5">From: <span className="text-[#A66E4E] font-medium">{a.assigned_by_name || 'SMM'}</span>{a.deadline && <> · <Clock3 className="w-2.5 h-2.5 inline" /> {a.deadline}</>}{a.revision_count > 0 && ` · Revision ${a.revision_count}`}</p>
                        {a.description && <p className="text-[10px] text-[#59615D] mt-1 line-clamp-2">{a.description}</p>}
                        {a.script && <details className="mt-1"><summary className="text-[10px] text-[#3B5249] cursor-pointer underline">View Script</summary><pre className="text-[10px] mt-1 bg-[#F9F8F6] p-2 rounded whitespace-pre-wrap border border-[#E5E3DB]">{a.script}</pre></details>}
                        {a.reference_links && <p className="text-[10px] text-blue-700 mt-1 break-all"><LinkIcon className="w-2.5 h-2.5 inline" /> {a.reference_links}</p>}
                        {a.feedback && <p className="text-[10px] text-orange-700 mt-1 bg-orange-50 p-1.5 rounded border border-orange-200">⚠ Feedback: "{a.feedback}"</p>}
                        {a.completion_link && <p className="text-[10px] text-emerald-700 mt-0.5"><Check className="w-2.5 h-2.5 inline" /> Submitted: <a href={a.completion_link} target="_blank" rel="noreferrer" className="underline">{a.completion_link.slice(0, 40)}…</a></p>}
                      </div>
                      <Button size="sm" className="rounded-full text-[10px] h-8 bg-[#3B5249] hover:bg-[#2F4338] text-white" onClick={() => { setUpdatingAsn(a); setUpdateForm({ status: a.status === 'assigned' ? 'in_progress' : a.status, completion_link: a.completion_link || "", completion_notes: a.completion_notes || "" }); }} data-testid={`update-asn-${a.id}`}>
                        <Upload className="w-3 h-3 mr-1" />Submit / Update
                      </Button>
                    </div>
                  </div>
                ))}</div>
              )}
            </div>
          </TabsContent>

          {/* SCRIPTS (from old pipeline) */}
          <TabsContent value="scripts">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <h3 className="font-heading text-lg font-medium text-[#2C3531] mb-1">Active Scripts — Production Tracker</h3>
              <p className="text-[11px] text-[#59615D] mb-3">Workflow steps adapt to content type. Posts need SMM approval before going live (unless SMM posts directly).</p>
              {pending.length === 0 ? (
                <div className="text-center py-10 text-[#59615D]">
                  <Film className="w-10 h-10 mx-auto text-[#D4A373] mb-2" />
                  <p className="text-sm">No active scripts.</p>
                </div>
              ) : (
                <div className="space-y-3">{pending.map(t => {
                  const pr = PRIORITY_META[t.priority] || PRIORITY_META.P2;
                  const ct = t.content_type || "reel";
                  const ctMeta = CONTENT_TYPE_META[ct] || CONTENT_TYPE_META.reel;
                  const steps = t.steps || ctMeta.steps;
                  const awaiting = t.post_approval_status === 'pending';
                  const rejected = t.post_approval_status === 'rejected';
                  return (
                    <div key={t.id} className={`bg-white rounded-2xl border p-4 transition ${awaiting ? 'border-blue-300 bg-blue-50/40' : rejected ? 'border-rose-300 bg-rose-50/40' : 'border-[#E5E3DB] hover:shadow-sm'}`}>
                      <div className="flex justify-between items-start mb-3 gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-heading font-medium text-[#2C3531]">{t.title}</p>
                            <Badge className={`text-[9px] border ${pr.cls}`}>{pr.label}</Badge>
                            <Badge variant="outline" className="text-[9px] capitalize bg-[#3B5249]/5">{ctMeta.icon} {ctMeta.label}</Badge>
                            {t.platform && <Badge variant="outline" className="text-[9px] capitalize">{t.platform}</Badge>}
                            {awaiting && <Badge className="text-[9px] bg-blue-100 text-blue-800 border-blue-200">✋ Awaiting SMM Approval</Badge>}
                            {rejected && <Badge className="text-[9px] bg-rose-100 text-rose-800 border-rose-200">⚠ Revision needed</Badge>}
                            {t.deadline && <Badge variant="outline" className="text-[9px]"><Clock3 className="w-2.5 h-2.5 mr-0.5" />{t.deadline}</Badge>}
                          </div>
                          {t.pillar_title && <p className="text-[10px] text-[#A66E4E]">{t.pillar_title}</p>}
                          {t.script_text && <p className="text-xs text-[#59615D] mt-1 line-clamp-3">{t.script_text}</p>}
                          {rejected && t.post_feedback && <p className="text-[10px] text-rose-700 mt-1 bg-rose-50 border border-rose-200 rounded p-1.5">SMM feedback: "{t.post_feedback}"</p>}
                        </div>
                      </div>
                      <div className={`grid gap-2 mb-3`} style={{ gridTemplateColumns: `repeat(${[steps.video, steps.edit, steps.design, steps.post].filter(Boolean).length || 1}, minmax(0, 1fr))` }}>
                        {steps.video  && <StepPill label="Shoot"  status={t.video_status}  icon={Video}  link={t.video_link} />}
                        {steps.edit   && <StepPill label="Edit"   status={t.edit_status}   icon={Film}   link={t.edited_link} />}
                        {steps.design && <StepPill label="Design" status={t.design_status} icon={Palette} link={t.design_link} />}
                        {steps.post   && <StepPill label="Post"   status={t.post_status}   icon={Check}  link={t.post_link} />}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {steps.video  && t.video_status !== 'uploaded' && <Button size="sm" className="rounded-full text-[10px] bg-[#3B5249] hover:bg-[#2F4338] text-white h-7" onClick={() => { setSelectedTask(t); setUploadType("video"); setUploadLink(""); setShowUpload(true); }}><Video className="w-3 h-3 mr-1" />Upload Raw</Button>}
                        {steps.edit   && t.edit_status   !== 'uploaded' && <Button size="sm" className="rounded-full text-[10px] bg-[#7D6E83] hover:bg-[#6A5D70] text-white h-7" onClick={() => { setSelectedTask(t); setUploadType("edit"); setUploadLink(""); setShowUpload(true); }}><Film className="w-3 h-3 mr-1" />Upload Edit</Button>}
                        {steps.design && t.design_status !== 'uploaded' && <Button size="sm" variant="outline" className="rounded-full text-[10px] h-7 border-[#A66E4E] text-[#A66E4E] hover:bg-[#A66E4E]/5" onClick={() => { setSelectedTask(t); setUploadType("design"); setUploadLink(""); setShowUpload(true); }}><Palette className="w-3 h-3 mr-1" />Upload Design</Button>}
                        {steps.post && !awaiting && t.post_status !== 'posted' && <Button size="sm" className="rounded-full text-[10px] bg-blue-600 hover:bg-blue-700 text-white h-7" onClick={() => { setSelectedTask(t); setUploadType("submit_post"); setUploadLink(t.post_link || ""); setShowUpload(true); }}><Upload className="w-3 h-3 mr-1" />{rejected ? "Resubmit Post" : "Submit for Approval"}</Button>}
                        {awaiting && <Badge className="bg-blue-100 text-blue-800 text-[10px]">Waiting for SMM…</Badge>}
                      </div>
                    </div>
                  );
                })}</div>
              )}
            </div>
          </TabsContent>

          {/* COMPLETED */}
          <TabsContent value="completed">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <h3 className="font-heading text-lg font-medium text-[#2C3531] mb-3">Completed Work — Portfolio</h3>
              {completed.length === 0 ? (
                <div className="text-center py-10 text-[#59615D]">
                  <FileCheck2 className="w-10 h-10 mx-auto text-[#D4A373] mb-2" />
                  <p className="text-sm">No completed scripts yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">{completed.map(t => (
                  <div key={t.id} className="bg-gradient-to-br from-emerald-50 to-[#FAF8F3] rounded-xl border border-emerald-200 p-3 flex justify-between items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" /><p className="font-medium text-sm text-[#2C3531] truncate">{t.title}</p></div>
                      {t.pillar_title && <p className="text-[10px] text-[#A66E4E] ml-5">{t.pillar_title}</p>}
                    </div>
                    <div className="flex gap-1 items-center flex-shrink-0">
                      {t.post_link && <a href={t.post_link} target="_blank" rel="noreferrer" className="text-xs text-emerald-700 hover:underline"><LinkIcon className="w-3 h-3 inline" />Post</a>}
                      <Badge className="bg-emerald-100 text-emerald-800 text-[9px]">LIVE</Badge>
                    </div>
                  </div>
                ))}</div>
              )}
            </div>
          </TabsContent>

          {/* SHOOT PLANS */}
          <TabsContent value="shoots">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
                <div>
                  <h3 className="font-heading text-lg font-medium text-[#2C3531]">Shoot Plans & Deadlines</h3>
                  <p className="text-[11px] text-[#59615D]">Schedule shoots, track locations, hit deadlines.</p>
                </div>
                <Button size="sm" className="rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white text-xs" onClick={() => setShowShoot(true)} data-testid="add-shoot-btn"><CalendarDays className="w-3.5 h-3.5 mr-1" />New Shoot Plan</Button>
              </div>
              {shootPlans.length === 0 ? (
                <div className="text-center py-10 text-[#59615D]">
                  <Camera className="w-10 h-10 mx-auto text-[#D4A373] mb-2" />
                  <p className="text-sm">No shoot plans yet</p>
                </div>
              ) : (
                <div className="space-y-2">{shootPlans.map(p => {
                  const isOverdue = p.deadline && p.deadline < today && p.status !== 'completed' && p.status !== 'cancelled';
                  const isToday = p.shoot_date === today && p.status !== 'completed' && p.status !== 'cancelled';
                  return (
                    <div key={p.id} className={`border rounded-xl p-3 flex justify-between items-center transition ${isOverdue ? 'border-rose-300 bg-rose-50/50' : isToday ? 'border-amber-300 bg-amber-50/50' : 'border-[#E5E3DB] hover:bg-[#FAF8F3]'}`} data-testid={`shoot-${p.id}`}>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isOverdue ? 'bg-rose-100' : isToday ? 'bg-amber-100' : 'bg-[#3B5249]/10'}`}>
                          <Camera className={`w-4 h-4 ${isOverdue ? 'text-rose-700' : isToday ? 'text-amber-700' : 'text-[#3B5249]'}`} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="font-medium text-sm text-[#2C3531] truncate">{p.title}</p>
                            <Badge className={`text-[9px] border ${STATUS_STYLE(p.status)}`}>{p.status?.replace('_', ' ')}</Badge>
                            {isToday && <Badge className="text-[9px] bg-amber-100 text-amber-800 border-amber-200">TODAY</Badge>}
                            {isOverdue && <Badge className="text-[9px] bg-rose-100 text-rose-800 border-rose-200"><Flame className="w-2.5 h-2.5 mr-0.5" />OVERDUE</Badge>}
                          </div>
                          <p className="text-[10px] text-[#59615D]">📅 {p.shoot_date}{p.location && <> · 📍 {p.location}</>}{p.deadline && <> · ⏰ Due {p.deadline}</>}</p>
                          {p.notes && <p className="text-[9px] text-[#A66E4E] mt-0.5">{p.notes}</p>}
                        </div>
                      </div>
                      <Select value={p.status} onValueChange={async (v) => { await axios.put(`${API}/shoot-plans/${p.id}`, { status: v }); fetchData(); }}>
                        <SelectTrigger className={`h-7 w-28 text-[9px] rounded-full border ${STATUS_STYLE(p.status)}`}><SelectValue /></SelectTrigger>
                        <SelectContent>{["scheduled", "in_progress", "completed", "cancelled"].map(s => <SelectItem key={s} value={s} className="text-xs">{s.replace('_', ' ')}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  );
                })}</div>
              )}
            </div>
          </TabsContent>

          {/* GENERAL */}
          <TabsContent value="general">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5">
              <h3 className="font-heading text-lg font-medium text-[#2C3531] mb-3">Team Tasks</h3>
              {generalTasks.length === 0 ? (
                <div className="text-center py-10 text-[#59615D]">
                  <ListChecks className="w-10 h-10 mx-auto text-[#D4A373] mb-2" />
                  <p className="text-sm">No team tasks</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">{generalTasks.map(t => (
                  <div key={t.id} className="border border-[#E5E3DB] rounded-xl p-3 hover:bg-[#FAF8F3] transition">
                    <p className="font-medium text-xs text-[#2C3531]">{t.title}</p>
                    <p className="text-[10px] text-[#59615D] mt-0.5 line-clamp-2">{t.description || t.content}</p>
                    <Badge className={`text-[9px] mt-1 border ${STATUS_STYLE(t.status)}`}>{t.status}</Badge>
                  </div>
                ))}</div>
              )}
            </div>
          </TabsContent>

          {/* MY SHEET */}
          <TabsContent value="mysheet"><DailyTaskSheet titleSuffix="Content Developer" /></TabsContent>
        </Tabs>
      </div>

      {/* UPLOAD DIALOG */}
      <Dialog open={showUpload} onOpenChange={setShowUpload}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle className="font-heading">{uploadType === "video" ? "Upload Raw Video" : uploadType === "edit" ? "Upload Edited Video" : uploadType === "design" ? "Upload Design" : uploadType === "submit_post" ? "Submit Post for SMM Approval" : "Upload Post Link"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="bg-[#FAF8F3] rounded-xl p-3 border border-[#EAE7DE]">
              <p className="text-[10px] text-[#59615D] uppercase tracking-wider mb-1">Script</p>
              <p className="text-sm font-medium text-[#2C3531]">{selectedTask?.title}</p>
            </div>
            <div>
              <Label className="text-xs">{uploadType === "post" || uploadType === "submit_post" ? "Live Post URL" : "Google Drive / Public Link"}</Label>
              <div className="relative">
                <LinkIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#59615D]" />
                <Input value={uploadLink} onChange={e => setUploadLink(e.target.value)} placeholder="https://..." className="rounded-xl pl-9" />
              </div>
            </div>
            {uploadType === "submit_post" && <p className="text-[10px] text-[#A66E4E] flex items-center gap-1 bg-amber-50 border border-amber-200 rounded p-2"><Sparkles className="w-3 h-3" />SMM will review and either approve (post goes LIVE) or request revision.</p>}
            <Button onClick={handleUpload} className="w-full rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white">
              <Upload className="w-3.5 h-3.5 mr-1" />{uploadType === "submit_post" ? "Submit for Approval" : "Upload"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* SHOOT PLAN DIALOG */}
      <Dialog open={showShoot} onOpenChange={setShowShoot}>
        <DialogContent className="rounded-2xl"><DialogHeader><DialogTitle className="font-heading">New Shoot Plan</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Title *</Label><Input placeholder="e.g. Product hero shots — Glow Serum" value={shootForm.title} onChange={e => setShootForm(f => ({ ...f, title: e.target.value }))} className="rounded-xl" data-testid="shoot-title-input" /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Shoot Date</Label><Input type="date" value={shootForm.shoot_date} onChange={e => setShootForm(f => ({ ...f, shoot_date: e.target.value }))} className="rounded-xl" /></div>
              <div><Label className="text-xs">Deadline</Label><Input type="date" value={shootForm.deadline} onChange={e => setShootForm(f => ({ ...f, deadline: e.target.value }))} className="rounded-xl" /></div>
            </div>
            <div><Label className="text-xs">Location</Label><Input placeholder="Studio / location" value={shootForm.location} onChange={e => setShootForm(f => ({ ...f, location: e.target.value }))} className="rounded-xl" /></div>
            <div><Label className="text-xs">Notes</Label><Textarea placeholder="Equipment list / notes" value={shootForm.notes} onChange={e => setShootForm(f => ({ ...f, notes: e.target.value }))} className="rounded-xl" /></div>
            <Button onClick={submitShoot} className="w-full rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white" data-testid="shoot-submit">Save Shoot Plan</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* UPDATE ASSIGNMENT DIALOG */}
      <Dialog open={!!updatingAsn} onOpenChange={(o) => !o && setUpdatingAsn(null)}>
        <DialogContent className="rounded-2xl" data-testid="update-asn-dialog">
          <DialogHeader><DialogTitle className="font-heading flex items-center gap-2"><ArrowRight className="w-4 h-4 text-[#3B5249]" />Update: {updatingAsn?.title}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Status</Label>
              <Select value={updateForm.status} onValueChange={v => setUpdateForm(f => ({ ...f, status: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_progress">In Progress — working on it</SelectItem>
                  <SelectItem value="submitted">Submitted — ready for review</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Completion Link (Drive / YouTube / file)</Label>
              <div className="relative">
                <LinkIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#59615D]" />
                <Input value={updateForm.completion_link} onChange={e => setUpdateForm(f => ({ ...f, completion_link: e.target.value }))} className="rounded-xl pl-9" placeholder="https://..." data-testid="update-link-input" />
              </div>
            </div>
            <div><Label className="text-xs">Notes / Comments to SMM</Label><Textarea value={updateForm.completion_notes} onChange={e => setUpdateForm(f => ({ ...f, completion_notes: e.target.value }))} className="rounded-xl" placeholder="Anything SMM should know?" /></div>
            <p className="text-[10px] text-[#A66E4E] flex items-center gap-1"><Sparkles className="w-3 h-3" />SMM will receive a notification with your update</p>
            <Button onClick={submitAsn} className="w-full rounded-full bg-[#3B5249] hover:bg-[#2F4338] text-white" data-testid="update-asn-submit">
              <Upload className="w-3.5 h-3.5 mr-1" />Submit Update
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
