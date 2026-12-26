import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AreaDetail } from "@/components/journey/parent/AreaDetail";
import type { AreaId } from "@/lib/journey/types";

const AREAS: readonly string[] = ["hoc", "suy_luan", "tu_lap", "cam_xuc", "thich"] satisfies AreaId[];

export default async function Page({ params }: { params: Promise<{ mat: string }> }) {
  const { mat } = await params;
  if (!AREAS.includes(mat)) notFound();
  return <Suspense><AreaDetail id={mat as AreaId} /></Suspense>;
}
