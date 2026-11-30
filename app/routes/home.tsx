import type { Route } from "./+types/home";
import Navbar from "~/components/Navbar";
import ResumeCard from "~/components/ResumeCard";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { usePuterStore } from "~/lib/puter";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Resumind" },
    { name: "description", content: "Smart feedback for your dream job!" },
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
        if (err?.name !== 'AbortError') {
          console.error(err);
        }
      });
    }
  }, [isLoading, auth.isAuthenticated, navigate]);

  useEffect(() => {
    if (isLoading || !puterReady || !auth.isAuthenticated) return;

    let cancelled = false;
    const loadResumes = async () => {
      setLoadingResumes(true);
      try {
        const resumes = (await kv.list('resume:*', true)) as KVItem[] | undefined;

        const parsedResumes = resumes
          ?.map((resume) => {
            try {
              return JSON.parse(resume.value) as Resume;
            } catch {
              return null;
            }
          })
          .filter((resume): resume is Resume => resume !== null);

        if (!cancelled) {
          setResumes(parsedResumes || []);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load resumes:', err);
          setResumes([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingResumes(false);
        }
      }
    };

    loadResumes();
    return () => {
      cancelled = true;
    };
  }, [isLoading, puterReady, auth.isAuthenticated, kv]);

  return <main className="bg-[url('/images/bg-main.svg')] bg-cover">

    <Navbar />
    <section className="main-section">
      <div className="page-heading py-16">
        <h1>Track Your Applications & Resume Ratings</h1>
        {!loadingResumes && resumes?.length === 0? (
          <h2>No Resumes found. Upload your first resume to get feedback.</h2>
        ):(
          <h2>Review your submissions and check AI-powered feedback.</h2>
        )}
      </div>
      {loadingResumes && (
        <div className="flex flex-col items-center justify-center">
          <img src="/images/resume-scan-2.gif" alt="" className='w-50'/>
        </div>
      )}



      {!loadingResumes && resumes.length > 0 && (

        <div className="resumes-section">

          {resumes.map((resume) => (
            <ResumeCard key={resume.id} resume={resume} />
          ))}
        </div>
      )}

      {!loadingResumes && resumes?.length === 0 && (
        <div className="flex flex-col items-center justify-center mt-10 gap-4">
          <Link to="/upload" className="primary-button w-fit text-xl font-semibold">
            Upload Resume
          </Link>
        </div>
      )}
    </section>

  </main>;
}
