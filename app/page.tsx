import { Nav } from "@/components/Nav";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { About } from "@/components/About";
import { OtherWork } from "@/components/OtherWork";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { getRepos } from "@/lib/github";

/**
 * Single-page portfolio. This is a server component: it fetches the public
 * GitHub repos at build time (with daily revalidation) and passes them into the
 * "Other work" grid, so no repo data is fetched on the client.
 */
export default async function Home() {
  const repos = await getRepos();

  return (
    <>
      <ScrollProgress />
      <Nav />
      <main id="main">
        <Hero />
        <Projects />
        <About />
        <OtherWork repos={repos} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
