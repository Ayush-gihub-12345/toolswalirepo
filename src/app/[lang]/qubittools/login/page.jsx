import LoginPage from "@/components/account/LoginPage";

// The page itself is the same for everyone; what belongs to a person is asked for in the browser.
export const metadata = { title: { absolute: "Sign in | QubitTools" }, robots: { index: false, follow: true } };

export default function Page() { return <LoginPage />; }
