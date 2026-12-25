export function canonicalMigrationSql(name: string, source: string): string {
  const sql = source.replace(/\r\n/g, "\n");
  // The shipped 880 bundle used CRLF. Preserve its checksum for databases that have applied it.
  return name === "880_evidence_scope.sql" ? sql.replace(/\n/g, "\r\n") : sql;
}
