interface ParsedVersion {
  main: [number, number, number];
  prerelease?: string;
}

function parseVersion(version: string): ParsedVersion {
  const [mainPart = "", prerelease] = version.split("-", 2);
  const parts = mainPart.split(".").map(Number);
  const main: [number, number, number] = [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
  return { main, ...(prerelease ? { prerelease } : {}) };
}

export function isVersionAtLeast(candidate: string, minimum: string) {
  const candidateVersion = parseVersion(candidate);
  const minimumVersion = parseVersion(minimum);

  for (let index = 0; index < candidateVersion.main.length; index += 1) {
    const candidatePart = candidateVersion.main[index] ?? 0;
    const minimumPart = minimumVersion.main[index] ?? 0;
    if (candidatePart > minimumPart) return true;
    if (candidatePart < minimumPart) return false;
  }

  if (candidateVersion.prerelease && !minimumVersion.prerelease) return false;
  if (!candidateVersion.prerelease && minimumVersion.prerelease) return true;
  return (candidateVersion.prerelease ?? "") >= (minimumVersion.prerelease ?? "");
}
