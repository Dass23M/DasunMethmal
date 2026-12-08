import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Console | Dasun Methmal',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[1050] bg-[#080808] text-white overflow-y-auto font-body">
      {children}
    </div>
  );
}
