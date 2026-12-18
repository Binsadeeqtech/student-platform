'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function AdminPage() {
  const [secret, setSecret] = useState('');
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Credit management state
  const [creditEmail, setCreditEmail] = useState('');
  const [creditAmount, setCreditAmount] = useState('');
  const [creditMsg, setCreditMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminSecret: secret }),
    });

    const result = await res.json();
    if (res.ok) {
      setData(result);
    } else {
      setError(result.error || 'Failed to load');
    }
    setLoading(false);
  };

  const refreshData = async () => {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminSecret: secret }),
    });
    const result = await res.json();
    if (res.ok) setData(result);
  };

  const handleAddCredits = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreditMsg('');
    setError('');

    const amount = Number(creditAmount);
    if (!creditEmail || isNaN(amount)) {
      setError('Please enter a valid email and credit amount');
      return;
    }

    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        adminSecret: secret,
        action: 'addCredits',
        userEmail: creditEmail.trim(),
        creditsToAdd: amount,
      }),
    });

    const result = await res.json();
    if (res.ok) {
      setCreditMsg(result.message || 'Credits updated successfully');
      setCreditEmail('');
      setCreditAmount('');
      refreshData();
    } else {
      setError(result.error || 'Failed to update credits');
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="bg-white p-8 rounded-xl shadow-md max-w-md w-full">
          <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">Admin Access</h1>
          {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm">{error}</div>}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Admin Secret Key</label>
              <input
                type="password"
                required
                className="w-full p-3 border border-gray-300 rounded-lg text-black"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
              />
            </div>
            <button
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Checking...' : 'Enter Admin Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500">Monitor students and platform activity</p>
          </div>
          <Link href="/dashboard" className="text-blue-600 hover:underline text-sm font-medium">
            ← Back to Student Dashboard
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 border border-red-100">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Total Registered Students</p>
            <p className="text-4xl font-extrabold text-blue-600 mt-2">{data.stats.totalUsers}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Total Projects Created</p>
            <p className="text-4xl font-extrabold text-indigo-600 mt-2">{data.stats.totalProjects}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Total Sections Written</p>
            <p className="text-4xl font-extrabold text-green-600 mt-2">{data.stats.totalSections}</p>
          </div>
        </div>

        {/* Give Credits Form */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Manage Student Credits</h2>
          <p className="text-sm text-gray-500 mb-4">
            Add credits to a student account (use negative number to subtract).
          </p>

          {creditMsg && (
            <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4 text-sm border border-green-100">
              {creditMsg}
            </div>
          )}

          <form onSubmit={handleAddCredits} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder="Student email"
              required
              className="flex-1 p-3 border border-gray-300 rounded-lg text-black"
              value={creditEmail}
              onChange={(e) => setCreditEmail(e.target.value)}
            />
            <input
              type="number"
              placeholder="Credits (e.g. 5 or -1)"
              required
              className="w-full sm:w-48 p-3 border border-gray-300 rounded-lg text-black"
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
            />
            <button
              type="submit"
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 whitespace-nowrap"
            >
              Update Credits
            </button>
          </form>
        </div>

        {/* Recent Users */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 overflow-x-auto">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Students</h2>
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
              <tr>
                <th className="p-3">Email</th>
                <th className="p-3">Institution</th>
                <th className="p-3">Reg No</th>
                <th className="p-3">Credits</th>
                <th className="p-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.users.map((u: any) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="p-3 font-medium text-gray-900">{u.email}</td>
                  <td className="p-3">{u.institution || '-'}</td>
                  <td className="p-3">{u.registration_number || '-'}</td>
                  <td className="p-3">
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">
                      {u.credits}
                    </span>
                  </td>
                  <td className="p-3">{new Date(u.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Projects */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Projects</h2>
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
              <tr>
                <th className="p-3">Student Email</th>
                <th className="p-3">Type</th>
                <th className="p-3">Course</th>
                <th className="p-3">Topic</th>
                <th className="p-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.projects.map((p: any) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="p-3 font-medium text-gray-900">{p.email || 'Unknown'}</td>
                  <td className="p-3 capitalize">{p.document_type || '-'}</td>
                  <td className="p-3">{p.course_name}</td>
                  <td className="p-3 max-w-xs truncate">{p.question_text}</td>
                  <td className="p-3">{new Date(p.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}