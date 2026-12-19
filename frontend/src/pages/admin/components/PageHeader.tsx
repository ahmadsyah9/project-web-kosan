interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children?: React.ReactNode;
}

export default function PageHeader({
  title,
  subtitle,
  eyebrow = "Pengelolaan kos",
  children,
}: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
      <div className="flex-1">
        <p className="text-xs font-semibold text-pink-500 uppercase tracking-wide mb-2">
          {eyebrow}
        </p>
        <h1 className="text-3xl md:text-4xl font-semibold text-gray-900 mb-1">
          {title}
        </h1>
        {subtitle && <p className="text-sm text-gray-600">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}