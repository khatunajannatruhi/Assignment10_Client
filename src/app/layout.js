import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/AuthContext';
import { AiChatbotWidget } from '@/components/ai/AiChatbotWidget';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata = {
  title: 'EcoSort — Smart Waste Collection & Recycling Platform',
  description:
    'Request smart waste collection, track doorstep pickups, pay verified fees transparently, and monitor recycling impact with EcoSort.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-background text-foreground antialiased">
        <AuthProvider>
          {children}
          <AiChatbotWidget />
          <Toaster position="top-right" richColors toastOptions={{ style: { borderRadius: '12px' } }} />
        </AuthProvider>
      </body>
    </html>
  );
}
