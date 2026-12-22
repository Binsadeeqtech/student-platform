'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewProject() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [institutionType, setInstitutionType] = useState<
    'university' | 'polytechnic' | 'college_edu' | 'college_health'
  >('university');

  const [formData, setFormData] = useState({
    documentType: 'assignment',
    institution: '',
    faculty: '',
    department: '',
    courseName: '',
    level: '',
    questionText: '',
    numberOfPages: 10,
    studentName: '',
    groupName: '',
  });

  const facultyLabel =
    institutionType === 'university'
      ? 'Faculty'
      : institutionType === 'polytechnic'
      ? 'College'
      : 'School';

  const facultyPlaceholder =
    institutionType === 'university'
      ? 'e.g. Faculty of Science'
      : institutionType === 'polytechnic'
      ? 'e.g. College of Science and Technology'
      : 'e.g. School of Education';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await res.json();
    if (res.ok) {
      router.push(`/project/${data.projectId}/write`);
    } else {
      setError(data.error || 'Something went wrong');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-6 px-3 md:py-12 md:px-4">
      <div className="max-w-3xl mx-auto bg-white p-4 md:p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">Create New Project</h1>
          <p className="text-sm md:text-base text-gray-500 mt-1 md:mt-2">Fill out the details below to generate your writing structure.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-3 md:p-4 rounded-lg mb-4 md:mb-6 border border-red-100 flex flex-col sm:flex-row justify-between items-center gap-3 text-sm">
            <span>{error}</span>
            {error.includes('purchase') && (
              <a href="/pricing" className="bg-yellow-500 text-white px-4 py-2 rounded-lg font-bold text-sm whitespace-nowrap hover:bg-yellow-600">
                Buy Credits
              </a>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">Document Type</label>
              <select
                className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black bg-white text-sm md:text-base"
                value={formData.documentType}
                onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
              >
                <option value="assignment">Assignment</option>
                <option value="seminar">Seminar</option>
                <option value="project">Final Project</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">Institution Type</label>
              <select
                className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black bg-white text-sm md:text-base"
                value={institutionType}
                onChange={(e) =>
                  setInstitutionType(
                    e.target.value as 'university' | 'polytechnic' | 'college_edu' | 'college_health'
                  )
                }
              >
                <option value="university">University (Faculty)</option>
                <option value="polytechnic">Polytechnic (College)</option>
                <option value="college_edu">College of Education (School)</option>
                <option value="college_health">College of Health Science (School)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">Institution</label>
              <input
                type="text"
                required
                placeholder="e.g. Hassan Usman Katsina Polytechnic"
                className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black text-sm md:text-base"
                value={formData.institution}
                onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">{facultyLabel}</label>
              <input
                type="text"
                placeholder={facultyPlaceholder}
                className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black text-sm md:text-base"
                value={formData.faculty}
                onChange={(e) => setFormData({ ...formData, faculty: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">Department</label>
              <input
                type="text"
                required
                placeholder="e.g. Computer Science"
                className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black text-sm md:text-base"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">Course Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Intro to Computing"
                className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black text-sm md:text-base"
                value={formData.courseName}
                onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">Level</label>
              <input
                type="text"
                required
                placeholder="e.g. 200"
                className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black text-sm md:text-base"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">Pages</label>
              <input
                type="number"
                required
                className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black text-sm md:text-base"
                value={formData.numberOfPages}
                onChange={(e) => setFormData({ ...formData, numberOfPages: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 p-3 md:p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">Your Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Abdulrahman Abubakar"
                className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black text-sm md:text-base"
                value={formData.studentName}
                onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">Group Name (Optional)</label>
              <input
                type="text"
                placeholder="Leave blank for individual work"
                className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black text-sm md:text-base"
                value={formData.groupName}
                onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1 md:mb-2">Question / Topic</label>
            <textarea
              required
              rows={4}
              placeholder="e.g. What is a computer?"
              className="w-full p-2.5 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black resize-none text-sm md:text-base"
              value={formData.questionText}
              onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
            />
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full bg-blue-600 text-white p-3 md:p-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-bold text-base md:text-lg transition"
          >
            {loading ? 'Generating Structure...' : 'Generate Structure'}
          </button>
        </form>
      </div>
    </div>
  );
}