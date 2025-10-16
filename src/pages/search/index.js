import { useEffect } from "react";
import { useRouter } from "next/router";

export default function SearchIndex() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/"); // redirect to home
  }, [router]);

  return null;
}
