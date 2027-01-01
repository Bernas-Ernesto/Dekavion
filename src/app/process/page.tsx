import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { graph, webPage } from "@/lib/structured-data";
import { processSteps } from "@/lib/site";
import { CtaBand, PageHero } from "@/components/ui";
import { ProcessFlow } from "@/components/process-flow";

const description =
  "How Dekavion takes your website from first idea to launch in five clear steps: discover, design, build, launch and grow, with no surprises along the way.";

export const metadata: Metadata = pageMetadata({ title: "Process", description, path: "/process" });

export default function ProcessPage() {
  return (
    <>
      <JsonLd data={graph(webPage({ type: "WebPage", name: "Process", description, path: "/process" }))} />
      <PageHero
        title="Clear steps. No surprises."
        intro="You always know what’s happening, what’s next, and what you’ll get. Scroll to follow a Dekavion project from first idea to launch."
      />
      <ProcessFlow steps={processSteps} />
      <CtaBand />
    </>
  );
}
