import { Link, useNavigate, useParams } from "react-router";
import { useEffect, useRef, useState } from "react";
import { usePuterStore } from "~/lib/puter";
import Summary from "~/components/Summary";
import ATS from "~/components/ATS";
import Details from "~/components/Details";

export const meta = () => ([
  { title: 'CVNEXT | Review' },
  { name: 'description', content: 'Detailed overview of your resume on CVNEXT' },
]);

const improveTips = (
  tips?: { type: "good" | "improve"; tip: string }[]
) =>
  (tips ?? [])
    .filter((t) => t.type === "improve")
    .map((t) => `  - ${t.tip}`)
    .join("\n") || "  - No improvements flagged.";

const buildImprovementPrompt = (resume: Resume): string => {
  const { companyName, jobTitle, jobDescription, feedback: f } = resume;
  return [
    `Improve my resume for the role of ${jobTitle || "the target position"} at ${companyName || "the company"}.`,
    jobDescription ? `Job description: ${jobDescription}` : "",
    `Overall: ${f.overallScore}/100 | ATS: ${f.ATS?.score ?? "N/A"}/100`,
    "",
    `Tone & Style (${f.toneAndStyle?.score}/100):\n${improveTips(f.toneAndStyle?.tips)}`,
    `Content (${f.content?.score}/100):\n${improveTips(f.content?.tips)}`,
    `Structure (${f.structure?.score}/100):\n${improveTips(f.structure?.tips)}`,
    `Skills (${f.skills?.score}/100):\n${improveTips(f.skills?.tips)}`,
    "",
    "Rewrite the weak sections using strong action verbs, relevant keywords, and measurable impact. Keep all facts truthful.",
  ]
    .filter((line) => line !== undefined)
    .join("\n");
};

const copyToClipboard = async (text: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch { /* fall through */ }
  const el = Object.assign(document.createElement("textarea"), {
    value: text,
    readOnly: true,
  });
  el.style.cssText = "position:fixed;left:-9999px";
  document.body.appendChild(el);
  el.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(el);
  if (!ok) throw new Error("Clipboard copy blocked.");
};

const Resume = () => {
  const { auth, isLoading, fs, kv } = usePuterStore();
  const { id } = useParams();
  const [imageUrl, setImageUrl] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [resumeData, setResumeData] = useState<Resume | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !auth.isAuthenticated) {
      Promise.resolve(navigate(`/auth?next=/resume/${id}`, { replace: true })).catch((err) => {
        if (err?.name !== 'AbortError') {
          console.error(err);
        }
      });
    }
  }, [isLoading, auth.isAuthenticated, id, navigate]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const loadResume = async () => {
      const resume = await kv.get(`resume:${id}`);

      if (!resume) return;

      const data = JSON.parse(resume) as Resume;
      setResumeData(data);

      const resumeBlob = await fs.read(data.resumePath);
      if (!resumeBlob) return;

      const pdfBlob = new Blob([resumeBlob], { type: 'application/pdf' });
      const resumeUrl = URL.createObjectURL(pdfBlob);
      setResumeUrl(resumeUrl);

      const imageBlob = await fs.read(data.imagePath);
      if (!imageBlob) return;

      const imageUrl = URL.createObjectURL(imageBlob);
      setImageUrl(imageUrl);

      setFeedback(data.feedback);
    };

    loadResume();
  }, [id, fs, kv]);

  const handleGeneratePrompt = async () => {
    if (!resumeData || !feedback) return;

    const prompt = buildImprovementPrompt({
      ...resumeData,
      feedback,
    });

    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }

    try {
      await copyToClipboard(prompt);
      setCopyStatus('copied');
    } catch (err) {
      console.error('Failed to copy prompt:', err);
      setCopyStatus('error');
    }

    copyTimerRef.current = setTimeout(() => {
      setCopyStatus('idle');
    }, 2800);
  };

  return (
    <main className="!pt-0">
      <nav className="resume-nav">
        <Link to="/" className="back-button">
          <img src="/icons/back.svg" alt="logo" className="w-2.5 h-2.5" />
          <span className="text-gray-800 text-sm font-semibold">Back to Homepage</span>
        </Link>

        <div className="flex items-center gap-3">
          {copyStatus === 'copied' && (
            <span className="text-sm font-medium text-green-600">
              Prompt copied to clipboard
            </span>
          )}
          {copyStatus === 'error' && (
            <span className="text-sm font-medium text-red-600">
              Could not copy prompt
            </span>
          )}
          <button
            type="button"
            onClick={() => void handleGeneratePrompt()}
            disabled={!feedback}
            className="primary-button !w-fit text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {copyStatus === 'copied' ? 'Copied!' : 'Generate Prompt'}
          </button>
        </div>
      </nav>
      <div className="flex flex-row w-full max-lg:flex-col-reverse">
        <section className="feedback-section bg-[url('/images/bg-small.svg')] bg-cover h-[100vh] sticky top-0 items-center justify-center">
          {imageUrl && resumeUrl && (
            <div className="animate-in fade-in duration-1000 gradient-border max-sm:m-0 h-[90%] max-wxl:h-fit w-fit">
              <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                <img
                  src={imageUrl}
                  className="w-full h-full object-contain rounded-2xl"
                  title="resume"
                />
              </a>
            </div>
          )}
        </section>
        <section className="feedback-section">
          <h2 className="text-4xl !text-black font-bold">Resume Review</h2>
          {feedback ? (
            <div className="flex flex-col gap-8 animate-in fade-in duration-1000">
              <Summary feedback={feedback} />
              <ATS score={feedback.ATS.score || 0} suggestions={feedback.ATS.tips || []}/>
              <Details feedback={feedback} />
            </div>
          ) : (
            <img src="/images/resume-scan-2.gif" className="w-full" />
          )}
        </section>
      </div>
    </main>
  );
};

export default Resume;