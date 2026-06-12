<#
  Manage the project-local PostgreSQL instance (isolated from any system Postgres).
  Data dir: api/.pgdata   Port: 5433   Auth: trust (local dev only)

  Usage: powershell -File scripts/db.ps1 <start|stop|restart|status>
#>
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('start', 'stop', 'restart', 'status')]
  [string]$Action
)

$ErrorActionPreference = 'Stop'

$bin = 'C:\Program Files\PostgreSQL\18\bin'
$pgctl = Join-Path $bin 'pg_ctl.exe'
$data = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\.pgdata'))
$log = Join-Path $data 'server.log'

if (-not (Test-Path $pgctl)) { throw "pg_ctl not found at $pgctl" }
if (-not (Test-Path $data)) { throw "Data dir not found at $data — run initdb first." }

switch ($Action) {
  'start'   { & $pgctl -D $data -l $log -w start }
  'stop'    { & $pgctl -D $data -m fast -w stop }
  'restart' { & $pgctl -D $data -l $log -m fast -w restart }
  'status'  { & $pgctl -D $data status }
}
