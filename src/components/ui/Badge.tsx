interface BadgeProps {
  label: string;
  variant?: 'primary' | 'gold';
}

export default function Badge({ label, variant = 'primary' }: BadgeProps) {
  const styles = {
    primary: 'bg-primary text-white',
    gold: 'bg-amber-400 text-amber-900',
  };
  return (
    <span className={`inline-block text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${styles[variant]}`}>
      {label}
    </span>
  );
}
