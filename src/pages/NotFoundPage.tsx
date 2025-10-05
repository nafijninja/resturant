import { Home, ArrowLeft } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (page: string) => void;
}

export default function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <div className="page">
      <section className="section">
        <div className="container">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="mb-8">
              <h1 className="text-9xl font-bold text-orange-500 mb-4">404</h1>
              <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
                Page Not Found
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
                This route is not available. Please select a real one.
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                App created by{' '}
                <a
                  href="https://nafij.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-orange-500 hover:text-orange-600 font-semibold underline"
                >
                  Nafij
                </a>
              </p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => onNavigate('home')}
                className="btn-primary flex items-center gap-2"
              >
                <Home size={20} />
                Go to Home
              </button>
              <button
                onClick={() => window.history.back()}
                className="btn-secondary flex items-center gap-2"
              >
                <ArrowLeft size={20} />
                Go Back
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
