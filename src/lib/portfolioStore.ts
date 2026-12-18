import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import {
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { db, storage } from "./firebase";
import {
  JOURNEY,
  JourneyMilestone,
  PROFILE,
  PROJECTS,
  ProjectItem,
  SERVICES,
  ServiceItem,
  SKILLS,
  SkillItem,
} from "@/data/portfolio";

export interface StoredProject extends ProjectItem {
  order?: number;
  updatedAt?: number;
  cloudinaryPublicId?: string;
  cloudinaryThumbPublicId?: string;
}

export type EditableProfile = typeof PROFILE;

const PROJECTS_COL = "projects";
const PROFILE_DOC = doc(db, "site", "profile");
const SERVICES_DOC = doc(db, "site", "services");
const SKILLS_DOC = doc(db, "site", "skills");
const JOURNEY_DOC = doc(db, "site", "journey");
const META_DOC = doc(db, "site", "meta");

export async function fetchProjectsFromFirestore(): Promise<StoredProject[]> {
  const q = query(collection(db, PROJECTS_COL), orderBy("order", "asc"));
  const snap = await getDocs(q);
  if (snap.empty) return [];
  return snap.docs.map((d) => ({
    ...(d.data() as StoredProject),
    id: d.id,
  }));
}

export async function saveProjectToFirestore(
  project: StoredProject
): Promise<void> {
  const refDoc = doc(db, PROJECTS_COL, project.id);
  const payload = Object.fromEntries(
    Object.entries({
      ...project,
      updatedAt: Date.now(),
    }).filter(([, v]) => v !== undefined)
  );
  await setDoc(refDoc, payload, { merge: true });
}

export async function deleteProjectFromFirestore(id: string): Promise<void> {
  await deleteDoc(doc(db, PROJECTS_COL, id));
}

export async function updateProjectsOrderInFirestore(
  orderedProjects: StoredProject[]
): Promise<void> {
  const batch = writeBatch(db);
  orderedProjects.forEach((proj, idx) => {
    const refDoc = doc(db, PROJECTS_COL, proj.id);
    batch.set(
      refDoc,
      { order: idx, updatedAt: Date.now() },
      { merge: true }
    );
  });
  await batch.commit();
}

export async function seedDefaultProjects(): Promise<void> {
  const batch = writeBatch(db);
  PROJECTS.forEach((proj, idx) => {
    const refDoc = doc(db, PROJECTS_COL, proj.id);
    const payload = Object.fromEntries(
      Object.entries({
        ...proj,
        order: idx,
        updatedAt: Date.now(),
      }).filter(([, v]) => v !== undefined)
    );
    batch.set(refDoc, payload, { merge: true });
  });
  batch.set(META_DOC, { seededProjects: true }, { merge: true });
  await batch.commit();
}

export async function ensureDefaultProjectsSeeded(): Promise<boolean> {
  const metaSnap = await getDoc(META_DOC);
  if (metaSnap.exists() && metaSnap.data()?.seededProjects) {
    return false;
  }
  const existing = await fetchProjectsFromFirestore();
  if (existing.length > 0) {
    await setDoc(META_DOC, { seededProjects: true }, { merge: true });
    return false;
  }
  await seedDefaultProjects();
  return true;
}

export async function fetchProfileFromFirestore(): Promise<EditableProfile | null> {
  const snap = await getDoc(PROFILE_DOC);
  if (!snap.exists()) return null;
  return { ...PROFILE, ...(snap.data() as Partial<EditableProfile>) };
}

export async function saveProfileToFirestore(
  profile: Partial<EditableProfile>
): Promise<void> {
  await setDoc(PROFILE_DOC, profile, { merge: true });
}

export async function fetchServicesFromFirestore(): Promise<ServiceItem[] | null> {
  const snap = await getDoc(SERVICES_DOC);
  if (!snap.exists()) return null;
  const items = snap.data()?.items;
  return Array.isArray(items) ? (items as ServiceItem[]) : null;
}

export async function saveServicesToFirestore(
  items: ServiceItem[]
): Promise<void> {
  await setDoc(SERVICES_DOC, { items, updatedAt: Date.now() });
}

export async function fetchSkillsFromFirestore(): Promise<SkillItem[] | null> {
  const snap = await getDoc(SKILLS_DOC);
  if (!snap.exists()) return null;
  const items = snap.data()?.items;
  return Array.isArray(items) ? (items as SkillItem[]) : null;
}

export async function saveSkillsToFirestore(items: SkillItem[]): Promise<void> {
  await setDoc(SKILLS_DOC, { items, updatedAt: Date.now() });
}

export async function fetchJourneyFromFirestore(): Promise<JourneyMilestone[] | null> {
  const snap = await getDoc(JOURNEY_DOC);
  if (!snap.exists()) return null;
  const items = snap.data()?.items;
  return Array.isArray(items) ? (items as JourneyMilestone[]) : null;
}

export async function saveJourneyToFirestore(
  items: JourneyMilestone[]
): Promise<void> {
  await setDoc(JOURNEY_DOC, { items, updatedAt: Date.now() });
}

export function getDefaultServices(): ServiceItem[] {
  return SERVICES;
}

export function getDefaultSkills(): SkillItem[] {
  return SKILLS;
}

export function getDefaultJourney(): JourneyMilestone[] {
  return JOURNEY;
}

export function uploadMediaFile(
  file: File,
  folder: "videos" | "thumbnails",
  onProgress?: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const storageRef = ref(storage, `portfolio/${folder}/${safeName}`);
    const task = uploadBytesResumable(storageRef, file);

    task.on(
      "state_changed",
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          onProgress(
            Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          );
        }
      },
      (error) => reject(error),
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
}
