import HistoryPage from "@/components/account/HistoryPage";

// The page itself is the same for everyone; what belongs to a person is asked for in the browser.
export const metadata = { title: { absolute: "History | QubitTools" }, robots: { index: false, follow: true } };

export default function Page() { return <HistoryPage />; }
