param(
  [string]$Query
)

$cfgPath = Join-Path $HOME ".config/opencode/mem0.local.json"
$cfg = Get-Content -LiteralPath $cfgPath -Raw | ConvertFrom-Json

$headers = @{ "Content-Type" = "application/json" }
if ($cfg.authMode -eq "token" -and $cfg.apiKey -and $cfg.apiKey -ne "PASTE_YOUR_MEM0_API_KEY_HERE") {
    $headers["Authorization"] = "Token $($cfg.apiKey)"
}

$body = @{
  query = $Query
  filters = @{ user_id = $cfg.userId }
  top_k = 20
  threshold = 0.0
  rerank = $false
  version = "v2"
} | ConvertTo-Json -Depth 20

$uri = $cfg.baseUrl.TrimEnd('/') + "/v2/memories/search/"
$res = Invoke-RestMethod -Method Post -Uri $uri -Headers $headers -ContentType "application/json" -Body $body
$res | ConvertTo-Json -Depth 20
