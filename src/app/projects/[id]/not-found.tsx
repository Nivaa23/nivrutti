import Link from "next/link";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";

export default function ProjectNotFound() {
  return (
    <div style={{ background: "#E4E4E4", minHeight: "100vh" }}>
      <Navigation />
      <main className="container" style={{ padding: "180px 0", textAlign: "center", minHeight: "80vh" }}>
        <h1 className="h1">Project Not Found</h1>
        <p className="body-large" style={{ margin: "24px 0" }}>
          The case study you are looking for does not exist.
        </p>
        <Link href="/projects" className="btn btn-primary">
          Back to Projects
        </Link>
      </main>
      <Footer />
    </div>
  );
}
