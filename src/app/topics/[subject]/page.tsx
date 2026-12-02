import Link from "next/link";
import { notFound } from "next/navigation";
import CardCover from "@/components/CardCover";
import { Icon } from "@/components/Icons";
import { regions, regionSlug } from "@/quizzes/geography";
import { chemistry } from "@/quizzes/chemistry";

export function generateStaticParams() {
  return [{ subject: "geography" }, { subject: "chemistry" }];
}
export const dynamicParams = false;
type Props = { params: Promise<{ subject: string }> };
export async function generateMetadata({ params }: Props) {
  const { subject } = await params;
  return { title: subject === "geography" ? "Geography" : "Chemistry" };
}
export default async function TopicPage({ params }: Props) {
  const { subject } = await params;
  if (subject !== "geography" && subject !== "chemistry") notFound();
  const geography = subject === "geography";
  return (
    <main className="container library">
      <Link className="back" href="/">
        <Icon name="back" size={14} />
        Library
      </Link>
      <div className="topic-heading">
        <span className={"topic-icon " + subject}>
          <Icon name={geography ? "globe" : "atom"} size={24} />
        </span>
        <div>
          <h1>{geography ? "Geography" : "Chemistry"}</h1>
          <p>
            {geography
              ? "Name countries from memory or find them on the map."
              : "Match element names and symbols on the periodic table."}
          </p>
        </div>
      </div>
      <div className="quiz-grid">
        {geography ? (
          regions.map((region) => (
            <article className="quiz-card topic-quiz-card" key={region}>
              <CardCover region={region} />
              <div className="card-body">
                <h2>{region}</h2>
                <div className="mode-links">
                  <Link
                    className="secondary"
                    href={"/quiz/" + regionSlug(region) + "-type"}
                  >
                    <Icon name="keyboard" size={16} />
                    Type names
                  </Link>
                  <Link
                    className="secondary"
                    href={"/quiz/" + regionSlug(region) + "-click"}
                  >
                    <Icon name="pointer" size={16} />
                    Click map
                  </Link>
                </div>
              </div>
            </article>
          ))
        ) : (
          <article className="quiz-card topic-quiz-card">
            <CardCover chemistry />
            <div className="card-body">
              <h2>Periodic table</h2>
              <div className="mode-links">
                {chemistry.map((q) => (
                  <Link
                    className="secondary"
                    key={q.slug}
                    href={"/quiz/" + q.slug}
                  >
                    <Icon name="pointer" size={16} />
                    {q.mode}
                  </Link>
                ))}
              </div>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
