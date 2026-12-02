import './globals.css';

export const metadata = { title: "Check an investor before you pitch", description: "Read what the public record says about the person or firm you are about to pitch." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
