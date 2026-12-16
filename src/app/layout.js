import "./globals.css";
import ClientLayout from "@/components/ClientLayout";
import { assetUrl } from "@/lib/assets";

export const metadata = {
  title: "T-Flex Fashion | Custom T-Shirt Printing Studio & Luxury Streetwear",
  description:
    "Design and print custom heavyweight streetwear in India. Interactive 2D customizer studio, 240–420 GSM combed cotton blanks, and UltraHD 1200 DPI DTG printing.",
  keywords:
    "custom t-shirt printing india, oversized t-shirt, t-flex fashion, DTG print, streetwear studio, custom hoodie",
  icons: {
    icon: assetUrl("/favicon.ico"),
    apple: assetUrl("/images/tflex-icon.png")
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href={assetUrl("/favicon.ico")} />
        <link rel="apple-touch-icon" href={assetUrl("/images/tflex-icon.png")} />
      </head>
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
