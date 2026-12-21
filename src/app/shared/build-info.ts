/** What this build is. Written at build time by scripts/build-info.mjs. */
export interface BuildInfo {
  /** Semantic version from package.json, for example "1.2.0". */
  version: string;
  /** The release tag, "v" + version, on production (main) builds. Null on previews. */
  tag: string | null;
  /** Release date on main, build date elsewhere: the commit date, as YYYY-MM-DD. */
  date: string;
  /** Short commit SHA, if known. */
  commit: string | null;
  /** The branch that was built. */
  branch: string;
}
