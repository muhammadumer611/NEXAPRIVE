/** The drawing comes from /covers/[seed]. It is decorative, so it has no description. */
export function Cover({ seed }: { seed: string }) { return <img className="cover" src={`/covers/${seed}`} alt="" width={320} height={200} loading="lazy" decoding="async" />; }
