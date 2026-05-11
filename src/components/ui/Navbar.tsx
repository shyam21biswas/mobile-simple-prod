import { Menu, Sparkles } from 'lucide-react';
import { Container } from '../layout/Container';
import { Button } from './Button';

interface NavbarProps {
  onMenuClick?: () => void;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  primaryActionLabel?: string;
  secondaryActionLabel?: string;
}

export function Navbar({
  onMenuClick,
  onPrimaryAction,
  onSecondaryAction,
  primaryActionLabel = 'Get started',
  secondaryActionLabel = 'Try demo',
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
      <Container className="flex h-18 items-center justify-between py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-white shadow-glow">
            <Sparkles size={18} />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-slate-900">BoardEasy</p>
            <p className="text-xs text-slate-500">Nearest boarding point, instantly</p>
          </div>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" size="sm">
            Product
          </Button>
          <Button variant="ghost" size="sm" onClick={onSecondaryAction}>
            {secondaryActionLabel}
          </Button>
          <Button size="sm" onClick={onPrimaryAction}>
            {primaryActionLabel}
          </Button>
        </div>

        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 md:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
      </Container>
    </header>
  );
}
