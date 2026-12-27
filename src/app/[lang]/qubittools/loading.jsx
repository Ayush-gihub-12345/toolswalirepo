import { ToolsSkeleton } from "@/components/PageSkeletons";

// While a QubitTools page streams. The shared PageSkeleton is BookQubit's -- a hero over a row of 2:3 book covers --
// which told a visitor waiting for Merge PDF that books were on the way.
export default function Loading() {
  return <ToolsSkeleton />;
}
