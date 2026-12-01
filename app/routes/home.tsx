import type { Route } from "./+types/home";
import Navbar from "~/components/Navbar";
import ResumeHistoryItem from "~/components/ResumeHistoryItem";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { usePuterStore } from "~/lib/puter";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "CVNEXT" },
    { name: "description", content: "CVNEXT — Smart feedback for your dream job!" },
  ];
}

export default function Home() {
  const { auth, isLoading, puterReady, kv } = usePuterStore();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);

  useEffect(() => {
    if (!isLoading && !auth.isAuthenticated) {
      Promise.resolve(navigate('/auth?next=/', { replace: true })).catch((err) => {
        if (err?.name !== 'AbortError') console.error(err);
      });
    }
  }, [isLoading, auth.isAuthenticated, navigate]);

  useEffect(() => {
    if (isLoading || !puterReady || !auth.isAuthenticated) return;
    let cancelled = false;
    const load = async () => {
      setLoadingResumes(true);
      try {
        const items = (await kv.list('resume:*', true)) as KVItem[] | undefined;
        const parsed = (items ?? [])
          .map((r) => { try { return JSON.parse(r.value) as Resume; } catch { return null; } })
          .filter((r): r is Resume => r !== null)
          .sort((a, b) => {
            const ta = a.analyzedAt ? new Date(a.analyzedAt).getTime() : 0;
            const tb = b.analyzedAt ? new Date(b.analyzedAt).getTime() : 0;
            return tb - ta;
          });
        if (!cancelled) setResumes(parsed);
      } catch (err) {
        if (!cancelled) { console.error(err); setResumes([]); }
      } finally {
        if (!cancelled) setLoadingResumes(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [isLoading, puterReady, auth.isAuthenticated, kv]);

  const handleDelete = (id: string) =>
    setResumes((prev) => prev.filter((r) => r.id !== id));

  return (
    <main className="bg-[url('/images/bg-main.svg')] bg-cover">
      <Navbar />
      <section className="main-section">
        <div className="page-heading py-16">
          <h1>Track Your Applications &amp; Resume Ratings</h1>
          <h2>
            {!loadingResumes && resumes.length === 0
              ? 'No resumes found. Upload your first resume to get feedback.'
              : 'Review your submissions and check AI-powered feedback.'}
          </h2>
        </div>

        {loadingResumes && (
          <div className="flex flex-col items-center justify-center">
            <img src="/images/resume-scan-2.gif" alt="" className="w-50" />
          </div>
        )}

        {!loadingResumes && resumes.length > 0 && (
          <div className="flex flex-col gap-4 w-full max-w-4xl mx-auto">
            <h3 className="text-lg font-semibold text-gray-700">Past Analyses</h3>
            {resumes.map((resume) => (
              <ResumeHistoryItem key={resume.id} resume={resume} onDelete={handleDelete} />
            ))}
          </div>
        )}

        {!loadingResumes && resumes.length === 0 && (
          <div className="flex flex-col items-center justify-center mt-10 gap-4">
            <Link to="/upload" className="primary-button w-fit text-xl font-semibold">
              Upload Resume
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
