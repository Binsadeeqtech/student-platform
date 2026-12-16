'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Pricing() {
  const router = useRouter();
  const [credits, setCredits] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/user')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setCredits(data.user.credits);
      });
  }, []);

  const handleBuy = async () => {
    alert('Payment is not yet active. Each account is currently limited to 1 free credit.');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto text-center mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900">Upgrade Your Account</h1>
        <p className="text-gray-600 mt-4 text-lg">
          You currently have{' '}
          <span className="font-bold text-blue-600">{credits ?? '...'} credit(s)</span> remaining.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {/* Plan 1 */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Single Project</h2>
            <p className="text-4xl font-extrabold text-gray-900 mt-4">₦1,500</p>
            <p className="text-gray-500 mt-2">1 Credit</p>
            <ul className="mt-6 space-y-2 text-sm text-gray-600">
              <li>✓ One full project or seminar</li>
              <li>✓ AI Writing Assistant</li>
              <li>✓ DOCX & PDF Download</li>
            </ul>
          </div>
          <button
            disabled={loading}
            onClick={handleBuy}
            className="mt-8 w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Processing...' : 'Buy 1 Credit'}
          </button>
        </div>

        {/* Plan 2 */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-blue-600 flex flex-col justify-between relative">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
            MOST POPULAR
          </span>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Student Pack</h2>
            <p className="text-4xl font-extrabold text-blue-600 mt-4">₦6,000</p>
            <p className="text-gray-500 mt-2">5 Credits</p>
            <ul className="mt-6 space-y-2 text-sm text-gray-600">
              <li>✓ Five projects/seminars</li>
              <li>✓ Save ₦1,500</li>
              <li>✓ AI Writing Assistant</li>
              <li>✓ DOCX & PDF Download</li>
            </ul>
          </div>
          <button
            disabled={loading}
            onClick={handleBuy}
            className="mt-8 w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Processing...' : 'Buy 5 Credits'}
          </button>
        </div>

        {/* Plan 3 */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Final Year Pack</h2>
            <p className="text-4xl font-extrabold text-gray-900 mt-4">₦10,000</p>
            <p className="text-gray-500 mt-2">10 Credits</p>
            <ul className="mt-6 space-y-2 text-sm text-gray-600">
              <li>✓ Ten projects/seminars</li>
              <li>✓ Save ₦5,000</li>
              <li>✓ AI Writing Assistant</li>
              <li>✓ DOCX & PDF Download</li>
            </ul>
          </div>
          <button
            disabled={loading}
            onClick={handleBuy}
            className="mt-8 w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Processing...' : 'Buy 10 Credits'}
          </button>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl max-w-2xl mx-auto mt-8 text-center">
        <strong>Note:</strong> Payment is not yet active. Each account is currently limited to 1 free credit.
      </div>

      <div className="text-center mt-8">
        <button onClick={() => router.push('/dashboard')} className="text-blue-600 hover:underline font-medium">
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}