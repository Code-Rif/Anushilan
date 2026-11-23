import AuthForm from "../auth/auth-form";

export const metadata = { title: "লগইন | অনুশীলন" };

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
