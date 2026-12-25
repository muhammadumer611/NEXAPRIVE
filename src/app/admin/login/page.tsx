import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Wordmark } from "@/components/shell";
import { getOwner } from "@/server/auth";
export default async function Login() {
  if (await getOwner()) redirect("/admin");
  return <main className="login"><Wordmark /><h1>Sign in</h1><LoginForm /></main>;
}
