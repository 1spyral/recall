import { regionSlug } from "@/quizzes/geography";

export default function CardCover({ chemistry = false, region = "World" }) {
  return (
    <div
      className={`cover ${chemistry ? "chem-cover" : "geo-cover"}`}
      aria-hidden="true"
    >
      <div className="cover-art">
        {chemistry ? (
          <>
            <div className="orbit chemistry-orbit" />
            <div className="cover-element oxygen">
              <small>8</small>
              <b>O</b>
              <span>Oxygen</span>
            </div>
            <div className="cover-element carbon">
              <small>
                6 <span>12.011</span>
              </small>
              <b>C</b>
              <span>Carbon</span>
            </div>
          </>
        ) : (
          <>
            <div className="orbit" />
            <img
              className="globe-art"
              src={
                region === "World"
                  ? "/globe.svg"
                  : `/maps/${regionSlug(region)}-cover.svg`
              }
              alt=""
            />
            <div className="cross cross-a" />
            <div className="cross cross-b" />
          </>
        )}
      </div>
    </div>
  );
}
