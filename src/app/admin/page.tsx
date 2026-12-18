"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Pencil,
  Upload,
  LogOut,
  Check,
  Database,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Video,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import {
  deleteProjectFromFirestore,
  EditableProfile,
  ensureDefaultProjectsSeeded,
  fetchJourneyFromFirestore,
  fetchProfileFromFirestore,
  fetchProjectsFromFirestore,
  fetchServicesFromFirestore,
  fetchSkillsFromFirestore,
  getDefaultJourney,
  getDefaultServices,
  getDefaultSkills,
  saveJourneyToFirestore,
  saveProfileToFirestore,
  saveProjectToFirestore,
  saveServicesToFirestore,
  saveSkillsToFirestore,
  seedDefaultProjects,
  StoredProject,
  updateProjectsOrderInFirestore,
} from "@/lib/portfolioStore";
import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from "@/lib/cloudinaryUpload";
import {
  JourneyMilestone,
  PROFILE,
  ProjectFormat,
  ServiceItem,
  SkillItem,
} from "@/data/portfolio";

type AdminTab = "projects" | "web" | "services" | "skills" | "journey" | "profile";

const EMPTY_FORM: StoredProject = {
  id: "",
  title: "",
  category: "",
  format: "landscape",
  aspectRatio: "16:9",
  duration: "",
  fps: "24fps",
  tools: ["Premiere Pro", "After Effects"],
  summary: "",
  deliverable: "",
  watchUrl: "",
  thumbnail: "",
  year: "2026",
  order: 0,
  hidden: false,
};

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Auth form state
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  // Admin workspace state
  const [tab, setTab] = useState<AdminTab>("projects");
  const [projects, setProjects] = useState<StoredProject[]>([]);
  const [services, setServices] = useState<ServiceItem[]>(getDefaultServices());
  const [skills, setSkills] = useState<SkillItem[]>(getDefaultSkills());
  const [journey, setJourney] = useState<JourneyMilestone[]>(
    getDefaultJourney()
  );
  const [loadingData, setLoadingData] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Project editor state
  const [form, setForm] = useState<StoredProject>(EMPTY_FORM);
  const [toolsText, setToolsText] = useState("Premiere Pro, After Effects");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState<string | null>(null);
  const [thumbStatus, setThumbStatus] = useState<string | null>(null);
  const [savingProject, setSavingProject] = useState(false);

  // Web build editor state
  const [webEditingId, setWebEditingId] = useState<string | null>(null);
  const [webTitle, setWebTitle] = useState("");
  const [webCategory, setWebCategory] = useState("E-commerce website");
  const [webYear, setWebYear] = useState("2026");
  const [webLiveUrl, setWebLiveUrl] = useState("");
  const [webThumb, setWebThumb] = useState("");
  const [webThumbId, setWebThumbId] = useState<string | undefined>(undefined);
  const [webTools, setWebTools] = useState("Next.js, React, Tailwind CSS");
  const [webSummary, setWebSummary] = useState("");
  const [webThumbStatus, setWebThumbStatus] = useState<string | null>(null);
  const [savingWeb, setSavingWeb] = useState(false);

  // Service editor state
  const [srvIdx, setSrvIdx] = useState<number | null>(null);
  const [srvTitle, setSrvTitle] = useState("");
  const [srvDesc, setSrvDesc] = useState("");
  const [srvDeliverables, setSrvDeliverables] = useState("");

  // Skill editor state
  const [sklIdx, setSklIdx] = useState<number | null>(null);
  const [sklName, setSklName] = useState("");
  const [sklRole, setSklRole] = useState("");
  const [sklDetail, setSklDetail] = useState("");
  const [sklLevel, setSklLevel] = useState("Primary");

  // Journey editor state
  const [jrnIdx, setJrnIdx] = useState<number | null>(null);
  const [jrnYear, setJrnYear] = useState("");
  const [jrnTag, setJrnTag] = useState("");
  const [jrnTitle, setJrnTitle] = useState("");
  const [jrnSummary, setJrnSummary] = useState("");

  // Profile editor state
  const [profileForm, setProfileForm] = useState<EditableProfile>(PROFILE);
  const [savingProfile, setSavingProfile] = useState(false);

  const loadWorkspaceData = async () => {
    setLoadingData(true);
    setErrorMsg("");
    try {
      await ensureDefaultProjectsSeeded();
      const [projs, prof, srvs, skls, jrn] = await Promise.all([
        fetchProjectsFromFirestore(),
        fetchProfileFromFirestore(),
        fetchServicesFromFirestore(),
        fetchSkillsFromFirestore(),
        fetchJourneyFromFirestore(),
      ]);
      setProjects(projs);
      if (prof) setProfileForm(prof);
      if (srvs) setServices(srvs);
      if (skls) setSkills(skls);
      if (jrn) setJourney(jrn);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not load Firestore data. Check your Firestore rules."
      );
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        loadWorkspaceData();
      }
    });
    return () => unsub();
  }, []);

  const handleAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, emailInput, passwordInput);
      } else {
        await signInWithEmailAndPassword(auth, emailInput, passwordInput);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Authentication failed"
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const resetProjectForm = () => {
    setForm({ ...EMPTY_FORM, order: projects.length });
    setToolsText("Premiere Pro, After Effects");
    setEditingId(null);
  };

  const handleEditClick = (p: StoredProject) => {
    setEditingId(p.id);
    setForm({
      ...p,
      watchUrl: p.watchUrl || "",
      liveUrl: p.liveUrl || "",
      thumbnail: p.thumbnail || "",
      duration: p.duration || "",
      fps: p.fps || "",
    });
    setToolsText(p.tools.join(", "));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFormatChange = (fmt: ProjectFormat) => {
    const defaultAspect =
      fmt === "vertical" ? "9:16" : fmt === "design" ? "4:5" : "16:9";
    setForm((prev) => ({
      ...prev,
      format: fmt,
      aspectRatio: defaultAspect,
    }));
  };

  const handleVideoUpload = async (file: File) => {
    setErrorMsg("");
    setStatusMsg("");
    setVideoStatus("Preparing…");
    try {
      const oldPublicId = form.cloudinaryPublicId;
      const res = await uploadToCloudinary(file, "video", setVideoStatus);
      if (oldPublicId && oldPublicId !== res.publicId) {
        await deleteFromCloudinary(oldPublicId, "video").catch(() => {});
      }
      setForm((prev) => ({
        ...prev,
        watchUrl: res.url,
        cloudinaryPublicId: res.publicId,
      }));
      setStatusMsg("Video uploaded to Cloudinary");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Video upload failed");
    } finally {
      setVideoStatus(null);
    }
  };

  const handleThumbUpload = async (file: File) => {
    setErrorMsg("");
    setStatusMsg("");
    setThumbStatus("Uploading…");
    try {
      const oldThumbId = form.cloudinaryThumbPublicId;
      const res = await uploadToCloudinary(file, "image", setThumbStatus);
      if (oldThumbId && oldThumbId !== res.publicId) {
        await deleteFromCloudinary(oldThumbId, "image").catch(() => {});
      }
      setForm((prev) => ({
        ...prev,
        thumbnail: res.url,
        cloudinaryThumbPublicId: res.publicId,
      }));
      setStatusMsg("Thumbnail uploaded to Cloudinary");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Thumbnail upload failed"
      );
    } finally {
      setThumbStatus(null);
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProject(true);
    setErrorMsg("");
    setStatusMsg("");

    try {
      const slug =
        editingId ||
        `${form.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

      const payload: StoredProject = {
        ...form,
        id: slug,
        tools: toolsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        watchUrl: form.watchUrl?.trim() || undefined,
        liveUrl: form.liveUrl?.trim() || undefined,
        thumbnail: form.thumbnail?.trim() || undefined,
        duration: form.duration?.trim() || undefined,
        fps: form.fps?.trim() || undefined,
        order: editingId ? form.order ?? 0 : projects.length,
      };

      await saveProjectToFirestore(payload);
      await loadWorkspaceData();
      resetProjectForm();
      setStatusMsg(editingId ? "Project updated" : "Project added to portfolio");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save project"
      );
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      const target = projects.find((p) => p.id === id);
      if (target?.cloudinaryPublicId) {
        await deleteFromCloudinary(target.cloudinaryPublicId, "video");
      }
      if (target?.cloudinaryThumbPublicId) {
        await deleteFromCloudinary(target.cloudinaryThumbPublicId, "image");
      }
      await deleteProjectFromFirestore(id);
      await loadWorkspaceData();
      if (editingId === id) resetProjectForm();
      setStatusMsg("Project deleted from site & Cloudinary");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to delete project"
      );
    }
  };

  const handleToggleHide = async (project: StoredProject) => {
    setErrorMsg("");
    setStatusMsg("");
    const nextHidden = !project.hidden;
    try {
      await saveProjectToFirestore({ ...project, hidden: nextHidden });
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, hidden: nextHidden } : p))
      );
      setStatusMsg(nextHidden ? "Hidden from public site" : "Visible on public site");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update visibility"
      );
    }
  };

  const handleMoveProject = async (
    subset: StoredProject[],
    index: number,
    direction: -1 | 1,
    isWeb: boolean
  ) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= subset.length) return;

    setErrorMsg("");
    setStatusMsg("");

    const reorderedSubset = [...subset];
    const [moved] = reorderedSubset.splice(index, 1);
    reorderedSubset.splice(targetIndex, 0, moved);

    const otherSubset = projects.filter((p) =>
      isWeb ? p.format !== "web" : p.format === "web"
    );
    const combined = isWeb
      ? [...otherSubset, ...reorderedSubset]
      : [...reorderedSubset, ...otherSubset];

    const withOrder = combined.map((p, idx) => ({ ...p, order: idx }));
    setProjects(withOrder);

    try {
      await updateProjectsOrderInFirestore(withOrder);
      setStatusMsg("Order updated");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save new order"
      );
      await loadWorkspaceData();
    }
  };

  const handleSeed = async () => {
    setErrorMsg("");
    setStatusMsg("");
    setLoadingData(true);
    try {
      await seedDefaultProjects();
      await loadWorkspaceData();
      setStatusMsg("Restored default 13 projects to Firestore");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to seed projects"
      );
    } finally {
      setLoadingData(false);
    }
  };

  const videoDesignProjects = projects.filter((p) => p.format !== "web");
  const webBuildProjects = projects.filter((p) => p.format === "web");

  const resetWebForm = () => {
    setWebEditingId(null);
    setWebTitle("");
    setWebCategory("E-commerce website");
    setWebYear("2026");
    setWebLiveUrl("");
    setWebThumb("");
    setWebThumbId(undefined);
    setWebTools("Next.js, React, Tailwind CSS");
    setWebSummary("");
  };

  const handleWebThumbUpload = async (file: File) => {
    setErrorMsg("");
    setWebThumbStatus("Uploading…");
    try {
      const res = await uploadToCloudinary(file, "image", setWebThumbStatus);
      if (webThumbId && webThumbId !== res.publicId) {
        await deleteFromCloudinary(webThumbId, "image").catch(() => {});
      }
      setWebThumb(res.url);
      setWebThumbId(res.publicId);
      setStatusMsg("Screenshot uploaded to Cloudinary");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Screenshot upload failed"
      );
    } finally {
      setWebThumbStatus(null);
    }
  };

  const handleSaveWebBuild = async (e: FormEvent) => {
    e.preventDefault();
    setSavingWeb(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const slug =
        webEditingId ||
        `web-${webTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

      const payload: StoredProject = {
        id: slug,
        title: webTitle.trim(),
        category: webCategory.trim(),
        format: "web",
        aspectRatio: "16:9",
        tools: webTools
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        summary: webSummary.trim(),
        deliverable: webCategory.trim(),
        liveUrl: webLiveUrl.trim() || undefined,
        thumbnail: webThumb.trim() || undefined,
        cloudinaryThumbPublicId: webThumbId,
        year: webYear.trim() || "2026",
        order: webEditingId
          ? projects.find((p) => p.id === webEditingId)?.order ?? projects.length
          : projects.length,
      };

      await saveProjectToFirestore(payload);
      await loadWorkspaceData();
      resetWebForm();
      setStatusMsg(webEditingId ? "Web build updated" : "Web build added");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save web build"
      );
    } finally {
      setSavingWeb(false);
    }
  };

  // Services CRUD
  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    const next = [...services];
    const item: ServiceItem = {
      number:
        srvIdx !== null
          ? next[srvIdx].number
          : String(next.length + 1).padStart(2, "0"),
      title: srvTitle.trim(),
      description: srvDesc.trim(),
      deliverables: srvDeliverables
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean),
    };
    if (srvIdx !== null) next[srvIdx] = item;
    else next.push(item);

    try {
      await saveServicesToFirestore(next);
      setServices(next);
      setSrvIdx(null);
      setSrvTitle("");
      setSrvDesc("");
      setSrvDeliverables("");
      setStatusMsg("Services updated");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save service");
    }
  };

  const handleDeleteService = async (idx: number) => {
    const next = services
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, number: String(i + 1).padStart(2, "0") }));
    try {
      await saveServicesToFirestore(next);
      setServices(next);
      setStatusMsg("Service removed");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to remove service");
    }
  };

  // Skills CRUD
  const handleSaveSkill = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    const next = [...skills];
    const item: SkillItem = {
      name: sklName.trim(),
      role: sklRole.trim(),
      detail: sklDetail.trim(),
      level: sklLevel.trim(),
    };
    if (sklIdx !== null) next[sklIdx] = item;
    else next.push(item);

    try {
      await saveSkillsToFirestore(next);
      setSkills(next);
      setSklIdx(null);
      setSklName("");
      setSklRole("");
      setSklDetail("");
      setSklLevel("Primary");
      setStatusMsg("Skills updated");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save skill");
    }
  };

  const handleDeleteSkill = async (idx: number) => {
    const next = skills.filter((_, i) => i !== idx);
    try {
      await saveSkillsToFirestore(next);
      setSkills(next);
      setStatusMsg("Skill removed");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to remove skill");
    }
  };

  // Journey CRUD
  const handleSaveJourney = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    const next = [...journey];
    const item: JourneyMilestone = {
      year: jrnYear.trim(),
      tag: jrnTag.trim(),
      title: jrnTitle.trim(),
      summary: jrnSummary.trim(),
    };
    if (jrnIdx !== null) next[jrnIdx] = item;
    else next.push(item);

    try {
      await saveJourneyToFirestore(next);
      setJourney(next);
      setJrnIdx(null);
      setJrnYear("");
      setJrnTag("");
      setJrnTitle("");
      setJrnSummary("");
      setStatusMsg("Journey updated");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save milestone"
      );
    }
  };

  const handleDeleteJourney = async (idx: number) => {
    const next = journey.filter((_, i) => i !== idx);
    try {
      await saveJourneyToFirestore(next);
      setJourney(next);
      setStatusMsg("Milestone removed");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to remove milestone"
      );
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      await saveProfileToFirestore(profileForm);
      setStatusMsg("Profile updated");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save profile"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
        <span className="text-sm text-ink-muted">Loading studio admin…</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex flex-col justify-center px-5 py-12">
        <div className="mx-auto w-full max-w-md rounded-2xl bg-surface border border-[rgba(239,233,222,0.1)] p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <span className="text-sm font-medium text-ink">
              {PROFILE.brand} Admin
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Back to site</span>
            </Link>
          </div>

          <h1 className="font-display text-3xl font-normal text-ink">
            {isRegister ? "Create admin account" : "Sign in to manage cuts"}
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Connected to Firebase project{" "}
            <code className="text-ink">harsh-edits</code>.
          </p>

          <form onSubmit={handleAuth} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs text-ink-secondary mb-1.5"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="harshks7890@gmail.com"
                className="w-full h-11 px-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="block text-xs text-ink-secondary mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                minLength={6}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
              />
            </div>

            {authError && (
              <p className="text-xs text-[#e5484d] leading-relaxed">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full h-11 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors disabled:opacity-60"
            >
              {authBusy
                ? "Please wait…"
                : isRegister
                ? "Create account"
                : "Sign in"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setIsRegister((v) => !v);
              setAuthError("");
            }}
            className="mt-4 text-xs text-ink-muted hover:text-ink transition-colors"
          >
            {isRegister
              ? "Already have an account? Sign in"
              : "First time here? Create your admin account"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Bar */}
      <header className="border-b border-[rgba(239,233,222,0.08)] bg-surface">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-ink-secondary hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              <span>View site</span>
            </Link>
            <span className="text-ink-muted">/</span>
            <span className="text-sm font-medium text-ink">
              {PROFILE.brand} Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-ink-muted">
              {user.email}
            </span>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[rgba(239,233,222,0.12)] text-xs text-ink-secondary hover:text-ink transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-5 sm:px-8 py-10">
        {/* Tabs & Status */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[rgba(239,233,222,0.08)]">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "projects", label: `Videos & projects (${videoDesignProjects.length})` },
                { id: "web", label: `Web builds (${webBuildProjects.length})` },
                { id: "services", label: `Services (${services.length})` },
                { id: "skills", label: `Skills (${skills.length})` },
                { id: "journey", label: `Journey (${journey.length})` },
                { id: "profile", label: "Profile & bio" },
              ] as { id: AdminTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setStatusMsg("");
                  setErrorMsg("");
                }}
                className={`h-9 px-4 rounded-lg text-sm border transition-colors ${
                  tab === t.id
                    ? "bg-ink text-deep border-ink font-medium"
                    : "bg-surface text-ink-secondary border-[rgba(239,233,222,0.1)] hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {statusMsg && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#4cc38a]">
                <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                {statusMsg}
              </span>
            )}
            {errorMsg && (
              <span className="text-xs text-[#e5484d]">{errorMsg}</span>
            )}
          </div>
        </div>

        {/* PROJECTS TAB */}
        {tab === "projects" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveProject}
              className="lg:col-span-5 rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-ink">
                  {editingId ? "Edit project" : "Add new video / project"}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetProjectForm}
                    className="text-xs text-ink-muted hover:text-ink"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Mission Raniganj — Timeline Recreation"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    Format
                  </label>
                  <select
                    value={form.format}
                    onChange={(e) =>
                      handleFormatChange(e.target.value as ProjectFormat)
                    }
                    className="w-full h-10 px-3 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  >
                    <option value="landscape">Documentary / Landscape</option>
                    <option value="vertical">Vertical Reel</option>
                    <option value="design">Design & Thumbnail</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    Aspect ratio
                  </label>
                  <select
                    value={form.aspectRatio}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        aspectRatio: e.target.value as "16:9" | "9:16" | "4:5",
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  >
                    <option value="16:9">16:9</option>
                    <option value="9:16">9:16</option>
                    <option value="4:5">4:5</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={form.duration || ""}
                    onChange={(e) =>
                      setForm({ ...form, duration: e.target.value })
                    }
                    placeholder="02:45"
                    className="w-full h-10 px-3 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    FPS
                  </label>
                  <input
                    type="text"
                    value={form.fps || ""}
                    onChange={(e) => setForm({ ...form, fps: e.target.value })}
                    placeholder="24fps"
                    className="w-full h-10 px-3 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    Year
                  </label>
                  <input
                    type="text"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2026"
                    className="w-full h-10 px-3 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Category
                </label>
                <input
                  type="text"
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  placeholder="Documentary recreation"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div className="pt-3 border-t border-[rgba(239,233,222,0.08)] space-y-2.5">
                <label className="block text-xs text-ink-secondary">
                  Video file or URL (Canva, YouTube, Vimeo, Drive, or MP4)
                </label>

                <label className="flex items-center justify-center gap-2 w-full h-11 px-4 rounded-lg bg-elevated border border-dashed border-[rgba(224,159,62,0.45)] text-xs sm:text-sm font-medium text-ember cursor-pointer hover:bg-elevated/80 hover:border-ember transition-colors">
                  <Video className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                  <span>
                    {videoStatus
                      ? videoStatus
                      : "Click to upload video (MP4 / WebM / MOV, auto <100MB)"}
                  </span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) handleVideoUpload(f);
                    }}
                  />
                </label>

                <input
                  type="text"
                  value={form.watchUrl || ""}
                  onChange={(e) =>
                    setForm({ ...form, watchUrl: e.target.value })
                  }
                  placeholder="Or paste video link (Canva / YouTube / Drive / MP4 URL)"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-ink-secondary">
                    Thumbnail image URL (optional)
                  </label>
                  <label className="inline-flex items-center gap-1 text-xs text-ember cursor-pointer hover:underline">
                    <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>
                      {thumbStatus ? thumbStatus : "Upload image"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (f) handleThumbUpload(f);
                      }}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={form.thumbnail || ""}
                  onChange={(e) =>
                    setForm({ ...form, thumbnail: e.target.value })
                  }
                  placeholder="https://... or upload your video thumbnail"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Tools (comma separated)
                </label>
                <input
                  type="text"
                  value={toolsText}
                  onChange={(e) => setToolsText(e.target.value)}
                  placeholder="After Effects, Premiere Pro, 3D Camera"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Deliverable
                </label>
                <input
                  type="text"
                  required
                  value={form.deliverable}
                  onChange={(e) =>
                    setForm({ ...form, deliverable: e.target.value })
                  }
                  placeholder="16:9 YouTube documentary cut"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Summary
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.summary}
                  onChange={(e) =>
                    setForm({ ...form, summary: e.target.value })
                  }
                  placeholder="Brief description of the edit, pacing, and motion craft"
                  className="w-full p-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember resize-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-ink-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(form.hidden)}
                  onChange={(e) =>
                    setForm({ ...form, hidden: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-[#d97736]"
                />
                <span>Hide from public site (keep saved in admin)</span>
              </label>

              <button
                type="submit"
                disabled={savingProject}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors disabled:opacity-60"
              >
                <Plus className="w-4 h-4" strokeWidth={1.6} />
                <span>
                  {savingProject
                    ? "Saving…"
                    : editingId
                    ? "Update project"
                    : "Publish project"}
                </span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-medium text-ink">
                  Published portfolio items
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetProjectForm();
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-ember text-deep text-xs font-medium hover:bg-[#e38648] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Add new video</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSeed}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-surface border border-[rgba(239,233,222,0.12)] text-xs text-ink-secondary hover:text-ink transition-colors"
                  >
                    <Database className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Restore default 16 projects</span>
                  </button>
                </div>
              </div>

              {loadingData ? (
                <div className="rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-8 text-sm text-ink-muted">
                  Loading projects from Firestore…
                </div>
              ) : videoDesignProjects.length === 0 ? (
                <div className="rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-8 text-sm text-ink-secondary">
                  No video or design projects in Firestore yet. Add one on the
                  left or click &ldquo;Restore default 16 projects&rdquo;.
                </div>
              ) : (
                <div className="rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] divide-y divide-[rgba(239,233,222,0.08)]">
                  {videoDesignProjects.map((p, idx) => (
                    <div
                      key={p.id}
                      className={`p-4 sm:p-5 flex items-center justify-between gap-4 transition-opacity ${
                        p.hidden ? "opacity-60" : ""
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                          <span className="font-mono">
                            #{String(idx + 1).padStart(2, "0")}
                          </span>
                          <span>·</span>
                          <span className="font-mono">{p.aspectRatio}</span>
                          <span>·</span>
                          <span>{p.category}</span>
                          {p.watchUrl && (
                            <>
                              <span>·</span>
                              <span className="text-ember">Video linked</span>
                            </>
                          )}
                          {p.thumbnail && (
                            <>
                              <span>·</span>
                              <span>Thumbnail</span>
                            </>
                          )}
                          {p.hidden && (
                            <span className="px-2 py-0.5 rounded bg-elevated border border-[rgba(239,233,222,0.12)] text-[11px] text-ink-secondary">
                              Hidden
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-sm sm:text-base font-medium text-ink truncate">
                          {p.title}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            handleMoveProject(videoDesignProjects, idx, -1, false)
                          }
                          className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-ink disabled:opacity-30 transition-colors"
                          aria-label={`Move ${p.title} up`}
                          title="Move up"
                        >
                          <ArrowUp className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === videoDesignProjects.length - 1}
                          onClick={() =>
                            handleMoveProject(videoDesignProjects, idx, 1, false)
                          }
                          className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-ink disabled:opacity-30 transition-colors"
                          aria-label={`Move ${p.title} down`}
                          title="Move down"
                        >
                          <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleHide(p)}
                          className={`p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] transition-colors ${
                            p.hidden
                              ? "text-ember border-ember/40"
                              : "text-ink-secondary hover:text-ink"
                          }`}
                          aria-label={p.hidden ? `Show ${p.title}` : `Hide ${p.title}`}
                          title={p.hidden ? "Unhide on site" : "Hide from site"}
                        >
                          {p.hidden ? (
                            <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                          ) : (
                            <Eye className="w-4 h-4" strokeWidth={1.5} />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditClick(p)}
                          className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-ink transition-colors"
                          aria-label={`Edit ${p.title}`}
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(p.id)}
                          className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-[#e5484d] transition-colors"
                          aria-label={`Delete ${p.title}`}
                          title="Delete permanently"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* WEB BUILDS TAB */}
        {tab === "web" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveWebBuild}
              className="lg:col-span-5 rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-ink">
                  {webEditingId ? "Edit web build" : "Add website / client build"}
                </h2>
                {webEditingId && (
                  <button
                    type="button"
                    onClick={resetWebForm}
                    className="text-xs text-ink-muted hover:text-ink"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Website title
                </label>
                <input
                  type="text"
                  required
                  value={webTitle}
                  onChange={(e) => setWebTitle(e.target.value)}
                  placeholder="E-Commerce Storefront — Client Build"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    Type
                  </label>
                  <input
                    type="text"
                    required
                    value={webCategory}
                    onChange={(e) => setWebCategory(e.target.value)}
                    placeholder="E-commerce website"
                    className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    Year
                  </label>
                  <input
                    type="text"
                    value={webYear}
                    onChange={(e) => setWebYear(e.target.value)}
                    placeholder="2026"
                    className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Live website URL
                </label>
                <input
                  type="text"
                  value={webLiveUrl}
                  onChange={(e) => setWebLiveUrl(e.target.value)}
                  placeholder="https://your-site.com"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-ink-secondary">
                    Screenshot URL (optional)
                  </label>
                  <label className="inline-flex items-center gap-1 text-xs text-ember cursor-pointer hover:underline">
                    <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>
                      {webThumbStatus ? webThumbStatus : "Upload screenshot"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (f) handleWebThumbUpload(f);
                      }}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={webThumb}
                  onChange={(e) => setWebThumb(e.target.value)}
                  placeholder="https://... or upload screenshot"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Tech stack (comma separated)
                </label>
                <input
                  type="text"
                  value={webTools}
                  onChange={(e) => setWebTools(e.target.value)}
                  placeholder="Next.js, React, Tailwind CSS"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Summary
                </label>
                <textarea
                  rows={3}
                  required
                  value={webSummary}
                  onChange={(e) => setWebSummary(e.target.value)}
                  placeholder="What you built for this portfolio or e-commerce client"
                  className="w-full p-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingWeb}
                className="w-full h-11 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors disabled:opacity-60"
              >
                {savingWeb
                  ? "Saving…"
                  : webEditingId
                  ? "Update web build"
                  : "Add web build"}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] divide-y divide-[rgba(239,233,222,0.08)]">
              {webBuildProjects.length === 0 ? (
                <div className="p-8 text-sm text-ink-secondary">
                  No web builds in Firestore yet. Add one on the left or click
                  &ldquo;Restore default 16 projects&rdquo; in the Videos tab.
                </div>
              ) : (
                webBuildProjects.map((w, idx) => (
                  <div
                    key={w.id}
                    className={`p-5 flex items-start justify-between gap-4 transition-opacity ${
                      w.hidden ? "opacity-60" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span className="font-mono">
                          #{String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>·</span>
                        <span>
                          {w.category} · {w.year}
                        </span>
                        {w.liveUrl && (
                          <span className="text-ember"> · Live URL</span>
                        )}
                        {w.hidden && (
                          <span className="px-2 py-0.5 rounded bg-elevated border border-[rgba(239,233,222,0.12)] text-[11px] text-ink-secondary">
                            Hidden
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-base font-medium text-ink truncate">
                        {w.title}
                      </div>
                      <p className="mt-1 text-sm text-ink-secondary">
                        {w.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          handleMoveProject(webBuildProjects, idx, -1, true)
                        }
                        className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-ink disabled:opacity-30"
                        aria-label={`Move ${w.title} up`}
                        title="Move up"
                      >
                        <ArrowUp className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === webBuildProjects.length - 1}
                        onClick={() =>
                          handleMoveProject(webBuildProjects, idx, 1, true)
                        }
                        className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-ink disabled:opacity-30"
                        aria-label={`Move ${w.title} down`}
                        title="Move down"
                      >
                        <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleHide(w)}
                        className={`p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] ${
                          w.hidden
                            ? "text-ember border-ember/40"
                            : "text-ink-secondary hover:text-ink"
                        }`}
                        aria-label={w.hidden ? `Show ${w.title}` : `Hide ${w.title}`}
                        title={w.hidden ? "Unhide on site" : "Hide from site"}
                      >
                        {w.hidden ? (
                          <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                        ) : (
                          <Eye className="w-4 h-4" strokeWidth={1.5} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWebEditingId(w.id);
                          setWebTitle(w.title);
                          setWebCategory(w.category);
                          setWebYear(w.year);
                          setWebLiveUrl(w.liveUrl || "");
                          setWebThumb(w.thumbnail || "");
                          setWebThumbId(w.cloudinaryThumbPublicId);
                          setWebTools(w.tools.join(", "));
                          setWebSummary(w.summary);
                        }}
                        className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-ink"
                        aria-label={`Edit ${w.title}`}
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(w.id)}
                        className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-[#e5484d]"
                        aria-label={`Delete ${w.title}`}
                        title="Delete permanently"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SERVICES TAB */}
        {tab === "services" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveService}
              className="lg:col-span-5 rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-ink">
                  {srvIdx !== null ? "Edit service" : "Add service"}
                </h2>
                {srvIdx !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setSrvIdx(null);
                      setSrvTitle("");
                      setSrvDesc("");
                      setSrvDeliverables("");
                    }}
                    className="text-xs text-ink-muted hover:text-ink"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Service title
                </label>
                <input
                  type="text"
                  required
                  value={srvTitle}
                  onChange={(e) => setSrvTitle(e.target.value)}
                  placeholder="Documentary & Long-Form Editing"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={srvDesc}
                  onChange={(e) => setSrvDesc(e.target.value)}
                  className="w-full p-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember resize-none"
                />
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Deliverables (comma separated)
                </label>
                <input
                  type="text"
                  value={srvDeliverables}
                  onChange={(e) => setSrvDeliverables(e.target.value)}
                  placeholder="16:9 documentaries, Sound design, Color polish"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors"
              >
                {srvIdx !== null ? "Update service" : "Add service"}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] divide-y divide-[rgba(239,233,222,0.08)]">
              {services.map((s, idx) => (
                <div
                  key={`${s.number}-${s.title}`}
                  className="p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="font-mono text-xs text-ink-muted">
                      {s.number}
                    </div>
                    <div className="mt-1 text-base font-medium text-ink">
                      {s.title}
                    </div>
                    <p className="mt-1 text-sm text-ink-secondary">
                      {s.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSrvIdx(idx);
                        setSrvTitle(s.title);
                        setSrvDesc(s.description);
                        setSrvDeliverables(s.deliverables.join(", "));
                      }}
                      className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-ink"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteService(idx)}
                      className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-[#e5484d]"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SKILLS TAB */}
        {tab === "skills" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveSkill}
              className="lg:col-span-5 rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-ink">
                  {sklIdx !== null ? "Edit skill" : "Add skill / tool"}
                </h2>
                {sklIdx !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setSklIdx(null);
                      setSklName("");
                      setSklRole("");
                      setSklDetail("");
                      setSklLevel("Primary");
                    }}
                    className="text-xs text-ink-muted hover:text-ink"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Tool / Skill name
                </label>
                <input
                  type="text"
                  required
                  value={sklName}
                  onChange={(e) => setSklName(e.target.value)}
                  placeholder="Adobe After Effects"
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    Role
                  </label>
                  <input
                    type="text"
                    required
                    value={sklRole}
                    onChange={(e) => setSklRole(e.target.value)}
                    placeholder="Motion & VFX"
                    className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    Level
                  </label>
                  <select
                    value={sklLevel}
                    onChange={(e) => setSklLevel(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  >
                    <option value="Primary">Primary</option>
                    <option value="Specialty">Specialty</option>
                    <option value="Core">Core</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Detail
                </label>
                <textarea
                  rows={3}
                  required
                  value={sklDetail}
                  onChange={(e) => setSklDetail(e.target.value)}
                  className="w-full p-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors"
              >
                {sklIdx !== null ? "Update skill" : "Add skill"}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] divide-y divide-[rgba(239,233,222,0.08)]">
              {skills.map((s, idx) => (
                <div
                  key={`${s.name}-${idx}`}
                  className="p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-ink-muted">
                      {s.role} · {s.level}
                    </div>
                    <div className="mt-1 text-base font-medium text-ink">
                      {s.name}
                    </div>
                    <p className="mt-1 text-sm text-ink-secondary">{s.detail}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSklIdx(idx);
                        setSklName(s.name);
                        setSklRole(s.role);
                        setSklDetail(s.detail);
                        setSklLevel(s.level);
                      }}
                      className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-ink"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(idx)}
                      className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-[#e5484d]"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* JOURNEY TAB */}
        {tab === "journey" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveJourney}
              className="lg:col-span-5 rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-ink">
                  {jrnIdx !== null ? "Edit milestone" : "Add milestone"}
                </h2>
                {jrnIdx !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setJrnIdx(null);
                      setJrnYear("");
                      setJrnTag("");
                      setJrnTitle("");
                      setJrnSummary("");
                    }}
                    className="text-xs text-ink-muted hover:text-ink"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    Year
                  </label>
                  <input
                    type="text"
                    required
                    value={jrnYear}
                    onChange={(e) => setJrnYear(e.target.value)}
                    placeholder="2026"
                    className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1.5">
                    Tag
                  </label>
                  <input
                    type="text"
                    required
                    value={jrnTag}
                    onChange={(e) => setJrnTag(e.target.value)}
                    placeholder="Post-production"
                    className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={jrnTitle}
                  onChange={(e) => setJrnTitle(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Summary
                </label>
                <textarea
                  rows={3}
                  required
                  value={jrnSummary}
                  onChange={(e) => setJrnSummary(e.target.value)}
                  className="w-full p-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors"
              >
                {jrnIdx !== null ? "Update milestone" : "Add milestone"}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] divide-y divide-[rgba(239,233,222,0.08)]">
              {journey.map((j, idx) => (
                <div
                  key={`${j.year}-${idx}`}
                  className="p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="font-mono text-xs text-ink-muted">
                      {j.year} · {j.tag}
                    </div>
                    <div className="mt-1 text-base font-medium text-ink">
                      {j.title}
                    </div>
                    <p className="mt-1 text-sm text-ink-secondary">
                      {j.summary}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setJrnIdx(idx);
                        setJrnYear(j.year);
                        setJrnTag(j.tag);
                        setJrnTitle(j.title);
                        setJrnSummary(j.summary);
                      }}
                      className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-ink"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteJourney(idx)}
                      className="p-2 rounded-lg bg-elevated border border-[rgba(239,233,222,0.08)] text-ink-secondary hover:text-[#e5484d]"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROFILE TAB */}
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-2xl rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-6 sm:p-8 space-y-5"
          >
            <h2 className="text-lg font-medium text-ink">
              Profile & contact details
            </h2>

            <div>
              <label className="block text-xs text-ink-secondary mb-1.5">
                Hero headline
              </label>
              <input
                type="text"
                value={profileForm.headline}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, headline: e.target.value })
                }
                className="w-full h-11 px-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
              />
            </div>

            <div>
              <label className="block text-xs text-ink-secondary mb-1.5">
                Hero subheadline
              </label>
              <textarea
                rows={2}
                value={profileForm.subheadline}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    subheadline: e.target.value,
                  })
                }
                className="w-full p-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, email: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>
              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Phone
                </label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  value={profileForm.location}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, location: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>
              <div>
                <label className="block text-xs text-ink-secondary mb-1.5">
                  CV / Resume URL
                </label>
                <input
                  type="text"
                  value={profileForm.cvUrl}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, cvUrl: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-ink-secondary mb-1.5">
                About paragraph 1
              </label>
              <textarea
                rows={3}
                value={profileForm.aboutLead}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, aboutLead: e.target.value })
                }
                className="w-full p-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember resize-none"
              />
            </div>

            <div>
              <label className="block text-xs text-ink-secondary mb-1.5">
                About paragraph 2
              </label>
              <textarea
                rows={3}
                value={profileForm.aboutBody}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, aboutBody: e.target.value })
                }
                className="w-full p-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="h-11 px-6 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors disabled:opacity-60"
            >
              {savingProfile ? "Saving…" : "Save profile"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
