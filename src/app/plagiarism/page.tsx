'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PlagiarismChecker() {
  const router = useRouter();
  const [credits, setCredits] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [correcting, setCorrecting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [correctedText, setCorrectedText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/user')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setCredits(data.user.credits);
      });
  }, []);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    setCorrectedText('');

    const formData = new FormData();
    if (file) formData.append('file', file);
    if (pastedText.trim()) formData.append('text', pastedText.trim());

    const res = await fetch('/api/plagiarism', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (res.ok) {
      setResult(data);
      fetch('/api/user')
        .then((r) => r.json())
        .then((d) => {
          if (d.user) setCredits(d.user.credits);
        });
    } else {
      setError(data.error || 'Plagiarism check failed');
    }
    setLoading(false);
  };

  const handleCorrect = async () => {
    if (!result?.extractedText) return;
    setCorrecting(true);
    setError('');

    const res = await fetch('/api/plagiarism/correct', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: result.extractedText,
        matches: result.matches,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      setCorrectedText(data.correctedText);
    } else {
      setError(data.error || 'AI correction failed');
    }
    setCorrecting(false);
  };

  const handleDownload = async (format: 'docx' | 'pdf') => {
    setDownloading(true);
    try {
      const res = await fetch('/api/plagiarism/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: correctedText, format }),
      });
      if (!res.ok) throw new Error('Download failed');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Corrected_Document.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert('Failed to download file');
    }
    setDownloading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-3 md:py-10 md:px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6 md:mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">Plagiarism Checker</h1>
            <p className="text-sm text-gray-500 mt-1">
              1 credit (₦300) per 1,000 words • Credits remaining: {credits ?? '...'}
            </p>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-blue-600 hover:underline font-medium text-sm self-start sm:self-auto"
          >
            ← Back to Dashboard
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-3 md:p-4 rounded-lg mb-4 md:mb-6 border border-red-100 flex flex-col sm:flex-row justify-between items-center gap-3 text-sm">
            <span>{error}</span>
            {error.includes('purchase') && (
              <a
                href="/pricing"
                className="bg-yellow-500 text-white px-4 py-2 rounded-lg font-bold text-sm whitespace-nowrap hover:bg-yellow-600"
              >
                Buy Credits
              </a>
            )}
          </div>
        )}

        <form onSubmit={handleCheck} className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100 mb-6 md:mb-8">
          <h2 className="text-base md:text-lg font-bold text-gray-800 mb-3 md:mb-4">Upload File or Paste Text</h2>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">
              Upload File (.docx, .pdf, .txt)
            </label>
            <input
              type="file"
              accept=".docx,.pdf,.txt"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg text-black text-sm"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">
              Or Paste Text
            </label>
            <textarea
              rows={6}
              className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg text-black resize-none text-sm"
              placeholder="Paste your text here..."
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2.5 md:py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400 text-sm md:text-base"
          >
            {loading ? 'Checking Plagiarism...' : '🔍 Check Plagiarism'}
          </button>
        </form>

        {result && (
          <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100 mb-6 md:mb-8">
            <h2 className="text-base md:text-lg font-bold text-gray-800 mb-3 md:mb-4">Results</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mb-4 md:mb-6">
              <div className="bg-gray-50 p-3 md:p-4 rounded-lg">
                <p className="text-xs md:text-sm text-gray-500">Word Count</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">{result.wordCount}</p>
              </div>
              <div className="bg-gray-50 p-3 md:p-4 rounded-lg">
                <p className="text-xs md:text-sm text-gray-500">Similarity Score</p>
                <p
                  className={`text-xl md:text-2xl font-bold ${
                    result.similarityScore > 30
                      ? 'text-red-600'
                      : result.similarityScore > 15
                      ? 'text-yellow-600'
                      : 'text-green-600'
                  }`}
                >
                  {result.similarityScore}%
                </p>
              </div>
              <div className="bg-gray-50 p-3 md:p-4 rounded-lg">
                <p className="text-xs md:text-sm text-gray-500">Credits Used</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">{result.creditsUsed}</p>
              </div>
            </div>

            {result.matches && result.matches.length > 0 && (
              <div className="mb-4 md:mb-6">
                <h3 className="font-bold text-gray-800 mb-2 text-sm md:text-base">
                  Flagged Passages ({result.matches.length})
                </h3>
                <div className="space-y-2 md:space-y-3 max-h-80 overflow-y-auto">
                  {result.matches.map((m: any, i: number) => {
                    let parsed: any = m;
                    if (typeof m === 'string') {
                      try {
                        parsed = JSON.parse(m);
                      } catch {
                        parsed = { input_text_match: m };
                      }
                    }

                    const matchedText =
                      parsed?.matched_text ||
                      parsed?.input_text_match ||
                      parsed?.text ||
                      parsed?.matchedText ||
                      'Unknown passage';

                    const source =
                      parsed?.source ||
                      parsed?.url ||
                      (parsed?.matched_source && parsed.matched_source?.url) ||
                      '';

                    const similarity =
                      parsed?.percent_similar ||
                      parsed?.similarity ||
                      parsed?.score ||
                      '';

                    return (
                      <div
                        key={i}
                        className="bg-red-50 border border-red-100 p-3 md:p-4 rounded-lg text-xs md:text-sm text-gray-700"
                      >
                        <p className="font-medium text-gray-800 mb-2 whitespace-pre-wrap">
                          {matchedText}
                        </p>
                        <div className="flex flex-wrap gap-2 md:gap-3 text-xs text-gray-500 items-center">
                          {similarity && (
                            <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded font-semibold">
                              Similarity: {similarity}%
                            </span>
                          )}
                          {source && (
                            <a
                              href={source}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline truncate max-w-full"
                            >
                              {source}
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              onClick={handleCorrect}
              disabled={correcting}
              className="w-full bg-indigo-600 text-white py-2.5 md:py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:bg-gray-400 text-sm md:text-base"
            >
              {correcting ? 'Correcting...' : '✍️ Correct the Plagiarism'}
            </button>
          </div>
        )}

        {correctedText && (
          <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-base md:text-lg font-bold text-gray-800 mb-3 md:mb-4">Corrected Text</h2>
            <textarea
              rows={12}
              className="w-full p-3 md:p-4 border border-gray-300 rounded-lg text-black text-xs md:text-sm leading-relaxed"
              value={correctedText}
              readOnly
            />
            <div className="mt-3 md:mt-4 flex flex-col sm:flex-row flex-wrap gap-2 md:gap-3">
              <button
                onClick={() => navigator.clipboard.writeText(correctedText)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 text-sm"
              >
                Copy Corrected Text
              </button>
              <button
                disabled={downloading}
                onClick={() => handleDownload('docx')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 text-sm"
              >
                {downloading ? 'Generating...' : '📥 Download DOCX'}
              </button>
              <button
                disabled={downloading}
                onClick={() => handleDownload('pdf')}
                className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 disabled:bg-gray-400 text-sm"
              >
                {downloading ? 'Generating...' : '📥 Download PDF'}
              </button>
            </div>
          </div>
        )}

        <div className="mt-8 md:mt-10 text-center text-xs md:text-sm text-gray-500">
          Need help?{' '}
          <a
            href="https://wa.me/2347067143102"
            target="_blank"
            rel="noopener noreferrer"
            className="text-green-600 hover:underline font-medium"
          >
            WhatsApp: +234 706 714 3102
          </a>{' '}
          •{' '}
          <a
            href="mailto:binsadeeqb@gmail.com"
            className="text-blue-600 hover:underline font-medium"
          >
            binsadeeqb@gmail.com
          </a>
        </div>
      </div>
    </div>
  );
}