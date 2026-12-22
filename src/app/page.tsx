import type { Metadata } from "next";
import ContactCta from "@/components/ContactCta";
import Faqs from "@/components/Faqs";
import Footer from "@/components/Footer";
import Gateway from "@/components/Gateway";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import FeaturedProjects from "@/components/FeaturedProjects";
import Projects from "@/components/Projects";
import Services from "@/components/Services";
import WhyMontenegro from "@/components/WhyMontenegro";
import { siteUrl } from "@/content/site";
import { getHome, getProjectsSection, getSeo, getServicesSection, seoMetadata } from "@/sanity/content";
import { JsonLd } from "@/lib/schema";

export const generateMetadata = (): Promise<Metadata> => seoMetadata("/");

export default async function Home() {
  const [pageSeo, home, projects, services] = await Promise.all([getSeo("/"), getHome(), getProjectsSection(), getServicesSection()]);
  return (
    <>
      {/* Rendered here rather than via metadata, which always drops the root URL's trailing slash.
          React hoists it into <head>. */}
      <link rel="canonical" href={`${siteUrl}/`} />
      <JsonLd
        path="/"
        name={pageSeo.title ?? ""}
        description={pageSeo.description ?? ""}
      />
      <main>
        <Header />
        <Hero hero={home.hero} />
        <FeaturedProjects projects={projects.items} />
        <WhyMontenegro />
        <Services services={services} />
        <Gateway gateway={home.gateway} />
        <Projects projects={projects} />
        <ContactCta brochure />
        <Faqs faqs={home.faqs} />
      </main>
      <Footer />
    </>
  );
}
