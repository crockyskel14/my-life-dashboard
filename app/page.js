 "use client";

import React, { useState, useEffect, useMemo } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Calendar,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Trash2,
  LogOut,
  Sparkles,
  Upload,
  Briefcase,
  GraduationCap,
  Users,
  Wallet,
  Gift,
  BookOpen,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  FileText,
  RefreshCw,
  Lock,
  Mail,
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

function formatLocalDate(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function daysBetween(targetStr, todayStr) {
  if (!targetStr) return null;
  const t = new Date(targetStr + "T00:00:00");
  const n = new Date(todayStr + "T00:00:00");
  return Math.round((t - n) / (1000 * 60 * 60 * 24));
}

function nextBirthdayDays(birthDateStr, todayStr) {
  if (!birthDateStr) return null;
  const now = new Date(todayStr + "T00:00:00");
  const parts = birthDateStr.split("-");
  if (parts.length < 3) return null;
  let next = new Date(now.getFullYear(), Number(parts[1]) - 1, Number(parts[2]));
  if (next < now) {
    next = new Date(now.getFullYear() + 1, Number(parts[1]) - 1, Number(parts[2]));
  }
  return Math.round((next - now) / (1000 * 60 * 60 * 24));
}

function mapCalSourceToCategory(source = "") {
  const s = source.toLowerCase();
  if (s.includes("uitm") || s.includes("study")) return "study";
  if (s.includes("risda") || s.includes("kerja")) return "kerja";
  return "personal";
}

const MONTHS_MY = [
  "Januari",
  "Februari",
  "Mac",
  "April",
  "Mei",
  "Jun",
  "Julai",
  "Ogos",
  "September",
  "Oktober",
  "November",
  "Disember",
];

function parseMalayTextLocally(rawText, todayStr) {
  const lines = rawText
    .split(/\n|;/)
    .map((l) => l.trim())
    .filter(Boolean);

  const baseDate = new Date(todayStr + "T00:00:00");

  return lines.map((line) => {
    const lower = line.toLowerCase();
    let category = "personal";
    let catMatched = false;

    if (
      /risda|laporan|surat|mesyuarat|pegawai|pejabat|fail|minit|audit|staf|kerja|taklimat/.test(
        lower
      )
    ) {
      category = "kerja";
      catMatched = true;
    } else if (
      /uitm|assignment|kuiz|quiz|test|exam|subjek|kuliah|kelas|pensyarah|lecturer|assessment|sem/.test(
        lower
      )
    ) {
      category = "study";
      catMatched = true;
    } else if (
      /family|keluarga|anak|isteri|bil|dapur|klinik|rumah|kereta|birthday|sekolah|belanja|janji temu/.test(
        lower
      )
    ) {
      category = "personal";
      catMatched = true;
    }

    let sub_type = "jadual";
    if (category === "kerja") {
      sub_type = /akan datang|minggu depan|bulan depan/.test(lower)
        ? "upcoming"
        : "pending";
    } else if (category === "study") {
      sub_type = /kuiz|quiz|test|exam|final/.test(lower) ? "exam" : "assessment";
    }

    let due_date = "";
    if (/\bhari ini\b|\bharini\b/.test(lower)) {
      due_date = todayStr;
    } else if (/\besok\b/.test(lower)) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() + 1);
      due_date = formatLocalDate(d);
    } else if (/\blusa\b/.test(lower)) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() + 2);
      due_date = formatLocalDate(d);
    } else {
      const slashMatch = lower.match(/\b(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?\b/);
      if (slashMatch) {
        const dd = String(slashMatch[1]).padStart(2, "0");
        const mm = String(slashMatch[2]).padStart(2, "0");
        const yyyy = slashMatch[3]
          ? slashMatch[3].length === 2
            ? "20" + slashMatch[3]
            : slashMatch[3]
          : String(baseDate.getFullYear());
        due_date = `${yyyy}-${mm}-${dd}`;
      } else {
        const monthMap = {
          jan: "01", januari: "01",
          feb: "02", februari: "02",
          mac: "03", mar: "03",
          apr: "04", april: "04",
          mei: "05", may: "05",
          jun: "06",
          jul: "07", julai: "07",
          ogo: "08", ogos: "08", aug: "08",
          sep: "09", september: "09",
          okt: "10", oktober: "10", oct: "10",
          nov: "11", november: "11",
          dis: "12", disember: "12", dec: "12",
        };
        const mRegex =
          /\b(\d{1,2})\s+(januari|jan|februari|feb|mac|mar|april|apr|mei|may|jun|julai|jul|ogos|ogo|aug|september|sep|oktober|okt|oct|november|nov|disember|dis|dec)\b/;
        const mMatch = lower.match(mRegex);
        if (mMatch) {
          const dd = String(mMatch[1]).padStart(2, "0");
          const mm = monthMap[mMatch[2]];
          due_date = `${baseDate.getFullYear()}-${mm}-${dd}`;
        } else {
          const daysMap = {
            ahad: 0, isnin: 1, selasa: 2, rabu: 3, khamis: 4, jumaat: 5, sabtu: 6,
          };
          for (const [dayName, idx] of Object.entries(daysMap)) {
            if (new RegExp(`\\b${dayName}\\b`).test(lower)) {
              const d = new Date(baseDate);
              const diff = (idx + 7 - d.getDay()) % 7 || 7;
              d.setDate(d.getDate() + diff);
              due_date = formatLocalDate(d);
              break;
            }
          }
        }
      }
    }

    const priority = /segera|urgent|penting|wajib/.test(lower) ? "Tinggi" : "Sederhana";
    const codeMatch = line.match(/\b([A-Z]{3}\d{3})\b/);

    return {
      title: line.replace(/^\-\s*/, ""),
      category,
      sub_type,
      due_date,
      priority,
      ref_no: "",
      subject_code: codeMatch ? codeMatch[1] : "",
      needs_review: !catMatched || !due_date,
    };
  });
}

export default function MyLifeDashboard() {
  const [todayStr, setTodayStr] = useState("2026-12-16");
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState("overview");
  const [loadingData, setLoadingData] = useState(false);

  // Data States
  const [settings, setSettings] = useState({
    payday_date: "",
    payday_amount: 0,
    current_semester: "Semester 4",
  });
  const [tasks, setTasks] = useState([]);
  const [commitments, setCommitments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [birthdays, setBirthdays] = useState([]);
  const [subjects, setSubjects] = useState([]);

  // Google Calendar Sync States
  const [calEvents, setCalEvents] = useState([]);
  const [calLoading, setCalLoading] = useState(false);
  const [calNotice, setCalNotice] = useState("");

  // Calendar States
  const [viewMonth, setViewMonth] = useState(() => {
    const n = new Date();
    return { year: n.getFullYear(), month: n.getMonth() };
  });
  const [selectedDate, setSelectedDate] = useState("");
  const [calFilter, setCalFilter] = useState("all");
  const [agendaMode, setAgendaMode] = useState("month"); // month | day

  // Quick forms inside tabs
  const [editPayday, setEditPayday] = useState(false);
  const [paydayForm, setPaydayForm] = useState({ date: "", amount: "" });
  const [commForm, setCommForm] = useState({ title: "", amount: "", due_day: "1" });
  const [expForm, setExpForm] = useState({ title: "", amount: "", date: "" });
  const [bdayForm, setBdayForm] = useState({ person_name: "", birth_date: "", notes: "" });
  const [subjForm, setSubjForm] = useState({ code: "", name: "", lecturer: "" });

  // Universal Add Task Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addMode, setAddMode] = useState("manual"); // manual | ai_text | ai_image
  const [manualForm, setManualForm] = useState({
    title: "",
    category: "personal",
    sub_type: "jadual",
    due_date: "",
    priority: "Sederhana",
    ref_no: "",
    subject_code: "",
  });
  const [aiText, setAiText] = useState("");
  const [aiDrafts, setAiDrafts] = useState([]);
  const [aiScanning, setAiScanning] = useState(false);
  const [aiNotice, setAiNotice] = useState("");

  useEffect(() => {
    const t = formatLocalDate(new Date());
    setTodayStr(t);
    setSelectedDate(t);
    setExpForm((p) => ({ ...p, date: t }));
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setAuthLoading(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session?.user) {
      fetchAllData();
    }
  }, [session]);

  async function fetchCalendarEvents() {
    setCalLoading(true);
    setCalNotice("");
    try {
      const res = await fetch("/api/calendar-sync");
      const json = await res.json();
      if (Array.isArray(json.events)) {
        const mapped = json.events.map((ev) => ({
          ...ev,
          date: String(ev.start || "").slice(0, 10),
          time: String(ev.start || "").includes("T")
            ? String(ev.start).slice(11, 16)
            : "",
          category: mapCalSourceToCategory(ev.source),
        }));
        setCalEvents(mapped);
      }
      if (json.warning) setCalNotice(json.warning);
      else if (json.error) setCalNotice(json.error);
    } catch {
      setCalNotice("Gagal memuatkan Google Calendar.");
    }
    setCalLoading(false);
  }

  async function fetchAllData() {
    if (!supabase || !session?.user) return;
    setLoadingData(true);
    fetchCalendarEvents();

    const [setRes, taskRes, commRes, expRes, bdayRes, subjRes] = await Promise.all([
      supabase.from("user_settings").select("*").maybeSingle(),
      supabase.from("tasks").select("*").order("due_date", { ascending: true }),
      supabase.from("commitments").select("*").order("due_day", { ascending: true }),
      supabase.from("expenses").select("*").order("expense_date", { ascending: false }),
      supabase.from("birthdays").select("*").order("birth_date", { ascending: true }),
      supabase.from("subjects").select("*").order("code", { ascending: true }),
    ]);

    if (setRes.data) {
      setSettings({
        payday_date: setRes.data.payday_date || "",
        payday_amount: Number(setRes.data.payday_amount || 0),
        current_semester: setRes.data.current_semester || "Semester 4",
      });
      setPaydayForm({
        date: setRes.data.payday_date || "",
        amount: String(setRes.data.payday_amount || ""),
      });
    }
    if (taskRes.data) setTasks(taskRes.data);
    if (commRes.data) setCommitments(commRes.data);
    if (expRes.data) setExpenses(expRes.data);
    if (bdayRes.data) setBirthdays(bdayRes.data);
    if (subjRes.data) setSubjects(subjRes.data);
    setLoadingData(false);
  }

  async function handleLogin(e) {
    e.preventDefault();
    if (!supabase) return;
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError("E-mel atau kata laluan tidak tepat. Sila semak semula.");
    }
  }

  async function handleLogout() {
    if (!supabase) return;
    await supabase.auth.signOut();
  }

  // Settings handlers
  async function saveSettings(newPartial) {
    if (!supabase || !session?.user) return;
    const merged = { ...settings, ...newPartial };
    setSettings(merged);
    await supabase.from("user_settings").upsert(
      {
        user_id: session.user.id,
        payday_date: merged.payday_date || null,
        payday_amount: Number(merged.payday_amount || 0),
        current_semester: merged.current_semester || "Semester 4",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    setEditPayday(false);
  }

  // Tasks CRUD
  async function addSingleTask(e) {
    e.preventDefault();
    if (!manualForm.title.trim() || !supabase || !session?.user) return;
    const payload = {
      user_id: session.user.id,
      title: manualForm.title.trim(),
      category: manualForm.category,
      sub_type: manualForm.sub_type,
      due_date: manualForm.due_date || null,
      priority: manualForm.priority,
      status: "pending",
      ref_no: manualForm.ref_no || null,
      subject_code: manualForm.subject_code || null,
    };
    const { data } = await supabase.from("tasks").insert([payload]).select();
    if (data) setTasks((prev) => [...prev, ...data]);
    setManualForm({
      title: "",
      category: "personal",
      sub_type: "jadual",
      due_date: selectedDate || "",
      priority: "Sederhana",
      ref_no: "",
      subject_code: "",
    });
    setShowAddModal(false);
  }

  async function toggleTaskStatus(task) {
    if (!supabase) return;
    let nextStatus = task.status === "completed" ? "pending" : "completed";
    if (task.category === "study" && task.sub_type === "assessment") {
      nextStatus =
        task.status === "pending"
          ? "in_progress"
          : task.status === "in_progress"
          ? "completed"
          : "pending";
    }
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );
    await supabase.from("tasks").update({ status: nextStatus }).eq("id", task.id);
  }

  async function changeKerjaSubType(task, newSubType) {
    if (!supabase) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, sub_type: newSubType } : t))
    );
    await supabase.from("tasks").update({ sub_type: newSubType }).eq("id", task.id);
  }

  async function deleteTask(id) {
    if (!supabase) return;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    await supabase.from("tasks").delete().eq("id", id);
  }

  // Commitments CRUD
  async function addCommitment(e) {
    e.preventDefault();
    if (!commForm.title.trim() || !supabase || !session?.user) return;
    const { data } = await supabase
      .from("commitments")
      .insert([
        {
          user_id: session.user.id,
          title: commForm.title.trim(),
          amount: Number(commForm.amount || 0),
          due_day: Number(commForm.due_day || 1),
          is_paid: false,
        },
      ])
      .select();
    if (data) setCommitments((prev) => [...prev, ...data]);
    setCommForm({ title: "", amount: "", due_day: "1" });
  }

  async function toggleCommitment(c) {
    if (!supabase) return;
    const next = !c.is_paid;
    setCommitments((prev) =>
      prev.map((item) => (item.id === c.id ? { ...item, is_paid: next } : item))
    );
    await supabase.from("commitments").update({ is_paid: next }).eq("id", c.id);
  }

  async function deleteCommitment(id) {
    if (!supabase) return;
    setCommitments((prev) => prev.filter((c) => c.id !== id));
    await supabase.from("commitments").delete().eq("id", id);
  }

  // Expenses CRUD
  async function addExpense(e) {
    e.preventDefault();
    if (!expForm.title.trim() || !supabase || !session?.user) return;
    const { data } = await supabase
      .from("expenses")
      .insert([
        {
          user_id: session.user.id,
          title: expForm.title.trim(),
          amount: Number(expForm.amount || 0),
          expense_date: expForm.date || todayStr,
        },
      ])
      .select();
    if (data) setExpenses((prev) => [...data, ...prev]);
    setExpForm({ title: "", amount: "", date: todayStr });
  }

  async function deleteExpense(id) {
    if (!supabase) return;
    setExpenses((prev) => prev.filter((x) => x.id !== id));
    await supabase.from("expenses").delete().eq("id", id);
  }

  // Birthdays CRUD
  async function addBirthday(e) {
    e.preventDefault();
    if (!bdayForm.person_name.trim() || !bdayForm.birth_date || !supabase || !session?.user)
      return;
    const { data } = await supabase
      .from("birthdays")
      .insert([
        {
          user_id: session.user.id,
          person_name: bdayForm.person_name.trim(),
          birth_date: bdayForm.birth_date,
          notes: bdayForm.notes || null,
        },
      ])
      .select();
    if (data) setBirthdays((prev) => [...prev, ...data]);
    setBdayForm({ person_name: "", birth_date: "", notes: "" });
  }

  async function deleteBirthday(id) {
    if (!supabase) return;
    setBirthdays((prev) => prev.filter((b) => b.id !== id));
    await supabase.from("birthdays").delete().eq("id", id);
  }

  // Subjects CRUD
  async function addSubject(e) {
    e.preventDefault();
    if (!subjForm.code.trim() || !subjForm.name.trim() || !supabase || !session?.user) return;
    const { data } = await supabase
      .from("subjects")
      .insert([
        {
          user_id: session.user.id,
          code: subjForm.code.trim().toUpperCase(),
          name: subjForm.name.trim(),
          semester: settings.current_semester,
          lecturer: subjForm.lecturer || null,
        },
      ])
      .select();
    if (data) setSubjects((prev) => [...prev, ...data]);
    setSubjForm({ code: "", name: "", lecturer: "" });
  }

  async function deleteSubject(id) {
    if (!supabase) return;
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    await supabase.from("subjects").delete().eq("id", id);
  }

  // AI Scan Handlers
  async function runAiTextScan() {
    if (!aiText.trim()) return;
    setAiScanning(true);
    setAiNotice("");
    try {
      const res = await fetch("/api/ai-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: aiText, today: todayStr }),
      });
      const json = await res.json();
      if (json.tasks && json.tasks.length > 0) {
        setAiDrafts(json.tasks);
      } else {
        setAiDrafts(parseMalayTextLocally(aiText, todayStr));
      }
    } catch {
      setAiDrafts(parseMalayTextLocally(aiText, todayStr));
    }
    setAiScanning(false);
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiScanning(true);
    setAiNotice("");

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Full = String(reader.result || "");
      const base64Data = base64Full.split(",")[1] || "";
      try {
        const res = await fetch("/api/ai-scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: base64Data,
            mimeType: file.type,
            today: todayStr,
          }),
        });
        const json = await res.json();
        if (json.fallback) {
          setAiNotice(
            "Untuk baca gambar/screenshot sebenar, tambah GEMINI_API_KEY percuma (Google AI Studio) di Vercel Environment Variables nanti. Buat masa ini, kau boleh guna tab AI Ayat Biasa atau Isi Manual."
          );
        } else if (json.tasks) {
          setAiDrafts(json.tasks);
        }
      } catch {
        setAiNotice("Gagal membaca gambar. Sila cuba semula.");
      }
      setAiScanning(false);
    };
    reader.readAsDataURL(file);
  }

  async function confirmSaveAiDrafts() {
    if (!aiDrafts.length || !supabase || !session?.user) return;
    const rows = aiDrafts.map((d) => ({
      user_id: session.user.id,
      title: d.title,
      category: d.category || "personal",
      sub_type: d.sub_type || "jadual",
      due_date: d.due_date || null,
      priority: d.priority || "Sederhana",
      status: "pending",
      ref_no: d.ref_no || null,
      subject_code: d.subject_code || null,
    }));
    const { data } = await supabase.from("tasks").insert(rows).select();
    if (data) setTasks((prev) => [...prev, ...data]);
    setAiDrafts([]);
    setAiText("");
    setShowAddModal(false);
  }

  // Computed metrics
  const paydayCountdown = daysBetween(settings.payday_date, todayStr);
  const totalCommitment = commitments.reduce((s, c) => s + Number(c.amount || 0), 0);
  const paidCommitmentCount = commitments.filter((c) => c.is_paid).length;
  const currentMonthPrefix = todayStr.slice(0, 7);
  const monthlyExpenseTotal = expenses
    .filter((x) => (x.expense_date || "").startsWith(currentMonthPrefix))
    .reduce((s, x) => s + Number(x.amount || 0), 0);

  const kerjaPending = tasks.filter(
    (t) => t.category === "kerja" && t.sub_type === "pending" && t.status !== "completed"
  );
  const upcomingExams = tasks
    .filter(
      (t) =>
        t.category === "study" &&
        t.sub_type === "exam" &&
        t.status !== "completed" &&
        t.due_date
    )
    .sort((a, b) => a.due_date.localeCompare(b.due_date));

  // Calendar Grid calculation
  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewMonth.year, viewMonth.month, 1).getDay();
    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${viewMonth.year}-${String(viewMonth.month + 1).padStart(
        2,
        "0"
      )}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, dateStr });
    }
    return cells;
  }, [viewMonth]);

  // Missing Env Vars check
  if (!supabase) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h1 className="text-lg font-bold text-slate-900 mb-2">
            Sambungan Supabase Belum Ditetapkan
          </h1>
          <p className="text-sm text-slate-600 mb-4">
            Sila masukkan dua Environment Variables berikut di dalam tetapan projek Vercel kau:
          </p>
          <div className="bg-slate-900 text-slate-100 text-xs rounded-xl p-4 font-mono space-y-1">
            <div>NEXT_PUBLIC_SUPABASE_URL</div>
            <div>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</div>
          </div>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">
        Memuatkan My Life Dashboard...
      </div>
    );
  }

  // Login Screen
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
          <div className="mb-6 text-center">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 mb-3">
              Personal · RISDA · UiTM
            </span>
            <h1 className="text-2xl font-bold text-slate-900">MY LIFE DASHBOARD</h1>
            <p className="text-sm text-slate-500 mt-1">
              Log masuk menggunakan akaun peribadi kau
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                E-mel Pengguna
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kata Laluan
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition"
            >
              Log Masuk Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Agenda filtering (Month vs Day)
  const viewMonthPrefix = `${viewMonth.year}-${String(viewMonth.month + 1).padStart(2, "0")}`;
  const viewMonthOnly = String(viewMonth.month + 1).padStart(2, "0");

  const selectedTasks = tasks
    .filter((t) => {
      const matchDate =
        agendaMode === "month"
          ? (t.due_date || "").startsWith(viewMonthPrefix)
          : t.due_date === selectedDate;
      return matchDate && (calFilter === "all" || t.category === calFilter);
    })
    .sort((a, b) => (a.due_date || "").localeCompare(b.due_date || ""));

  const selectedCalEvents = calEvents
    .filter((ev) => {
      const matchDate =
        agendaMode === "month"
          ? (ev.date || "").startsWith(viewMonthPrefix)
          : ev.date === selectedDate;
      return matchDate && (calFilter === "all" || ev.category === calFilter);
    })
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""));

  const selectedBirthdays = birthdays.filter((b) => {
    if (!b.birth_date) return false;
    return agendaMode === "month"
      ? b.birth_date.slice(5, 7) === viewMonthOnly
      : b.birth_date.slice(5) === selectedDate.slice(5);
  });

  const showPaydayInAgenda =
    settings.payday_date &&
    (agendaMode === "month"
      ? settings.payday_date.startsWith(viewMonthPrefix)
      : settings.payday_date === selectedDate);

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              MY LIFE DASHBOARD
            </h1>
            <p className="text-xs text-slate-500">
              Personal (Family) · Kerja (RISDA) · Study (UiTM)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setManualForm((p) => ({ ...p, due_date: selectedDate || todayStr }));
                setShowAddModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah</span>
            </button>
            <button
              onClick={fetchAllData}
              title="Segarkan Data & Google Calendar"
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingData || calLoading ? "animate-spin" : ""}`}
              />
            </button>
            <button
              onClick={handleLogout}
              title="Log Keluar"
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Desktop Navigation Tabs */}
        <div className="hidden md:flex max-w-6xl mx-auto px-4 gap-2 pb-2">
          {[
            { id: "overview", label: "Overview & Kalendar", color: "bg-slate-900 text-white" },
            { id: "personal", label: "Personal (Family)", color: "bg-blue-600 text-white" },
            { id: "kerja", label: "Kerja (RISDA)", color: "bg-emerald-600 text-white" },
            { id: "study", label: "Study (UiTM)", color: "bg-purple-600 text-white" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition ${
                activeTab === tab.id
                  ? tab.color
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-6">
        {/* ================= OVERVIEW & MASTER CALENDAR ================= */}
        {activeTab === "overview" && (
          <>
            {/* 4 Quick Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div
                onClick={() => setActiveTab("personal")}
                className="cursor-pointer bg-white p-4 rounded-2xl border border-slate-200 hover:border-blue-300 transition"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-blue-600">Tarikh Gaji</span>
                  <Wallet className="w-4 h-4 text-blue-500" />
                </div>
                <div className="text-lg font-bold text-slate-900">
                  {paydayCountdown !== null
                    ? paydayCountdown === 0
                      ? "Hari Ini!"
                      : paydayCountdown > 0
                      ? `${paydayCountdown} hari lagi`
                      : "Perlu kemas kini"
                    : "Belum set"}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Belanja bulan ini: RM {monthlyExpenseTotal.toFixed(2)}
                </div>
              </div>

              <div
                onClick={() => setActiveTab("personal")}
                className="cursor-pointer bg-white p-4 rounded-2xl border border-slate-200 hover:border-blue-300 transition"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-blue-600">Commitment</span>
                  <Users className="w-4 h-4 text-blue-500" />
                </div>
                <div className="text-lg font-bold text-slate-900">
                  {paidCommitmentCount} / {commitments.length} Selesai
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Jumlah: RM {totalCommitment.toFixed(2)}
                </div>
              </div>

              <div
                onClick={() => setActiveTab("kerja")}
                className="cursor-pointer bg-white p-4 rounded-2xl border border-slate-200 hover:border-emerald-300 transition"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-emerald-600">Kerja RISDA</span>
                  <Briefcase className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-lg font-bold text-slate-900">
                  {kerjaPending.length} Pending
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Klik untuk urus tugasan pejabat
                </div>
              </div>

              <div
                onClick={() => setActiveTab("study")}
                className="cursor-pointer bg-white p-4 rounded-2xl border border-slate-200 hover:border-purple-300 transition"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-purple-600">
                    UiTM ({settings.current_semester})
                  </span>
                  <GraduationCap className="w-4 h-4 text-purple-500" />
                </div>
                <div className="text-lg font-bold text-slate-900">
                  {upcomingExams.length > 0
                    ? `${daysBetween(upcomingExams[0].due_date, todayStr)} hari ke Exam`
                    : `${
                        tasks.filter(
                          (t) => t.category === "study" && t.status !== "completed"
                        ).length
                      } Tugasan`}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {subjects.filter((s) => s.semester === settings.current_semester).length} subjek aktif
                </div>
              </div>
            </div>

            {/* Master Calendar + Selected Date Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Calendar Box */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setViewMonth((p) =>
                          p.month === 0
                            ? { year: p.year - 1, month: 11 }
                            : { year: p.year, month: p.month - 1 }
                        )
                      }
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <h2 className="text-base font-bold text-slate-900 min-w-[140px] text-center">
                      {MONTHS_MY[viewMonth.month]} {viewMonth.year}
                    </h2>
                    <button
                      onClick={() =>
                        setViewMonth((p) =>
                          p.month === 11
                            ? { year: p.year + 1, month: 0 }
                            : { year: p.year, month: p.month + 1 }
                        )
                      }
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Category Filter */}
                  <div className="flex items-center gap-1 text-xs">
                    {[
                      { id: "all", label: "Semua", cls: "bg-slate-900 text-white" },
                      { id: "personal", label: "Family", cls: "bg-blue-600 text-white" },
                      { id: "kerja", label: "RISDA", cls: "bg-emerald-600 text-white" },
                      { id: "study", label: "UiTM", cls: "bg-purple-600 text-white" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setCalFilter(f.id)}
                        className={`px-2.5 py-1 rounded-lg font-medium ${
                          calFilter === f.id ? f.cls : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Google Calendar Sync Status Bar */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 mb-3 px-1">
                  <span>
                    {calLoading
                      ? "Menyegerakkan Google Calendar..."
                      : calNotice
                      ? calNotice
                      : `Google Calendar aktif · ${calEvents.length} acara dimuatkan`}
                  </span>
                  <button
                    onClick={fetchCalendarEvents}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Sync semula
                  </button>
                </div>

                {/* Days Header */}
                <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400 mb-2">
                  {["Ahd", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"].map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-1.5">
                  {calendarDays.map((cell, idx) => {
                    if (!cell) return <div key={`empty-${idx}`} className="h-14" />;
                    const dayTasks = tasks.filter(
                      (t) =>
                        t.due_date === cell.dateStr &&
                        (calFilter === "all" || t.category === calFilter)
                    );
                    const dayCalEvents = calEvents.filter(
                      (ev) =>
                        ev.date === cell.dateStr &&
                        (calFilter === "all" || ev.category === calFilter)
                    );

                    const hasPersonal =
                      dayTasks.some((t) => t.category === "personal") ||
                      dayCalEvents.some((ev) => ev.category === "personal");
                    const hasKerja =
                      dayTasks.some((t) => t.category === "kerja") ||
                      dayCalEvents.some((ev) => ev.category === "kerja");
                    const hasStudy =
                      dayTasks.some((t) => t.category === "study") ||
                      dayCalEvents.some((ev) => ev.category === "study");

                    const isPayday = settings.payday_date === cell.dateStr;
                    const hasBday = birthdays.some(
                      (b) => b.birth_date && b.birth_date.slice(5) === cell.dateStr.slice(5)
                    );
                    const hasExam = dayTasks.some(
                      (t) => t.category === "study" && t.sub_type === "exam"
                    );

                    const isSelected = selectedDate === cell.dateStr;
                    const isToday = todayStr === cell.dateStr;

                    return (
                      <button
                        key={cell.dateStr}
                        onClick={() => setSelectedDate(cell.dateStr)}
                        className={`h-14 sm:h-16 rounded-xl p-1.5 flex flex-col justify-between items-start border text-left transition ${
                          isSelected
                            ? "border-slate-900 bg-slate-900 text-white"
                            : isToday
                            ? "border-blue-400 bg-blue-50/50 text-slate-900"
                            : "border-slate-100 hover:border-slate-300 bg-white text-slate-800"
                        }`}
                      >
                        <div className="w-full flex items-center justify-between">
                          <span className="text-xs font-bold">{cell.day}</span>
                          <div className="flex items-center gap-0.5">
                            {isPayday && (
                              <span className="text-[9px] px-1 rounded bg-amber-400 text-slate-950 font-bold">
                                RM
                              </span>
                            )}
                            {hasExam && (
                              <span className="text-[9px] px-1 rounded bg-purple-500 text-white font-bold">
                                EX
                              </span>
                            )}
                            {hasBday && <span className="text-[10px]">🎂</span>}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {hasPersonal && (
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                          )}
                          {hasKerja && (
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          )}
                          {hasStudy && (
                            <span className="w-2 h-2 rounded-full bg-purple-500" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Date / Monthly Agenda Panel */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <div>
                      <span className="text-xs text-slate-400 font-medium">
                        {agendaMode === "month"
                          ? "Agenda Penuh Bulan Ini"
                          : "Agenda Tarikh Dipilih"}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        {agendaMode === "month"
                          ? `${MONTHS_MY[viewMonth.month]} ${viewMonth.year}`
                          : selectedDate}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          setAgendaMode(agendaMode === "month" ? "day" : "month")
                        }
                        className="text-[11px] font-semibold px-2 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                      >
                        {agendaMode === "month" ? "1 Hari" : "Sebulan"}
                      </button>
                      <button
                        onClick={() => {
                          setManualForm((p) => ({ ...p, due_date: selectedDate }));
                          setShowAddModal(true);
                        }}
                        className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                      >
                        + Tambah
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {showPaydayInAgenda && (
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                        💰 Hari Gaji Masuk ({settings.payday_date}) · RM{" "}
                        {Number(settings.payday_amount).toFixed(2)}
                      </div>
                    )}

                    {selectedBirthdays.map((b) => (
                      <div
                        key={b.id}
                        className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-900"
                      >
                        🎂 Hari Jadi: {b.person_name} ({b.birth_date})
                      </div>
                    ))}

                    {selectedTasks.length === 0 &&
                      selectedCalEvents.length === 0 &&
                      selectedBirthdays.length === 0 &&
                      !showPaydayInAgenda && (
                        <p className="text-xs text-slate-400 py-8 text-center">
                          Tiada tugasan atau acara dijadualkan untuk tempoh ini.
                        </p>
                      )}

                    {/* Acara dari Google Calendar */}
                    {selectedCalEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3 rounded-xl border border-slate-200/80 bg-white flex items-start gap-2.5"
                      >
                        <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-slate-800">
                            {ev.title}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                ev.category === "study"
                                  ? "bg-purple-100 text-purple-700"
                                  : ev.category === "kerja"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-blue-100 text-blue-700"
                              }`}
                            >
                              Google · {ev.source}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-500">
                              {ev.date}
                            </span>
                            {ev.time && (
                              <span className="text-[10px] text-slate-500 inline-flex items-center gap-0.5">
                                <Clock className="w-3 h-3" /> {ev.time}
                              </span>
                            )}
                          </div>
                          {ev.location && (
                            <div className="text-[10px] text-slate-400 mt-1 truncate">
                              📍 {ev.location}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Tugasan dari Dashboard (Supabase) */}
                    {selectedTasks.map((t) => (
                      <div
                        key={t.id}
                        className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-start justify-between gap-2"
                      >
                        <button
                          onClick={() => toggleTaskStatus(t)}
                          className="mt-0.5 text-slate-500 hover:text-slate-900"
                        >
                          {t.status === "completed" ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Circle className="w-4 h-4" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div
                            className={`text-xs font-semibold ${
                              t.status === "completed"
                                ? "line-through text-slate-400"
                                : "text-slate-800"
                            }`}
                          >
                            {t.title}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                t.category === "personal"
                                  ? "bg-blue-100 text-blue-700"
                                  : t.category === "kerja"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-purple-100 text-purple-700"
                              }`}
                            >
                              {t.category === "personal"
                                ? "Family"
                                : t.category === "kerja"
                                ? "RISDA"
                                : "UiTM"}
                            </span>
                            {t.due_date && (
                              <span className="text-[10px] font-semibold text-slate-500">
                                {t.due_date}
                              </span>
                            )}
                            {t.ref_no && (
                              <span className="text-[10px] text-slate-500">
                                Fail: {t.ref_no}
                              </span>
                            )}
                            {t.subject_code && (
                              <span className="text-[10px] text-purple-700 font-medium">
                                {t.subject_code}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => deleteTask(t.id)}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ================= TAB 1: PERSONAL (FAMILY) ================= */}
        {activeTab === "personal" && (
          <div className="space-y-6">
            {/* Payday Banner */}
            <div className="bg-blue-600 text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-100 font-semibold">
                  Tarikh Gaji Seterusnya
                </span>
                <div className="text-2xl font-bold mt-0.5">
                  {settings.payday_date || "Belum ditetapkan"}{" "}
                  {paydayCountdown !== null && paydayCountdown >= 0 && (
                    <span className="text-sm font-normal text-blue-100">
                      ({paydayCountdown === 0 ? "Hari ini!" : `${paydayCountdown} hari lagi`})
                    </span>
                  )}
                </div>
                <div className="text-xs text-blue-100 mt-1">
                  Anggaran Gaji: RM {Number(settings.payday_amount || 0).toFixed(2)}
                </div>
              </div>
              <button
                onClick={() => setEditPayday(!editPayday)}
                className="px-3.5 py-2 rounded-xl bg-white text-blue-700 text-xs font-bold"
              >
                Kemas Kini Gaji
              </button>
            </div>

            {editPayday && (
              <div className="bg-white p-4 rounded-2xl border border-blue-200 flex flex-wrap items-end gap-3">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Tarikh Gaji</label>
                  <input
                    type="date"
                    value={paydayForm.date}
                    onChange={(e) => setPaydayForm({ ...paydayForm, date: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Amaun (RM)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={paydayForm.amount}
                    onChange={(e) => setPaydayForm({ ...paydayForm, amount: e.target.value })}
                    placeholder="3500"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <button
                  onClick={() =>
                    saveSettings({
                      payday_date: paydayForm.date,
                      payday_amount: paydayForm.amount,
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                >
                  Simpan
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Monthly Commitment */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Monthly Commitment (RM {totalCommitment.toFixed(2)})
                </h3>
                <form onSubmit={addCommitment} className="flex flex-wrap gap-2 mb-4">
                  <input
                    type="text"
                    placeholder="Contoh: Rumah / Bil Unifi"
                    value={commForm.title}
                    onChange={(e) => setCommForm({ ...commForm, title: e.target.value })}
                    className="flex-1 min-w-[130px] px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="RM"
                    value={commForm.amount}
                    onChange={(e) => setCommForm({ ...commForm, amount: e.target.value })}
                    className="w-24 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                  >
                    + Tambah
                  </button>
                </form>

                <div className="space-y-2">
                  {commitments.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => toggleCommitment(c)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            c.is_paid
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {c.is_paid ? "Dah Bayar" : "Belum"}
                        </button>
                        <span className="text-xs font-semibold text-slate-800">
                          {c.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-700">
                          RM {Number(c.amount).toFixed(2)}
                        </span>
                        <button
                          onClick={() => deleteCommitment(c.id)}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Perbelanjaan Harian */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Perbelanjaan Bulan Ini (RM {monthlyExpenseTotal.toFixed(2)})
                </h3>
                <form onSubmit={addExpense} className="flex flex-wrap gap-2 mb-4">
                  <input
                    type="text"
                    placeholder="Barang dapur / minyak"
                    value={expForm.title}
                    onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                    className="flex-1 min-w-[120px] px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="RM"
                    value={expForm.amount}
                    onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                    className="w-24 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="date"
                    value={expForm.date}
                    onChange={(e) => setExpForm({ ...expForm, date: e.target.value })}
                    className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                  >
                    Rekod
                  </button>
                </form>

                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {expenses.slice(0, 15).map((x) => (
                    <div
                      key={x.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-800">{x.title}</div>
                        <div className="text-[10px] text-slate-400">{x.expense_date}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">
                          RM {Number(x.amount).toFixed(2)}
                        </span>
                        <button
                          onClick={() => deleteExpense(x.id)}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Jadual Keluarga */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-slate-900">Jadual & Urusan Keluarga</h3>
                  <button
                    onClick={() => {
                      setManualForm((p) => ({
                        ...p,
                        category: "personal",
                        sub_type: "jadual",
                      }));
                      setShowAddModal(true);
                    }}
                    className="text-xs font-semibold text-blue-600"
                  >
                    + Tambah Jadual
                  </button>
                </div>
                <div className="space-y-2">
                  {tasks
                    .filter((t) => t.category === "personal")
                    .map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50"
                      >
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleTaskStatus(t)}>
                            {t.status === "completed" ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400" />
                            )}
                          </button>
                          <div>
                            <div
                              className={`text-xs font-semibold ${
                                t.status === "completed"
                                  ? "line-through text-slate-400"
                                  : "text-slate-800"
                              }`}
                            >
                              {t.title}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {t.due_date || "Tiada tarikh"}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteTask(t.id)}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                </div>
              </div>

              {/* Birthday & Anniversary */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  🎂 Birthday & Tarikh Penting Keluarga
                </h3>
                <form onSubmit={addBirthday} className="flex flex-wrap gap-2 mb-4">
                  <input
                    type="text"
                    placeholder="Nama ahli keluarga"
                    value={bdayForm.person_name}
                    onChange={(e) =>
                      setBdayForm({ ...bdayForm, person_name: e.target.value })
                    }
                    className="flex-1 min-w-[120px] px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="date"
                    value={bdayForm.birth_date}
                    onChange={(e) =>
                      setBdayForm({ ...bdayForm, birth_date: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                  >
                    Simpan
                  </button>
                </form>

                <div className="space-y-2">
                  {birthdays.map((b) => {
                    const left = nextBirthdayDays(b.birth_date, todayStr);
                    return (
                      <div
                        key={b.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-800">
                            {b.person_name}
                          </div>
                          <div className="text-[10px] text-slate-400">{b.birth_date}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          {left !== null && (
                            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                              {left === 0 ? "Hari ini!" : `${left} hari lagi`}
                            </span>
                          )}
                          <button
                            onClick={() => deleteBirthday(b.id)}
                            className="text-slate-400 hover:text-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: KERJA (RISDA) ================= */}
        {activeTab === "kerja" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-emerald-600 text-white p-5 rounded-2xl">
              <div>
                <h2 className="text-lg font-bold">Pengurusan Kerja RISDA</h2>
                <p className="text-xs text-emerald-100">
                  Kerja Pending · Kerja Akan Datang · Tugas-Tugas Lain
                </p>
              </div>
              <button
                onClick={() => {
                  setManualForm((p) => ({
                    ...p,
                    category: "kerja",
                    sub_type: "pending",
                  }));
                  setShowAddModal(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-white text-emerald-700 text-xs font-bold"
              >
                + Tugasan RISDA
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {[
                { id: "pending", title: "Kerja-Kerja Pending" },
                { id: "upcoming", title: "Kerja-Kerja Akan Datang" },
                { id: "other", title: "Tugas-Tugas Lain" },
              ].map((col) => {
                const list = tasks.filter(
                  (t) => t.category === "kerja" && (t.sub_type || "pending") === col.id
                );
                return (
                  <div
                    key={col.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">{col.title}</h3>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                        {list.length}
                      </span>
                    </div>

                    {list.length === 0 && (
                      <p className="text-xs text-slate-400 py-6 text-center">
                        Tiada rekod dalam bahagian ini.
                      </p>
                    )}

                    {list.map((t) => (
                      <div
                        key={t.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            onClick={() => toggleTaskStatus(t)}
                            className="mt-0.5"
                          >
                            {t.status === "completed" ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400" />
                            )}
                          </button>
                          <div className="flex-1">
                            <div
                              className={`text-xs font-semibold ${
                                t.status === "completed"
                                  ? "line-through text-slate-400"
                                  : "text-slate-900"
                              }`}
                            >
                              {t.title}
                            </div>
                            {t.ref_no && (
                              <div className="text-[10px] text-emerald-700 font-medium mt-0.5">
                                No. Fail: {t.ref_no}
                              </div>
                            )}
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              Tarikh: {t.due_date || "Belum ditetapkan"} · Keutamaan:{" "}
                              {t.priority}
                            </div>
                          </div>
                          <button
                            onClick={() => deleteTask(t.id)}
                            className="text-slate-400 hover:text-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1 pt-1 border-t border-slate-200/60">
                          {[
                            { id: "pending", lbl: "Pending" },
                            { id: "upcoming", lbl: "Akan Datang" },
                            { id: "other", lbl: "Lain" },
                          ].map((b) => (
                            <button
                              key={b.id}
                              onClick={() => changeKerjaSubType(t, b.id)}
                              className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                                t.sub_type === b.id
                                  ? "bg-emerald-600 text-white"
                                  : "bg-white text-slate-500 border border-slate-200"
                              }`}
                            >
                              {b.lbl}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 3: STUDY (UiTM) ================= */}
        {activeTab === "study" && (
          <div className="space-y-5">
            <div className="bg-purple-600 text-white p-5 rounded-2xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Pengajian UiTM</h2>
                <p className="text-xs text-purple-100">
                  Subjek · Assessment · Test & Final Exam
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={settings.current_semester}
                  onChange={(e) => saveSettings({ current_semester: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-purple-700 text-white text-xs font-bold border border-purple-400"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={`Semester ${n}`}>
                      Semester {n}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    setManualForm((p) => ({
                      ...p,
                      category: "study",
                      sub_type: "assessment",
                    }));
                    setShowAddModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white text-purple-700 text-xs font-bold"
                >
                  + Tambah Assessment / Exam
                </button>
              </div>
            </div>

            {/* Subjek Semester Ini */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Senarai Subjek ({settings.current_semester})
              </h3>
              <form onSubmit={addSubject} className="flex flex-wrap gap-2 mb-4">
                <input
                  type="text"
                  placeholder="Kod (cth: MGT400)"
                  value={subjForm.code}
                  onChange={(e) => setSubjForm({ ...subjForm, code: e.target.value })}
                  className="w-36 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Nama Subjek"
                  value={subjForm.name}
                  onChange={(e) => setSubjForm({ ...subjForm, name: e.target.value })}
                  className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Nama Pensyarah (pilihan)"
                  value={subjForm.lecturer}
                  onChange={(e) => setSubjForm({ ...subjForm, lecturer: e.target.value })}
                  className="w-44 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold"
                >
                  + Subjek
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {subjects
                  .filter((s) => s.semester === settings.current_semester)
                  .map((s) => (
                    <div
                      key={s.id}
                      className="p-3 rounded-xl bg-purple-50/60 border border-purple-100 flex items-start justify-between"
                    >
                      <div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-purple-600 text-white">
                          {s.code}
                        </span>
                        <div className="text-xs font-bold text-slate-900 mt-1.5">
                          {s.name}
                        </div>
                        {s.lecturer && (
                          <div className="text-[11px] text-slate-500">{s.lecturer}</div>
                        )}
                      </div>
                      <button
                        onClick={() => deleteSubject(s.id)}
                        className="text-slate-400 hover:text-red-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Assessments */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Assessment & Assignment (Klik status untuk tukar)
                </h3>
                <div className="space-y-2">
                  {tasks
                    .filter((t) => t.category === "study" && t.sub_type !== "exam")
                    .map((t) => (
                      <div
                        key={t.id}
                        className="p-3 rounded-xl bg-slate-50 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            {t.subject_code && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">
                                {t.subject_code}
                              </span>
                            )}
                            <span className="text-xs font-semibold text-slate-900">
                              {t.title}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Due: {t.due_date || "Belum ditetapkan"}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleTaskStatus(t)}
                            className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${
                              t.status === "completed"
                                ? "bg-emerald-100 text-emerald-700"
                                : t.status === "in_progress"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {t.status === "completed"
                              ? "Dah Hantar"
                              : t.status === "in_progress"
                              ? "Sedang Buat"
                              : "Belum Mula"}
                          </button>
                          <button
                            onClick={() => deleteTask(t.id)}
                            className="text-slate-400 hover:text-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Test & Final Exam */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Tarikh Penting Test, Kuiz & Final Exam
                </h3>
                <div className="space-y-2">
                  {tasks
                    .filter((t) => t.category === "study" && t.sub_type === "exam")
                    .map((t) => {
                      const dLeft = daysBetween(t.due_date, todayStr);
                      return (
                        <div
                          key={t.id}
                          className="p-3 rounded-xl bg-purple-50/50 border border-purple-100 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              {t.subject_code && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-600 text-white">
                                  {t.subject_code}
                                </span>
                              )}
                              <span className="text-xs font-bold text-slate-900">
                                {t.title}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              Tarikh Exam: {t.due_date || "Belum ditetapkan"}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {dLeft !== null && (
                              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-purple-600 text-white">
                                {dLeft === 0
                                  ? "Hari Ini!"
                                  : dLeft > 0
                                  ? `${dLeft} hari lagi`
                                  : "Selesai"}
                              </span>
                            )}
                            <button
                              onClick={() => deleteTask(t.id)}
                              className="text-slate-400 hover:text-red-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-2 py-2 flex items-center justify-around">
        {[
          { id: "overview", label: "Overview", icon: Calendar },
          { id: "personal", label: "Family", icon: Users },
          { id: "kerja", label: "RISDA", icon: Briefcase },
          { id: "study", label: "UiTM", icon: GraduationCap },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold ${
                active ? "text-slate-900" : "text-slate-400"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ================= UNIVERSAL ADD MODAL (ONE INPUT AUTO-CATEGORIZE) ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Tambah Tugasan Baharu
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl mb-4 text-xs font-semibold">
              <button
                onClick={() => setAddMode("manual")}
                className={`py-2 rounded-lg ${
                  addMode === "manual" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"
                }`}
              >
                Isi Manual
              </button>
              <button
                onClick={() => setAddMode("ai_text")}
                className={`py-2 rounded-lg ${
                  addMode === "ai_text" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"
                }`}
              >
                AI Ayat Biasa
              </button>
              <button
                onClick={() => setAddMode("ai_image")}
                className={`py-2 rounded-lg ${
                  addMode === "ai_image" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"
                }`}
              >
                AI Screenshot
              </button>
            </div>

            {addMode === "manual" && (
              <form onSubmit={addSingleTask} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nama Tugasan
                  </label>
                  <input
                    type="text"
                    required
                    value={manualForm.title}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, title: e.target.value })
                    }
                    placeholder="Contoh: Hantar laporan bulanan RISDA"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Kategori
                    </label>
                    <select
                      value={manualForm.category}
                      onChange={(e) => {
                        const cat = e.target.value;
                        const defaultSub =
                          cat === "kerja"
                            ? "pending"
                            : cat === "study"
                            ? "assessment"
                            : "jadual";
                        setManualForm({
                          ...manualForm,
                          category: cat,
                          sub_type: defaultSub,
                        });
                      }}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                    >
                      <option value="personal">Personal / Family</option>
                      <option value="kerja">Kerja / RISDA</option>
                      <option value="study">Study / UiTM</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Jenis
                    </label>
                    <select
                      value={manualForm.sub_type}
                      onChange={(e) =>
                        setManualForm({ ...manualForm, sub_type: e.target.value })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                    >
                      {manualForm.category === "personal" && (
                        <option value="jadual">Jadual Keluarga</option>
                      )}
                      {manualForm.category === "kerja" && (
                        <>
                          <option value="pending">Kerja Pending</option>
                          <option value="upcoming">Kerja Akan Datang</option>
                          <option value="other">Tugas Lain</option>
                        </>
                      )}
                      {manualForm.category === "study" && (
                        <>
                          <option value="assessment">Assessment / Assignment</option>
                          <option value="exam">Test / Kuiz / Final Exam</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Tarikh Akhir
                    </label>
                    <input
                      type="date"
                      value={manualForm.due_date}
                      onChange={(e) =>
                        setManualForm({ ...manualForm, due_date: e.target.value })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Keutamaan
                    </label>
                    <select
                      value={manualForm.priority}
                      onChange={(e) =>
                        setManualForm({ ...manualForm, priority: e.target.value })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                    >
                      <option value="Rendah">Rendah</option>
                      <option value="Sederhana">Sederhana</option>
                      <option value="Tinggi">Tinggi</option>
                    </select>
                  </div>
                </div>

                {manualForm.category === "kerja" && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      No. Rujukan Fail / Surat (Pilihan)
                    </label>
                    <input
                      type="text"
                      value={manualForm.ref_no}
                      onChange={(e) =>
                        setManualForm({ ...manualForm, ref_no: e.target.value })
                      }
                      placeholder="Contoh: RISDA.NS/100-2/4"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                )}

                {manualForm.category === "study" && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Kod Subjek UiTM (Pilihan)
                    </label>
                    <input
                      type="text"
                      value={manualForm.subject_code}
                      onChange={(e) =>
                        setManualForm({
                          ...manualForm,
                          subject_code: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="Contoh: MGT400"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800"
                >
                  Simpan Tugasan
                </button>
              </form>
            )}

            {addMode === "ai_text" && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-500">
                  Taip satu atau beberapa ayat serentak (satu baris setiap tugasan). Sistem akan kenal pasti kategori & tarikh untuk pengesahan kau:
                </p>
                <textarea
                  rows={4}
                  value={aiText}
                  onChange={(e) => setAiText(e.target.value)}
                  placeholder={`Contoh:\nEsok hantar laporan kewangan RISDA\n28/12 test subjek MGT400 UiTM\nJumaat bawa anak pemeriksaan klinik`}
                  className="w-full p-3 rounded-xl border border-slate-200"
                />
                <button
                  type="button"
                  onClick={runAiTextScan}
                  disabled={aiScanning}
                  className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold"
                >
                  {aiScanning ? "Sedang Membaca..." : "Kenal Pasti Tugasan"}
                </button>
              </div>
            )}

            {addMode === "ai_image" && (
              <div className="space-y-3 text-xs">
                <label className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-slate-400">
                  <Upload className="w-6 h-6 text-slate-400 mb-2" />
                  <span className="font-semibold text-slate-700">
                    Pilih Screenshot WhatsApp / Gambar Jadual
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5">
                    PNG atau JPG — semua draf akan dipaparkan untuk pengesahan dahulu
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                {aiScanning && (
                  <p className="text-center text-slate-500">
                    AI sedang membaca gambar...
                  </p>
                )}
                {aiNotice && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                    {aiNotice}
                  </div>
                )}
              </div>
            )}

            {/* AI Draft Confirmation Table */}
            {aiDrafts.length > 0 && addMode !== "manual" && (
              <div className="mt-4 pt-4 border-t border-slate-200 space-y-3 text-xs">
                <div className="font-bold text-slate-900">
                  Semak Cadangan AI Sebelum Simpan ({aiDrafts.length} rekod):
                </div>
                {aiDrafts.map((d, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={d.title}
                        onChange={(e) => {
                          const copy = [...aiDrafts];
                          copy[idx].title = e.target.value;
                          setAiDrafts(copy);
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold"
                      />
                      {d.needs_review && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          Perlu Semakan
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={d.category}
                        onChange={(e) => {
                          const copy = [...aiDrafts];
                          copy[idx].category = e.target.value;
                          copy[idx].sub_type =
                            e.target.value === "kerja"
                              ? "pending"
                              : e.target.value === "study"
                              ? "assessment"
                              : "jadual";
                          setAiDrafts(copy);
                        }}
                        className="px-2 py-1.5 rounded-lg border border-slate-200"
                      >
                        <option value="personal">Personal / Family</option>
                        <option value="kerja">Kerja / RISDA</option>
                        <option value="study">Study / UiTM</option>
                      </select>
                      <input
                        type="date"
                        value={d.due_date || ""}
                        onChange={(e) => {
                          const copy = [...aiDrafts];
                          copy[idx].due_date = e.target.value;
                          setAiDrafts(copy);
                        }}
                        className="px-2 py-1.5 rounded-lg border border-slate-200"
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={confirmSaveAiDrafts}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                >
                  Confirm & Simpan Semua ({aiDrafts.length})
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
