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

  const handleBuy = async (creditsToAdd: number, amount: number) => {
    setLoading(true);
    const res = await fetch('/api/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creditsToAdd, amount }),
    });

    const data = await res.json();
    if (res.ok && data.checkoutUrl) {
      window.location.href = data.checkoutUrl;
    } else {
      alert(data.error || 'Payment initialization failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-3 md:py-12 md:px-4">
      <div className="max-w-4xl mx-auto text-center mb-8 md:mb-12">
        <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900">Upgrade Your Account</h1>
        <p className="text-gray-600 mt-2 md:mt-4 text-base md:text-lg">
          You currently have <span className="font-bold text-blue-600">{credits ?? '...'} credit(s)</span> remaining.
        </p>
        <p className="text-xs md:text-sm text-gray-500 mt-2">
          <strong>1 Credit = ₦300</strong> • Assignment = 1 Credit • Seminar = 3 Credits • Project = 5 Credits
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 max-w-5xl mx-auto">
        <div className="bg-white p-5 md:p-8 rounded-2xl shadow-sm border border-gray-200 flex flex-col justify-between">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-gray-900">Starter</h2>
            <p className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2 md:mt-4">₦300</p>
            <p className="text-gray-500 mt-1 md:mt-2 text-sm md:text-base">1 Credit</p>
            <ul className="mt-4 md:mt-6 space-y-2 text-xs md:text-sm text-gray-600">
              <li>✓ 1 Assignment</li>
              <li>✓ AI Writing Assistant</li>
              <li>✓ DOCX & PDF Download</li>
            </ul>
          </div>
          <button
            disabled={loading}
            onClick={() => handleBuy(1, 300)}
            className="mt-6 md:mt-8 w-full bg-blue-600 text-white py-2.5 md:py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400 text-sm md:text-base"
          >
            {loading ? 'Processing...' : 'Buy 1 Credit — ₦300'}
          </button>
        </div>

        <div className="bg-white p-5 md:p-8 rounded-2xl shadow-lg border-2 border-blue-600 flex flex-col justify-between relative">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
            MOST POPULAR
          </span>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-gray-900">Project Pack</h2>
            <p className="text-3xl md:text-4xl font-extrabold text-blue-600 mt-2 md:mt-4">₦1,500</p>
            <p className="text-gray-500 mt-1 md:mt-2 text-sm md:text-base">5 Credits</p>
            <ul className="mt-4 md:mt-6 space-y-2 text-xs md:text-sm text-gray-600">
              <li>✓ 1 Final Project (5 Credits)</li>
              <li>✓ Or 5 Assignments</li>
              <li>✓ AI Writing Assistant</li>
              <li>✓ DOCX & PDF Download</li>
            </ul>
          </div>
          <button
            disabled={loading}
            onClick={() => handleBuy(5, 1500)}
            className="mt-6 md:mt-8 w-full bg-blue-600 text-white py-2.5 md:py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400 text-sm md:text-base"
          >
            {loading ? 'Processing...' : 'Buy 5 Credits — ₦1,500'}
          </button>
        </div>

        <div className="bg-white p-5 md:p-8 rounded-2xl shadow-sm border border-gray-200 flex flex-col justify-between">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-gray-900">Semester Pack</h2>
            <p className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2 md:mt-4">₦3,000</p>
            <p className="text-gray-500 mt-1 md:mt-2 text-sm md:text-base">10 Credits</p>
            <ul className="mt-4 md:mt-6 space-y-2 text-xs md:text-sm text-gray-600">
              <li>✓ 2 Final Projects</li>
              <li>✓ Or 3 Seminars + 1 Assignment</li>
              <li>✓ Or 10 Assignments</li>
              <li>✓ AI Writing Assistant</li>
              <li>✓ DOCX & PDF Download</li>
            </ul>
          </div>
          <button
            disabled={loading}
            onClick={() => handleBuy(10, 3000)}
            className="mt-6 md:mt-8 w-full bg-blue-600 text-white py-2.5 md:py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400 text-sm md:text-base"
          >
            {loading ? 'Processing...' : 'Buy 10 Credits — ₦3,000'}
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto mt-6 md:mt-8 bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100 text-center">
        <h3 className="font-bold text-gray-800 mb-2 text-sm md:text-base">Need Help Buying Credits?</h3>
        <p className="text-xs md:text-sm text-gray-500 mb-4">
          Contact support on WhatsApp or email for payment help.
        </p>
        <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-2 md:gap-3">
          <a
            href="https://wa.me/2347067143102"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition text-xs md:text-sm"
          >
            💬 WhatsApp: +234 706 714 3102
          </a>
          <a
            href="mailto:binsadeeqb@gmail.com"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition text-xs md:text-sm"
          >
            ✉️ binsadeeqb@gmail.com
          </a>
        </div>
      </div>

      <div className="text-center mt-6 md:mt-8">
        <button
          onClick={() => router.push('/dashboard')}
          className="text-blue-600 hover:underline font-medium text-sm"
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}