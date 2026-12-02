import './globals.css';

export const metadata = { title: "Counterparty check before you sign", description: "Read what the public record says about the business or owner on the other side of a commercial deal." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
