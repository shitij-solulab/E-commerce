import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export const metadata = {
  title: "Login",
};

export default function LoginPage({ searchParams }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-center text-3xl font-bold text-gray-900">Login</h1>
      <Suspense fallback={<div className="mt-8 h-80 animate-pulse rounded-lg bg-gray-100" />}>
        <LoginFormWithRedirect searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// ?redirect=/cart sends the user back to the page they wanted
async function LoginFormWithRedirect({ searchParams }) {
  const { redirect = "/products" } = await searchParams;
  return <LoginForm redirectTo={redirect} />;
}
