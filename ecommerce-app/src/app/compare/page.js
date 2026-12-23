import CompareView from "@/components/CompareView";

export const metadata = {
  title: "Compare products",
};

export default function ComparePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Compare products</h1>
      <CompareView />
    </div>
  );
}
