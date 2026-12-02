import { notFound } from "next/navigation";
import { quizzes } from "@/quizzes";
import Player from "@/components/Player";
export function generateStaticParams() {
  return quizzes.map((q) => ({ slug: q.slug }));
}
export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const q = quizzes.find((q) => q.slug === slug);
  return { title: q ? q.title + " · " + q.mode : "Quiz" };
}
export default async function QuizPage({ params }: Props) {
  const { slug } = await params;
  const quiz = quizzes.find((q) => q.slug === slug);
  if (!quiz) notFound();
  return <Player key={slug} quiz={quiz} />;
}
