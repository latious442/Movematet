import "./globals.css";
import Navbar from "../components/Navbar";

export const metadata = {
  title: "DormMate — Student Marketplace",
  description: "Find affordable dorm essentials from students near you.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}</body>
    </html>
  );
}
