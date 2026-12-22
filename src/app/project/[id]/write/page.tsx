'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function WritingWorkspace() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [activeSection, setActiveSection] = useState<any>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  const [aiMessage, setAiMessage] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/projects/${projectId}`)
      .then(res => res.json())
      .then(data => {
        if (data.project) {
          setProject(data.project);
          setSections(data.sections);
          setActiveSection(data.sections[0]);
          setContent(data.sections[0]?.student_content || '');
        }
        setLoading(false);
      });
  }, [projectId]);

  const handleSectionClick = (section: any) => {
    setActiveSection(section);
    setContent(section.student_content || '');
    setAiReply('');
    setShowSidebar(false);
  };

  const handleSave = async () => {
    setSaving(true);
    await fetch(`/api/projects/${projectId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sectionKey: activeSection.section_key, content }),
    });
    setSections(
      sections.map(s =>
        s.section_key === activeSection.section_key ? { ...s, student_content: content } : s
      )
    );
    setSaving(false);
    alert('Saved successfully!');
  };

  const handleAskAI = async () => {
    if (!aiMessage) return;
    setAiLoading(true);
    setAiReply('');
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionTitle: activeSection.section_key,
          prompt: 'Write your content for this section below.',
          studentContent: content,
          studentMessage: aiMessage,
          projectId,
        }),
      });
      const data = await res.json();
      setAiReply(data.reply || data.error || 'Error getting response.');
    } catch (err) {
      setAiReply('Failed to connect to AI.');
    }
    setAiLoading(false);
    setAiMessage('');
  };

  const handleDownload = async (format: 'docx' | 'pdf') => {
    if (format === 'docx') setDownloading(true);
    else setDownloadingPdf(true);

    try {
      const endpoint = format === 'docx' ? '/api/generate-doc' : '/api/generate-pdf';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      });
      if (!res.ok) throw new Error('Download failed');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Project_${projectId}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (error) {
      alert(`Error generating ${format.toUpperCase()}`);
    }

    if (format === 'docx') setDownloading(false);
    else setDownloadingPdf(false);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading workspace...</div>;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b p-3 md:p-4 flex flex-wrap gap-2 justify-between items-center shadow-sm z-10">
        <div className="min-w-0 flex-1">
          <h1 className="text-base md:text-xl font-bold text-gray-800 truncate">{project?.course_name}</h1>
          <p className="text-xs md:text-sm text-gray-500 truncate">Topic: {project?.question_text}</p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="md:hidden bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-xs font-semibold border border-gray-200"
          >
            ☰ Sections
          </button>
          <button
            onClick={() => handleDownload('pdf')}
            disabled={downloadingPdf}
            className="bg-red-50 text-red-600 border border-red-200 px-3 py-2 rounded-lg text-xs md:text-sm font-semibold hover:bg-red-100 disabled:bg-gray-100 transition"
          >
            {downloadingPdf ? '...' : '📄 PDF'}
          </button>
          <button
            onClick={() => handleDownload('docx')}
            disabled={downloading}
            className="bg-green-50 text-green-700 border border-green-200 px-3 py-2 rounded-lg text-xs md:text-sm font-semibold hover:bg-green-100 disabled:bg-gray-100 transition"
          >
            {downloading ? '...' : '📝 DOCX'}
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-xs md:text-sm text-gray-500 hover:text-gray-800 font-medium"
          >
            ← Dashboard
          </button>
          <button
            onClick={handleLogout}
            className="text-xs md:text-sm text-red-500 hover:text-red-700 font-medium border-l pl-2 md:pl-4 border-gray-300"
          >
            Sign Out
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {showSidebar && (
          <div className="fixed inset-0 bg-black/40 z-20 md:hidden" onClick={() => setShowSidebar(false)} />
        )}

        <aside
          className={`bg-white border-r overflow-y-auto w-64 flex-shrink-0 fixed md:static inset-y-0 left-0 z-30 transform transition-transform md:transform-none ${
            showSidebar ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          <div className="p-4 md:p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sections</h2>
              <button onClick={() => setShowSidebar(false)} className="md:hidden text-gray-500 text-lg">✕</button>
            </div>
            <ul className="space-y-1">
              {sections.map((section) => (
                <li key={section.id}>
                  <button
                    onClick={() => handleSectionClick(section)}
                    className={`w-full text-left px-3 md:px-4 py-2.5 md:py-3 rounded-lg text-xs md:text-sm transition-colors ${
                      activeSection?.id === section.id
                        ? 'bg-blue-50 text-blue-700 font-bold border-l-4 border-blue-600'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="truncate">
                        {section.section_key
                          .replace(/_/g, ' ')
                          .replace(/\b\w/g, (c: string) => c.toUpperCase())}
                      </span>
                      {section.student_content && <span className="text-green-500">✓</span>}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <main className="flex-1 p-3 md:p-8 overflow-y-auto w-full min-w-0">
          {activeSection ? (
            <div className="max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3 mb-4 md:mb-6">
                <h2 className="text-xl md:text-3xl font-bold text-gray-800 capitalize break-words">
                  {activeSection.section_key.replace(/_/g, ' ')}
                </h2>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-blue-600 text-white px-4 md:px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 shadow-sm transition font-medium text-sm"
                >
                  {saving ? 'Saving...' : 'Save Section'}
                </button>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 text-gray-700 p-4 md:p-6 rounded-xl mb-4 md:mb-6 shadow-sm">
                <div className="flex items-center gap-2 mb-3 md:mb-4">
                  <span className="text-xl md:text-2xl">🤖</span>
                  <div>
                    <h3 className="font-bold text-blue-900 text-sm md:text-base">Academic AI</h3>
                    <p className="text-xs text-blue-700">
                      Ask a question and get a professional academic answer with recent citations.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Ask Academic AI (e.g., 'What is Computer?')"
                    className="flex-1 p-2.5 md:p-3 border border-blue-200 rounded-lg text-black text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={aiMessage}
                    onChange={(e) => setAiMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
                  />
                  <button
                    onClick={handleAskAI}
                    disabled={aiLoading}
                    className="bg-indigo-600 text-white px-4 md:px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-indigo-700 disabled:bg-gray-400 shadow-sm transition"
                  >
                    {aiLoading ? 'Thinking...' : 'Academic AI'}
                  </button>
                </div>

                {aiReply && (
                  <div className="mt-3 md:mt-4 p-3 md:p-4 bg-white border border-blue-100 rounded-lg shadow-sm text-gray-800 whitespace-pre-wrap text-xs md:text-sm leading-relaxed max-h-80 overflow-y-auto">
                    {aiReply
                      .replace(/^#{1,6}\s*/gm, '')
                      .replace(/\*\*(.*?)\*\*/g, '$1')
                      .replace(/\*(.*?)\*/g, '$1')}
                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={() => {
                          const cleaned = aiReply
                            .replace(/^#{1,6}\s*/gm, '')
                            .replace(/\*\*(.*?)\*\*/g, '$1')
                            .replace(/\*(.*?)\*/g, '$1');
                          setContent((prev) => (prev ? `${prev}\n\n${cleaned}` : cleaned));
                        }}
                        className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700"
                      >
                        Copy to Writing Box
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full h-80 md:h-[500px] p-4 md:p-6 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 resize-none shadow-sm text-sm md:text-lg leading-relaxed"
                placeholder="Start writing here..."
              />
            </div>
          ) : (
            <div className="text-center text-gray-500 mt-20">No sections found for this project.</div>
          )}
        </main>
      </div>
    </div>
  );
}