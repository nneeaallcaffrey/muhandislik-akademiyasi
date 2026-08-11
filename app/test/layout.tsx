export default function TestLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <main className="lesson">{children}</main>;
}
