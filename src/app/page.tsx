import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function Home() {
  return (
    <div className="min-h-screen bg-white font-sans selection:bg-blue-200">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background Decorative Blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-3xl opacity-60"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-3xl opacity-60"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-blue-50 text-blue-600 font-semibold text-sm mb-6 border border-blue-100">
            ✨ The Smart Way to Write Your Projects
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 tracking-tight mb-8 leading-tight">
            Write with Confidence. <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Defend Your Work.
            </span>
          </h1>
          <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Say goodbye to paying cyber cafés. Our AI-guided platform helps you structure, write, and format your Assignments, Seminars, and Final Projects—ensuring you actually understand your topic.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/register" className="bg-blue-600 text-white px-8 py-4 rounded-full font-bold text-lg shadow-xl shadow-blue-600/30 hover:bg-blue-700 hover:shadow-blue-600/50 transition transform hover:-translate-y-1">
              Start Writing Free
            </Link>
            <Link href="#how-it-works" className="bg-white text-gray-700 border-2 border-gray-200 px-8 py-4 rounded-full font-bold text-lg hover:border-gray-300 hover:bg-gray-50 transition">
              See How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything You Need to Succeed</h2>
            <p className="text-lg text-gray-600">We automate the boring parts (formatting, structuring) so you can focus on the actual learning.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center text-2xl mb-6">📚</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Smart Templates</h3>
              <p className="text-gray-600 leading-relaxed">Instantly generate the correct structure for your Assignment, Seminar, or 5-Chapter Project based on your school's format.</p>
            </div>
            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center text-2xl mb-6">🤖</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">AI Writing Coach</h3>
              <p className="text-gray-600 leading-relaxed">Get stuck? Our AI acts as a tutor, asking guiding questions and giving feedback. It never writes for you—it helps you think.</p>
            </div>
            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center text-2xl mb-6">📄</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">One-Click Formatting</h3>
              <p className="text-gray-600 leading-relaxed">Download your finished work in professionally formatted Word (DOCX) or PDF, complete with cover pages and APA spacing.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Academic Integrity Section (Crucial for your business model) */}
      <section id="ethics" className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">We Don't Write For You. <br/><span className="text-blue-600">We Help You Write.</span></h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                Paying someone to do your assignment is risky, expensive, and you learn nothing. When the external examiner asks you to defend your project, you're left stranded.
              </p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-gray-700">
                  <span className="text-green-500 text-xl">✓</span> Understand your own topic deeply.
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <span className="text-green-500 text-xl">✓</span> Stop wasting money at the cyber café.
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <span className="text-green-500 text-xl">✓</span> Stay safe from plagiarism and AI-detection penalties.
                </li>
              </ul>
            </div>
            <div className="lg:w-1/2 relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-100 to-indigo-100 rounded-3xl transform rotate-3 scale-105 -z-10"></div>
              <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-xl">👨🏾‍🎓</div>
                  <div>
                    <h4 className="font-bold text-gray-900">Student Workspace</h4>
                    <p className="text-sm text-gray-500">Chapter 1: Introduction</p>
                  </div>
                </div>
                <div className="bg-blue-50 p-4 rounded-xl mb-4 border border-blue-100">
                  <p className="text-sm text-blue-800 font-medium mb-1">🤖 AI Coach</p>
                  <p className="text-sm text-gray-700">"You mentioned computers are used in hospitals. What specific problem does this solve for doctors?"</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-sm text-gray-600 font-mono">
                  "Computers help doctors manage patient records..." <br/><br/>
                  <span className="text-gray-400 italic">// Student types their own answer here</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to ace your next project?</h2>
          <p className="text-blue-100 text-lg mb-10">Join students writing better, faster, and smarter.</p>
          <Link href="/register" className="inline-block bg-white text-blue-600 px-10 py-4 rounded-full font-bold text-lg shadow-xl hover:bg-gray-50 transition transform hover:-translate-y-1">
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold">A</div>
            <span className="text-xl font-bold text-white tracking-tight">AcademiaPro</span>
          </div>
          <p className="text-sm text-center">© {new Date().getFullYear()} AcademiaPro. Built for Nigerian Students.</p>
          <div className="flex gap-4 text-sm">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}