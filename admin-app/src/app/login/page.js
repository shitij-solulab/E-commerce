import { Suspense } from "react";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { APP_NAME } from "@/config";
import { getAdmin } from "@/lib/session";

export const metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-xl border border-gray-200 bg-white p-8">
      <p className="text-center text-sm font-semibold uppercase tracking-wide text-indigo-600">{APP_NAME}</p>
      <h1 className="mt-1 text-center text-3xl font-bold">Admin Login</h1>
      <Suspense fallback={<div className="mt-8 h-72 animate-pulse rounded-lg bg-gray-100" />}>
        <LoginOrRedirect />
      </Suspense>
    </div>
  );
}

// Admins who are already logged in go straight to the panel
async function LoginOrRedirect() {
  if (await getAdmin()) redirect("/");
  return <LoginForm />;
}
