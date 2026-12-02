import Link from "next/link";
import CardCover from "./CardCover";
import Recent from "./Recent";

const topics = [
  {
    slug: "geography",
    title: "Geography",
    description: "Explore the world, one country at a time.",
  },
  {
    slug: "chemistry",
    title: "Chemistry",
    description: "Practice the names and symbols of the elements.",
  },
];

export default function Library() {
  return (
    <main className="container library">
      <div className="page-title">
        <div>
          <h1>Practice library</h1>
          <p>Pick a subject and practice at your own pace.</p>
        </div>
      </div>
      <div className="topic-grid">
        {topics.map((topic) => (
          <Link
            className={"quiz-card topic-card " + topic.slug}
            href={"/topics/" + topic.slug}
            key={topic.slug}
          >
            <CardCover chemistry={topic.slug === "chemistry"} />
            <div className="card-body">
              <h2>{topic.title}</h2>
              <p>{topic.description}</p>
            </div>
          </Link>
        ))}
      </div>
      <Recent />
    </main>
  );
}
