import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              E
            </div>
            <span className="text-base sm:text-lg md:text-2xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Education Assistance Platform
            </span>
          </div>
          <div className="hidden lg:flex items-center space-x-8">
            <a href="#features" className="text-gray-600 hover:text-blue-600 font-medium transition">Features</a>
            <a href="#how-it-works" className="text-gray-600 hover:text-blue-600 font-medium transition">How it Works</a>
            <a href="#ethics" className="text-gray-600 hover:text-blue-600 font-medium transition">Academic Integrity</a>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <Link href="/login" className="text-gray-700 hover:text-blue-600 font-semibold px-2 sm:px-4 py-2 transition text-sm sm:text-base">
              Login
            </Link>
            <Link href="/register" className="bg-blue-600 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-full font-semibold shadow-lg shadow-blue-600/30 hover:bg-blue-700 hover:shadow-blue-600/50 transition transform hover:-translate-y-0.5 text-sm sm:text-base">
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}