import './globals.css';
import { Providers } from './providers';
import { MobileFrame } from '@/components/layout/MobileFrame';

export const metadata = {
  title: 'PixTale - Visual Social Platform',
  description: 'Share your visual moments with the world on PixTale',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" />
      </head>
      <body>
        <Providers>
          <MobileFrame>{children}</MobileFrame>
        </Providers>
      </body>
    </html>
  );
}
