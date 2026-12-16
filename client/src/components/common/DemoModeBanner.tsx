import { DEMO_MODE_NOTE, useDemoMode } from '../../services/demoMode';

export default function DemoModeBanner({ variant = 'banner' }: { variant?: 'banner' | 'inline' }) {
  const demo = useDemoMode((s) => s.demo);
  if (!demo) return null;

  if (variant === 'inline') {
    return (
      <div role="status" className="text-sm text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-500/10 px-4 py-2 rounded-xl">
        {DEMO_MODE_NOTE}
      </div>
    );
  }

  return (
    <div role="status" className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-2 text-center text-sm font-medium text-amber-800 dark:text-amber-200">
      {DEMO_MODE_NOTE}
    </div>
  );
}
