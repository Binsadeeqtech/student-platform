'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Dashboard() {
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [credits, setCredits] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/projects/list')
      .then(res => res.json())
      .then(data => {
        if (data.projects) setProjects(data.projects);
        setLoading(false);
      });

    fetch('/api/user')
      .then(res => res.json())
      .then(data => {
        if (data.user) setCredits(data.user.credits);
      });
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex flex-col md:flex-row md:flex-wrap gap-4 md:justify-between md:items-center mb-6 md:mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">My Workspace</h1>
            <p className="text-sm md:text-base text-gray-500">Manage your assignments, seminars, and projects.</p>
          </div>
          
          <div className="flex flex-wrap gap-2 md:gap-3 items-center">
            <div className="bg-blue-50 text-blue-700 px-3 md:px-4 py-2 md:py-2.5 rounded-lg font-bold border border-blue-100 text-sm md:text-base">
              Credits: {credits ?? '...'}
            </div>
            <Link
              href="/plagiarism"
              className="bg-purple-600 text-white px-3 md:px-5 py-2 md:py-2.5 rounded-lg font-bold shadow-sm hover:bg-purple-700 transition text-sm md:text-base"
            >
              🔍 Plagiarism
            </Link>
            <Link
              href="/pricing"
              className="bg-yellow-500 text-white px-3 md:px-5 py-2 md:py-2.5 rounded-lg font-bold shadow-sm hover:bg-yellow-600 transition text-sm md:text-base"
            >
              Buy Credits
            </Link>
            <Link
              href="/project/new"
              className="bg-blue-600 text-white px-4 md:px-6 py-2 md:py-2.5 rounded-lg font-bold shadow hover:bg-blue-700 transition text-sm md:text-base"
            >
              + New Project
            </Link>
            <button
              onClick={handleLogout}
              className="bg-white border border-gray-300 text-gray-700 px-3 md:px-5 py-2 md:py-2.5 rounded-lg font-bold shadow-sm hover:bg-gray-50 transition text-sm md:text-base"
            >
              Sign Out
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center text-gray-500 py-10">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="bg-white p-6 md:p-10 rounded-xl shadow-sm text-center">
            <h3 className="text-lg md:text-xl font-semibold text-gray-700 mb-2">No projects yet</h3>
            <p className="text-sm md:text-base text-gray-500 mb-6">Start by creating your first assignment or seminar.</p>
            <Link href="/project/new" className="text-blue-600 hover:underline font-semibold">
              Create Project →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {projects.map(project => (
              <div
                key={project.id}
                className="bg-white rounded-xl shadow-sm p-4 md:p-6 flex flex-col justify-between border border-gray-100 hover:shadow-md transition"
              >
                <div>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded uppercase tracking-wide">
                    {project.document_type || 'Project'}
                  </span>
                  <h3 className="text-base md:text-lg font-bold text-gray-800 mt-3 line-clamp-2">
                    {project.question_text}
                  </h3>
                  <p className="text-xs md:text-sm text-gray-500 mt-1">
                    {project.course_name} • Level {project.level}
                  </p>
                </div>
                <div className="mt-4 md:mt-6 flex justify-between items-center">
                  <span className="text-xs text-gray-400">
                    {new Date(project.created_at).toLocaleDateString()}
                  </span>
                  <Link
                    href={`/project/${project.id}/write`}
                    className="text-xs md:text-sm font-semibold text-blue-600 hover:text-blue-800"
                  >
                    Open Workspace →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 md:mt-12 bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <h3 className="font-bold text-gray-800 mb-2 text-sm md:text-base">Need Help or Have an Enquiry?</h3>
          <p className="text-xs md:text-sm text-gray-500 mb-4">
            Contact our support team on WhatsApp or email.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 md:gap-4">
            <a
              href="https://wa.me/2347067143102"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 text-white px-4 md:px-5 py-2 md:py-2.5 rounded-lg font-semibold hover:bg-green-600 transition text-sm"
            >
              💬 WhatsApp: +234 706 714 3102
            </a>
            <a
              href="mailto:binsadeeqb@gmail.com"
              className="bg-blue-600 text-white px-4 md:px-5 py-2 md:py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition text-sm"
            >
              ✉️ Email Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}