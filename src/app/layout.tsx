import './globals.css';
export const metadata = { title: 'GTM Intelligence OS', description: 'AI-powered go-to-market automation' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
