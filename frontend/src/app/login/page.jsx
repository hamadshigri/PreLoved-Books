import AuthForm from "@/components/auth-form";
export const metadata = { title: "Log in | Preloved Books" };
export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  return <AuthForm mode="login" registered={params?.registered === "1"} />;
}
