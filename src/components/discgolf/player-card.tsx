import { TuiBox } from "@/components/ui/tui-box";
import { formatDate, type DiscGolfPlayer, type DiscGolfSeason } from "@/lib/discgolf";
import { CountUp } from "./count-up";
import { MilestoneBar } from "./milestone-bar";

interface PlayerCardProps {
  player: DiscGolfPlayer;
  seasons: DiscGolfSeason[];
  profileUrl: string;
}

export function PlayerCard({ player, seasons, profileUrl }: PlayerCardProps) {
  const events = seasons.reduce((total, season) => total + (season.events ?? 0), 0);
  const points = seasons.reduce((total, season) => total + (season.points ?? 0), 0);
  const latestSeason = seasons.find((season) => season.year === Math.max(...seasons.map(({ year }) => year)));
  const firstSeason = seasons.find((season) => season.year === Math.min(...seasons.map(({ year }) => year)));
  const ratingChange = player.rating !== null && firstSeason?.rating && firstSeason.year !== latestSeason?.year
    ? player.rating - firstSeason.rating
    : null;
  const stats: { label: string; value: number | null; prefix?: string }[] = [
    { label: "Current Rating", value: player.rating },
    { label: "Career Events", value: events },
    { label: "Career Points", value: points },
    ...(ratingChange === null ? [] : [{ label: `Rating vs. ${firstSeason?.year}`, value: ratingChange, prefix: ratingChange > 0 ? "+" : "" }]),
  ];

  return (
    <TuiBox title="Player Card" className="bg-card shadow-warm">
      <p className="mb-8 text-center text-body">
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4 hover:text-foreground transition-colors">
          {player.name}
        </a>
        <span className="text-muted-foreground">
          {" "}#{player.pdgaNumber} · {player.classification === "P" ? "Professional" : "Amateur"}
        </span>
      </p>
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 text-center">
        {stats.map(({ label, value, prefix }) => (
          <div key={label} className="flex flex-col-reverse justify-end gap-2">
            <dt className="text-caption text-muted-foreground">{label}</dt>
            <dd className="font-display text-xl sm:text-2xl text-primary">
              {value === null ? "-" : <CountUp value={value} prefix={prefix} />}
            </dd>
          </div>
        ))}
      </dl>
      {player.rating !== null && (
        <div className="mt-8">
          <MilestoneBar rating={player.rating} />
        </div>
      )}
      {player.ratingDate && (
        <p className="mt-6 text-center text-caption text-muted-foreground">
          Rating effective {formatDate(player.ratingDate)}
          {latestSeason?.ratedRounds && `, based on ${latestSeason.ratedRounds} rounds`}
        </p>
      )}
    </TuiBox>
  );
}
