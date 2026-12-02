import Recent from "@/components/Recent";
export const metadata = { title: "My progress" };
export default function Progress() {
  return (
    <main className="container library">
      <div className="page-title">
        <div>
          <h1>My progress</h1>
          <p>Your scores and missed answers, saved in this browser.</p>
        </div>
      </div>
      <Recent full />
    </main>
  );
}
