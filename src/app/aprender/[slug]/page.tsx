import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson-player";
import { getLesson, LUZ_LESSONS } from "@/lib/lessons";

type LessonPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return LUZ_LESSONS.map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLesson(slug);

  if (!lesson) return {};
  return {
    title: `${lesson.title} — Aprenda com Luz`,
    description: lesson.description,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug } = await params;
  const lessonIndex = LUZ_LESSONS.findIndex((lesson) => lesson.slug === slug);
  const lesson = getLesson(slug);

  if (!lesson || lessonIndex < 0) notFound();

  return <LessonPlayer key={lesson.slug} lesson={lesson} />;
}
