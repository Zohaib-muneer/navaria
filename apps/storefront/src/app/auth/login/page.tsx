import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Sign In | Navaria",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading sign in...</div>}>
      <LoginForm />
    </Suspense>
  );
}