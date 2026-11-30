import { Link } from 'react-router';
import ScoreCircle from '~/components/ScoreCircle';
import { usePuterStore } from '~/lib/puter';

interface Props {
  resume: Resume;
  onDelete: (id: string) => void;
}

const formatDate = (iso?: string) => {
  if (!iso) return 'Date unavailable';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  }).replace(',', ' •');
};

const ResumeHistoryItem = ({ resume, onDelete }: Props) => {
  const { kv, fs } = usePuterStore();

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await kv.delete(`resume:${resume.id}`);
    try { await fs.delete(resume.resumePath); } catch { /* ignore */ }
    try { await fs.delete(resume.imagePath); } catch { /* ignore */ }
    onDelete(resume.id);
  };

  return (
    <Link
      to={`/resume/${resume.id}`}
      className="flex items-center justify-between gap-4 bg-white rounded-2xl px-6 py-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow w-full"
    >
      <div className="flex flex-col gap-0.5 min-w-0">
        <p className="font-semibold text-gray-900 truncate">
          {resume.companyName || 'Unknown Company'}
        </p>
        <p className="text-sm text-gray-500 truncate">
          {resume.jobTitle || 'Unknown Role'}
        </p>
        <p className="text-xs text-gray-400 mt-1">{formatDate(resume.analyzedAt)}</p>
      </div>

      <div className="flex items-center gap-4 flex-shrink-0">
        <ScoreCircle score={resume.feedback?.overallScore ?? 0} />
        <button
          type="button"
          onClick={handleDelete}
          aria-label="Delete resume"
          className="p-2 rounded-lg hover:bg-red-50 transition-colors"
        >
          <img src="/icons/cross.svg" alt="delete" className="w-4 h-4 opacity-50 hover:opacity-100" />
        </button>
      </div>
    </Link>
  );
};

export default ResumeHistoryItem;
