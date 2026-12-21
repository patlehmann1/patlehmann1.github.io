"use client";

import { motion } from "framer-motion";
import { ExternalLink } from "@/components/ui/icons/pixel";
import { Button } from "@/components/ui/button";
import { TuiBox } from "@/components/ui/tui-box";
import { formatDate, formatNumber, type DiscGolfStats as Stats } from "@/lib/discgolf";
import { DiscFlight } from "./disc-flight";
import { FieldChart } from "./field-chart";
import { PlayerCard } from "./player-card";
import { RatingChart } from "./rating-chart";
import { SeasonCharts } from "./season-charts";
import { StatsTable } from "./stats-table";

const PDGA_URL = "https://www.pdga.com";

function formatChange(change: number) {
  return change > 0 ? `+${change}` : String(change);
}

export function DiscGolfStats({ player, seasons, field, ratingHistory }: Stats) {
  const profileUrl = player ? `${PDGA_URL}/player/${player.pdgaNumber}` : PDGA_URL;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-6 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">Disc Golf</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-6">
            My PDGA rating and tournament stats
          </p>
          <DiscFlight />
          {player && (
            <Button variant="outline" size="sm" className="mt-8" asChild>
              <a href={profileUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                PDGA Profile
              </a>
            </Button>
          )}
        </motion.div>

        <div className="space-y-10">
          {player ? (
            <PlayerCard player={player} seasons={seasons} profileUrl={profileUrl} />
          ) : (
            <p className="text-center text-muted-foreground text-lg">Stats are on the way.</p>
          )}

          {ratingHistory.length > 0 && (
            <TuiBox title="Rating History" className="bg-muted/30">
              {ratingHistory.length > 1 ? (
                <div className="space-y-8">
                  <RatingChart history={ratingHistory} />
                  <StatsTable
                    label="Rating history"
                    headers={["Date", "Rating", "Change", "Rounds"]}
                    rows={ratingHistory.map(({ date, rating, rounds }, index) => {
                      const previous = ratingHistory[index + 1];
                      return [formatDate(date), formatNumber(rating), previous ? formatChange(rating - previous.rating) : "-", formatNumber(rounds)];
                    })}
                  />
                </div>
              ) : (
                <p className="text-body text-muted-foreground">
                  I just started tracking this. The chart begins with my next rating update.
                </p>
              )}
            </TuiBox>
          )}

          {field && (
            <TuiBox title="The Field" className="bg-muted/30">
              <FieldChart field={field} />
            </TuiBox>
          )}

          {seasons.length > 0 && (
            <TuiBox title="Season Stats" className="bg-muted/30">
              <div className="space-y-8">
                <SeasonCharts seasons={seasons} />
                <StatsTable
                  label="Season stats"
                  headers={["Year", "Division", "Events", "Points", "Rating"]}
                  rows={seasons.map((season) => [
                    String(season.year),
                    `${season.division} (${season.divisionCode})`,
                    formatNumber(season.events),
                    formatNumber(season.points),
                    formatNumber(season.rating),
                  ])}
                />
              </div>
            </TuiBox>
          )}

          <p className="text-center text-caption text-muted-foreground">
            Player data provided by{" "}
            <a href={PDGA_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4 hover:text-foreground transition-colors">PDGA</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
