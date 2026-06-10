import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useJobs } from "../chain/useChain";
import { chain } from "../chain"; // mock or live via barrel
import { useRouter } from "../router/RouterContext";
import { useWallet } from "../chain/useWallet";
import { JobCard } from "../components/jobs/JobCard";
import { EmptyState } from "../components/common/EmptyState";
import { Button } from "../components/common/Button";

type Filter = "all" | "Open" | "Closed";

export function JobBoardScreen() {
  const jobs = useJobs();
  const { navigate } = useRouter();
  const { role } = useWallet();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    let list = jobs;
    if (filter !== "all") list = list.filter((j) => j.status === filter);
    if (q.trim()) {
      const needle = q.toLowerCase();
      list = list.filter((j) => j.title.toLowerCase().includes(needle) || j.company.toLowerCase().includes(needle) || j.requirements.toLowerCase().includes(needle));
    }
    return list;
  }, [jobs, filter, q]);

  return (
    <div className="pt-[40px]">
      <div className="flex flex-col gap-[28px]">
        <div className="flex flex-wrap items-end justify-between gap-[20px]">
          <div className="flex flex-col gap-[10px]">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>JOB BOARD · ON-CHAIN</span>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px,5vw,56px)", lineHeight: 1, letterSpacing: "-0.025em", color: "var(--text)" }}>
              Open positions
            </h1>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: 14.5, color: "var(--text-muted)", maxWidth: 540 }}>
              {jobs.filter((j) => j.status === "Open").length} live roles. Apply with one signature — your screening score lands on-chain in seconds.
            </p>
          </div>

          {role === "employer" && (
            <Button onClick={() => navigate({ name: "post-job" })}>
              + Post a job
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-[12px]">
          <div className="flex items-center gap-[2px] rounded-[10px] p-[3px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            {(["all", "Open", "Closed"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="rounded-[8px] px-[12px] py-[6px] transition-colors"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11.5,
                  letterSpacing: "0.06em",
                  background: filter === f ? "var(--surface-2)" : "transparent",
                  color: filter === f ? "var(--text)" : "var(--text-muted)",
                }}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="relative flex w-full max-w-[300px] items-center">
            <Search size={14} className="absolute left-[12px]" style={{ color: "var(--text-faint)" }} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search roles, companies, skills"
              className="w-full rounded-[10px] py-[9px] pl-[34px] pr-[12px] outline-none transition-colors focus:border-[var(--primary)]"
              style={{ background: "var(--surface)", border: "1px solid var(--border-soft)", fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text)" }}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No jobs match these filters"
            body="Try clearing the search or switching the status filter. New jobs appear here the moment they're posted on-chain."
            action={role === "employer" ? <Button onClick={() => navigate({ name: "post-job" })}>Post the first job</Button> : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 gap-[16px] md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onOpen={() => navigate({ name: "job", id: job.id })}
                applicantsCount={chain.listApplicationsByJob(job.id).length}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
