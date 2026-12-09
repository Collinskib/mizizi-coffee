import CinematicExperience from '@/components/CinematicExperience';
import Navigation from '@/components/Navigation';
import WebsiteSections from '@/components/WebsiteSections';

export default function Home() {
  return (
    <>
      <Navigation />
      <main id="main-content">
        <CinematicExperience />
        <WebsiteSections />
      </main>
    </>
  );
}
