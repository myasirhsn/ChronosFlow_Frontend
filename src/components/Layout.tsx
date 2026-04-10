import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { Footer } from './Footer';
import { useAppContext } from '../AppContext';
import { cn } from '../lib/utils';
import { DisabledBanner } from './DisabledBanner';

export const Layout = () => {
  const { appearance } = useAppContext();
  const isCompact = appearance.compactMode;

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Sidebar />
      <TopBar />
      <DisabledBanner />
      <div className="flex-1 flex flex-col">
        <main className={cn(
          "pt-24 px-8 pb-12 transition-all duration-300 flex-1",
          isCompact ? "lg:ml-20" : "lg:ml-64"
        )}>
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};
