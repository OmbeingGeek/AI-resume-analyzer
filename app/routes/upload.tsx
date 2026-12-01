import { type FormEvent, useEffect, useState } from "react";
import Navbar from "~/components/Navbar";
import FileUploader from '~/components/FileUploader';
import { usePuterStore } from '~/lib/puter';
import { useNavigate } from 'react-router';
import { convertPdfToImage } from '~/lib/pdf2img';
import { generateUUID } from '~/lib/utils';
import { prepareInstructions } from '../../constants';

export const meta = () => ([
  { title: 'CVNEXT | Upload' },
  { name: 'description', content: 'Upload your resume to CVNEXT for ATS and AI feedback' },
]);

const extractErrorMessage = (err: unknown): string => {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'string' && err) return err;
  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>;
    const nested = record.error;
    if (nested && typeof nested === 'object' && typeof (nested as Record<string, unknown>).message === 'string') {
      return (nested as Record<string, unknown>).message as string;
    }
    if (typeof nested === 'string' && nested) return nested;
    if (typeof record.message === 'string' && record.message) return record.message;
    try {
      return JSON.stringify(err);
    } catch {
      // ignore serialization failure
    }
  }
  return 'An unexpected error occurred';
};

const Upload = () => {
  const { auth, isLoading, fs, ai, kv } = usePuterStore();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (!isLoading && !auth.isAuthenticated) {
      Promise.resolve(navigate('/auth?next=/upload', { replace: true })).catch((err) => {
        if (err?.name !== 'AbortError') {
          console.error(err);
        }
      });
    }
  }, [isLoading, auth.isAuthenticated, navigate]);

  const handleFileSelect = (selectedFile: File | null) => {
    setFile(selectedFile);
  };

  const handleAnalyze = async ({ companyName, jobTitle, jobDescription, file } : { companyName: string, jobTitle: string, jobDescription: string, file: File}) => {
    setIsProcessing(true);
    setStatusText('Uploading the file ...');

    try {
      const uploadedFile = await fs.upload([file]);
      if (!uploadedFile) {
        setStatusText('Error: Failed to upload file');
        setIsProcessing(false);
        return;
      }

      setStatusText('Converting to image ...');
      const imageFile = await convertPdfToImage(file);
      if (!imageFile.file) {
        setStatusText('Error: Failed to convert PDF to image');
        setIsProcessing(false);
        return;
      }

      let resumeText = imageFile.text?.trim() || '';
      if (!resumeText) {
        try {
          resumeText = (await ai.img2txt(imageFile.file))?.trim() || '';
        } catch (ocrErr) {
          console.warn('OCR fallback failed:', ocrErr);
        }
      }

      setStatusText('Uploading the image ...');
      const uploadedImage = await fs.upload([imageFile.file]);
      if (!uploadedImage) {
        setStatusText('Error: Failed to upload image');
        setIsProcessing(false);
        return;
      }

      setStatusText('Preparing data ...');

      const uuid = generateUUID();
      const data = {
        id: uuid,
        resumePath: uploadedFile.path,
        imagePath: uploadedImage.path,
        companyName,
        jobTitle,
        jobDescription,
        analyzedAt: new Date().toISOString(),
        feedback: '',
      };

      await kv.set(`resume:${uuid}`, JSON.stringify(data));

      setStatusText('Analyzing...');

      const feedback = await ai.feedback(
        uploadedFile.path,
        prepareInstructions({ jobTitle, jobDescription, resumeText }),
        uploadedImage.path
      );
      if (!feedback) {
        setStatusText('Error: Failed to analyze resume');
        setIsProcessing(false);
        return;
      }

      const rawText = typeof feedback.message.content === 'string'
        ? feedback.message.content
        : feedback.message.content?.[0]?.text;
      if (!rawText) {
        setStatusText('Error: Empty feedback response from AI');
        setIsProcessing(false);
        return;
      }
      const cleanedText = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();

      data.feedback = JSON.parse(cleanedText);
      await kv.set(`resume:${uuid}`, JSON.stringify(data));
      setStatusText('Analysis complete, redirecting...');

      Promise.resolve(navigate(`/resume/${uuid}`)).catch((err) => {
        if (err?.name !== 'AbortError') {
          console.error(err);
        }
      });
    } catch (err) {
      console.error('Resume analysis failed:', err);
      const message = extractErrorMessage(err);
      setStatusText(`Error: ${message}`);
      setIsProcessing(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isProcessing) return;

    const formData = new FormData(e.currentTarget);

    const companyName = (formData.get('company-name') as string) || '';
    const jobTitle = (formData.get('job-title') as string) || '';
    const jobDescription = (formData.get('job-description') as string) || '';

    if (!file) {
      setStatusText('Error: Please upload a PDF resume first.');
      return;
    }

    setStatusText('');
    void handleAnalyze({ companyName, jobTitle, jobDescription, file });
  };

  return (
    <main className="bg-[url('/images/bg-main.svg')] bg-cover">
      <Navbar />

      <section className="main-section">
        <div className="page-heading py-16">
          <h1>Smart feedback for your dream job</h1>

          {isProcessing ? (
            <>
              <h2>{statusText}</h2>
              <img
                src="/images/resume-scan.gif"
                alt="Analyzing resume"
                className="w-full max-w-xs sm:max-w-sm mx-auto rounded-xl object-contain"
              />
            </>
          ) : (
            <>
              <h2>Drop your resume for an ATS score and improvement tips</h2>
              {statusText && (
                <p className="text-red-500 text-base font-medium mt-2">{statusText}</p>
              )}
            </>
          )}

          {!isProcessing && (
            <form
              id="upload-form"
              onSubmit={handleSubmit}
              className="flex flex-col gap-4 mt-8"
            >
              <div className="form-div">
                <label htmlFor="company-name">Company Name</label>
                <input
                  type="text"
                  name="company-name"
                  placeholder="Company Name"
                  id="company-name"
                />
              </div>

              <div className="form-div">
                <label htmlFor="job-title">Job Title</label>
                <input
                  type="text"
                  name="job-title"
                  placeholder="Job Title"
                  id="job-title"
                />
              </div>

              <div className="form-div">
                <label htmlFor="job-description">Job Description</label>
                <textarea
                  rows={5}
                  name="job-description"
                  placeholder="Job Description"
                  id="job-description"
                />
              </div>

              <div className="form-div">
                <label htmlFor="uploader">Upload Resume</label>
                <FileUploader file={file} onFileSelect={handleFileSelect} />
              </div>

              <button className="primary-button" type="submit">
                Analyze Resume
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
};

export default Upload;