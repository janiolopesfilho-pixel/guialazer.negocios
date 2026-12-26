import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { Header } from "./components/Header";
import { ReelsSection } from "./sections/ReelsSection";
import { GallerySection } from "./sections/GallerySection";

export default function App() {
  return (
    // LazyMotion + `m`: bundle menor. reducedMotion respeita a preferência do sistema.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <Header />
        <main>
          <ReelsSection />
          <GallerySection />
        </main>
      </MotionConfig>
    </LazyMotion>
  );
}
