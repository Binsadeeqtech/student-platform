import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function Home() {
  return (
    <div className="min-h-screen bg-white font-sans selection:bg-blue-200">
      <Navbar />

      <section className="relative pt-32 pb-16 lg:pt-40 lg:pb-24 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-3xl opacity-60"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-3xl opacity-60"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-blue-50 text-blue-600 font-semibold text-xs sm:text-sm mb-6 border border-blue-100">
            ✨ Smarter Academic Writing Starts Here
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight mb-8 leading-tight">
            WELCOME TO{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              EDUCATION ASSISTANCE PLATFORM
            </span>
          </h1>

          <p className="mt-4 text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Structure, write, check plagiarism, and format your Assignments, Seminars, and Final Projects in minutes—with an Academic AI that helps you understand every step.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/register" className="bg-blue-600 text-white px-8 py-4 rounded-full font-bold text-base sm:text-lg shadow-xl shadow-blue-600/30 hover:bg-blue-700 hover:shadow-blue-600/50 transition transform hover:-translate-y-1">
              Start Writing Free
            </Link>
            <Link href="#how-it-works" className="bg-white text-gray-700 border-2 border-gray-200 px-8 py-4 rounded-full font-bold text-base sm:text-lg hover:border-gray-300 hover:bg-gray-50 transition">
              See How It Works
            </Link>
          </div>
        </div>
      </section>

      <section id="features" className="py-16 md:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Everything You Need to Succeed</h2>
            <p className="text-base md:text-lg text-gray-600">We automate the boring parts (formatting, structuring) so you can focus on the actual learning.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center text-2xl mb-6">📚</div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-3">Smart Templates</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">Instantly generate the correct structure for your Assignment, Seminar, or 5-Chapter Project based on your school's format.</p>
            </div>
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center text-2xl mb-6">🤖</div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-3">Academic AI</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">Get section-by-section academic answers with recent APA 7th citations, tailored to your topic and page count.</p>
            </div>
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center text-2xl mb-6">📄</div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-3">One-Click Formatting</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">Download your finished work in professionally formatted Word (DOCX) or PDF, complete with cover pages and APA spacing.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="ethics" className="py-16 md:py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-10 md:gap-16">
            <div className="lg:w-1/2">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                We Don't Write For You. <br />
                <span className="text-blue-600">We Help You Write.</span>
              </h2>
              <p className="text-base md:text-lg text-gray-600 mb-6 leading-relaxed">
                Copying or paying someone to do your assignment is risky, expensive, and you learn nothing. When the external examiner asks you to defend your project, you're left stranded.
              </p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-gray-700 text-sm md:text-base">
                  <span className="text-green-500 text-xl">✓</span> Understand your own topic deeply.
                </li>
                <li className="flex items-center gap-3 text-gray-700 text-sm md:text-base">
                  <span className="text-green-500 text-xl">✓</span> Save time and money on formatting and typing.
                </li>
                <li className="flex items-center gap-3 text-gray-700 text-sm md:text-base">
                  <span className="text-green-500 text-xl">✓</span> Stay safe from plagiarism and AI-detection penalties.
                </li>
              </ul>
            </div>
            <div className="lg:w-1/2 relative w-full">
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-100 to-indigo-100 rounded-3xl transform rotate-3 scale-105 -z-10"></div>
              <div className="bg-white p-5 md:p-8 rounded-3xl shadow-xl border border-gray-100">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-xl">👨🏾‍🎓</div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm md:text-base">Student Workspace</h4>
                    <p className="text-xs md:text-sm text-gray-500">Chapter 1: Introduction</p>
                  </div>
                </div>
                <div className="bg-blue-50 p-3 md:p-4 rounded-xl mb-4 border border-blue-100">
                  <p className="text-xs md:text-sm text-blue-800 font-medium mb-1">🤖 Academic AI</p>
                  <p className="text-xs md:text-sm text-gray-700">"Computers are used in hospitals. What specific problem does this solve for doctors?"</p>
                </div>
                <div className="bg-gray-50 p-3 md:p-4 rounded-xl border border-gray-200 text-xs md:text-sm text-gray-600 font-mono">
                  "Computers help doctors manage patient records..." <br /><br />
                  <span className="text-gray-400 italic">// Student types their own answer here</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-2xl md:text-4xl font-bold text-white mb-4 md:mb-6">Ready to ace your next project?</h2>
          <p className="text-blue-100 text-base md:text-lg mb-8 md:mb-10">Join students writing better, faster, and smarter.</p>
          <Link href="/register" className="inline-block bg-white text-blue-600 px-8 md:px-10 py-3 md:py-4 rounded-full font-bold text-base md:text-lg shadow-xl hover:bg-gray-50 transition transform hover:-translate-y-1">
            Create Free Account
          </Link>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold">E</div>
              <span className="text-base md:text-lg font-bold text-white tracking-tight">
                Education Assistance Platform
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 text-xs md:text-sm text-center">
              <a
                href="https://wa.me/2347067143102"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-green-400 transition flex items-center justify-center gap-2"
              >
                💬 WhatsApp: +234 706 714 3102
              </a>
              <a
                href="mailto:binsadeeqb@gmail.com"
                className="hover:text-blue-400 transition flex items-center justify-center gap-2"
              >
                ✉️ binsadeeqb@gmail.com
              </a>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs md:text-sm text-center">© 2025 Education Assistance Platform. Built for Nigerian Students.</p>
            <div className="flex gap-4 text-xs md:text-sm">
              <a href="/pricing" className="hover:text-white transition">Pricing</a>
              <a href="/plagiarism" className="hover:text-white transition">Plagiarism Checker</a>
              <a
                href="https://wa.me/2347067143102"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition"
              >
                Support
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}