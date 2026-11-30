import { notFound } from "next/navigation";

// 존재하지 않는 주소는 모두 404 페이지(not-found.tsx)와 실제 404 응답으로 처리합니다.
export default function CatchAll() {
  notFound();
}
