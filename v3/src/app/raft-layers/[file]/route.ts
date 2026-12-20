import { diagrams, splitDiagram } from "../diagrams";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return diagrams.map(file => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  return new Response(splitDiagram(file).svg, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8" },
  });
}
