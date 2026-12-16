import './theme.css'
import './style.css'
import { Noto_Sans_Arabic } from "next/font/google"
import LayoutWrapper from "./components/LayoutWrapper"
import {AuthProvider} from '../context/AuthContext'
import {StoreProvider} from '../context/StoreContext';
import {MarketplaceCartProvider} from "../context/MarketplaceCartContext";

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata = {
  title: "T-Shop — La marketplace tunisienne",
  description: "T-Shop, la marketplace en ligne de la Tunisie. Achetez auprès des meilleurs vendeurs : mode, électronique, maison et bien plus.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body id="app-container" className={notoArabic.variable}>
        <AuthProvider>

          <StoreProvider>

            <MarketplaceCartProvider>

              <LayoutWrapper>
                {children}
              </LayoutWrapper>
              
            </MarketplaceCartProvider>

          </StoreProvider>

        </AuthProvider>
      </body>
    </html>
  );
}