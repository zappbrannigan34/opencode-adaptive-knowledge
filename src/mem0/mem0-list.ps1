$cfgPath = Join-Path $HOME ".config/opencode/mem0.local.json"
$cfg = Get-Content -LiteralPath $cfgPath -Raw | ConvertFrom-Json

$headers = @{}
if ($cfg.authMode -eq "token" -and $cfg.apiKey -and $cfg.apiKey -ne "PASTE_YOUR_MEM0_API_KEY_HERE") {
    $headers["Authorization"] = "Token $($cfg.apiKey)"
}

$uri = $cfg.baseUrl.TrimEnd('/') + "/v1/memories/?user_id=" + [uri]::EscapeDataString($cfg.userId)
$res = Invoke-RestMethod -Method Get -Uri $uri -Headers $headers
$res | ConvertTo-Json -Depth 20
