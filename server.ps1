$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dataDir = Join-Path $root "data"
$dbPath = Join-Path $dataDir "accounts.json"
if (-not (Test-Path $dataDir)) { New-Item -ItemType Directory -Path $dataDir | Out-Null }

function Load-Db {
  if (-not (Test-Path $dbPath)) { return @{} }
  try {
    $raw = [System.IO.File]::ReadAllText($dbPath, [System.Text.Encoding]::UTF8)
    if ([string]::IsNullOrWhiteSpace($raw)) { return @{} }
    $obj = $raw | ConvertFrom-Json
    $ht = @{}
    if ($null -ne $obj) {
      foreach ($p in $obj.PSObject.Properties) { $ht[$p.Name] = $p.Value }
    }
    return $ht
  } catch {
    return @{}
  }
}

function Save-Db($db) {
  $json = $db | ConvertTo-Json -Depth 10
  [System.IO.File]::WriteAllText($dbPath, $json, [System.Text.Encoding]::UTF8)
}

function Get-Sha256Hex($text) {
  $sha = [System.Security.Cryptography.SHA256]::Create()
  try {
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($text)
    $hash = $sha.ComputeHash($bytes)
    return ($hash | ForEach-Object { $_.ToString("x2") }) -join ""
  } finally {
    $sha.Dispose()
  }
}

function Send-Json($res, $statusCode, $payload) {
  $json = $payload | ConvertTo-Json -Depth 10 -Compress
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $res.StatusCode = $statusCode
  $res.ContentType = "application/json; charset=utf-8"
  $res.ContentLength64 = $bytes.Length
  $res.OutputStream.Write($bytes, 0, $bytes.Length)
  $res.OutputStream.Close()
}

function Read-JsonBody($req) {
  $sr = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
  try {
    $raw = $sr.ReadToEnd()
    if ([string]::IsNullOrWhiteSpace($raw)) { return $null }
    return ($raw | ConvertFrom-Json)
  } finally {
    $sr.Dispose()
  }
}

function Read-RawBody($req) {
  $sr = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
  try {
    return $sr.ReadToEnd()
  } finally {
    $sr.Dispose()
  }
}

function Send-RawJson($res, $statusCode, $rawJson) {
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($rawJson)
  $res.StatusCode = $statusCode
  $res.ContentType = "application/json; charset=utf-8"
  $res.ContentLength64 = $bytes.Length
  $res.OutputStream.Write($bytes, 0, $bytes.Length)
  $res.OutputStream.Close()
}

# === Salons Multijoueur en mémoire (aucune écriture dans accounts.json) ===
$mpRooms = @{}
$mpCodeChars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
$mpRng = New-Object System.Random

function New-RoomCode {
  for ($try = 0; $try -lt 40; $try++) {
    $sb = New-Object System.Text.StringBuilder
    for ($i = 0; $i -lt 4; $i++) {
      [void]$sb.Append($mpCodeChars[$mpRng.Next($mpCodeChars.Length)])
    }
    $code = $sb.ToString()
    if (-not $mpRooms.ContainsKey($code)) { return $code }
  }
  return ([Guid]::NewGuid().ToString("N").Substring(0, 4).ToUpperInvariant())
}

function Get-NowMs {
  return [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
}

function Sanitize-MpPseudo($raw) {
  $clean = ([string]$raw -replace '\s+', ' ').Trim()
  if ([string]::IsNullOrEmpty($clean)) { return "Joueur" }
  if ($clean.Length -gt 18) { $clean = $clean.Substring(0, 18) }
  return $clean
}

function Cleanup-MpRooms {
  $now = Get-NowMs
  $roomKeys = @($mpRooms.Keys)
  foreach ($rk in $roomKeys) {
    $r = $mpRooms[$rk]
    if ($null -eq $r) { [void]$mpRooms.Remove($rk); continue }
    $plIds = @($r.playerOrder)
    foreach ($plId in $plIds) {
      $p = $r.players[$plId]
      if ($null -eq $p -or ($now - $p.lastSeen) -gt 12000) {
        [void]$r.players.Remove($plId)
        [void]$r.playerOrder.Remove($plId)
        if ($r.clientInputs.ContainsKey($plId)) { [void]$r.clientInputs.Remove($plId) }
      }
    }
    if ($r.playerOrder.Count -eq 0 -or ($now - $r.lastActivity) -gt 60000) {
      [void]$mpRooms.Remove($rk)
      continue
    }
    if (-not $r.players.ContainsKey($r.hostId)) {
      $r.hostId = $r.playerOrder[0]
      $r.players[$r.hostId].isHost = $true
      $r.snapshotJson = $null
      if ($r.status -eq "PLAYING") { $r.status = "WAITING" }
    }
  }
}

function Build-RoomPlayersArray($room) {
  $arr = New-Object System.Collections.ArrayList
  foreach ($plId in $room.playerOrder) {
    if ($room.players.ContainsKey($plId)) {
      $p = $room.players[$plId]
      [void]$arr.Add(@{
        id = [string]$p.id
        pseudo = [string]$p.pseudo
        isHost = [bool]($p.id -eq $room.hostId)
        ready = $true
        skins = $p.skins
      })
    }
  }
  return ,$arr.ToArray()
}

function Build-RoomPayload($room) {
  $playersArr = Build-RoomPlayersArray $room
  $hostPseudo = if ($room.players.ContainsKey($room.hostId)) { [string]$room.players[$room.hostId].pseudo } else { "Hôte" }
  return @{
    code = [string]$room.code
    hostId = [string]$room.hostId
    hostPseudo = $hostPseudo
    status = [string]$room.status
    pacing = [string]$room.pacing
    fillBots = [bool]$room.fillBots
    maxPlayers = [int]$room.maxPlayers
    startSeed = [int]$room.startSeed
    roleAssignments = $room.roleAssignments
    players = $playersArr
  }
}

function Validate-Pseudo($raw) {
  if ($null -eq $raw) { return @{ valid = $false; reason = "Pseudo requis." } }
  $clean = ([string]$raw -replace '\s+', ' ').Trim()
  if ($clean.Length -lt 3) { return @{ valid = $false; clean = $clean; reason = "3 caractères minimum." } }
  if ($clean.Length -gt 18) { return @{ valid = $false; clean = $clean; reason = "18 caractères maximum." } }
  if ($clean -notmatch '^[A-Za-z0-9_\- ]+$') { return @{ valid = $false; clean = $clean; reason = "Lettres, chiffres, espaces, _ et - uniquement." } }
  return @{ valid = $true; clean = $clean }
}

function Get-QueryParam($req, $name) {
  $val = $req.QueryString[$name]
  if ($null -eq $val) { return "" }
  return [string]$val
}

function Get-AccProp($acc, $name) {
  if ($null -eq $acc) { return $null }
  if ($acc -is [hashtable]) {
    if ($acc.ContainsKey($name)) { return $acc[$name] }
    return $null
  }
  $p = $acc.PSObject.Properties[$name]
  if ($null -ne $p) { return $p.Value }
  return $null
}

function Set-AccProp($acc, $name, $val) {
  if ($acc -is [hashtable]) {
    $acc[$name] = $val
  } else {
    $acc | Add-Member -NotePropertyName $name -NotePropertyValue $val -Force
  }
}

function Get-ArrayProp($acc, $name) {
  $list = New-Object 'System.Collections.Generic.List[string]'
  $raw = Get-AccProp $acc $name
  if ($null -eq $raw) { return ,$list }
  if ($raw -is [string]) {
    $s = $raw.Trim()
    if (-not [string]::IsNullOrEmpty($s)) { $list.Add($s) }
    return ,$list
  }
  foreach ($item in $raw) {
    $s = ([string]$item).Trim()
    if (-not [string]::IsNullOrEmpty($s) -and -not $list.Contains($s)) { $list.Add($s) }
  }
  return ,$list
}

function Get-AuthKey($pseudo, $token) {
  $clean = ([string]$pseudo -replace '\s+', ' ').Trim()
  if ([string]::IsNullOrEmpty($clean) -or [string]::IsNullOrEmpty($token)) { return $null }
  $key = $clean.ToLowerInvariant()
  if (-not $db.ContainsKey($key)) { return $null }
  $tok = [string](Get-AccProp $db[$key] "token")
  if ($tok -ne [string]$token) { return $null }
  return $key
}

function Build-UserSummary($acc) {
  $prof = Get-AccProp $acc "profile"
  $lvl = Get-AccProp $prof "level"
  $wins = Get-AccProp $prof "wins"
  if ($null -eq $lvl) { $lvl = 1 }
  if ($null -eq $wins) { $wins = 0 }
  return @{
    pseudo = [string](Get-AccProp $acc "pseudo")
    level  = [int]$lvl
    wins   = [int]$wins
  }
}

$mime = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
}

$db = Load-Db
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:8765/")
$listener.Start()
Write-Output "SERVER_ACCOUNTS_READY http://127.0.0.1:8765/"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    $res.Headers.Add("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
    $res.Headers.Add("Pragma", "no-cache")

    $path = $req.Url.AbsolutePath

    try {
      if ($path -eq "/api/check-pseudo" -and $req.HttpMethod -eq "GET") {
        $pRaw = Get-QueryParam $req "pseudo"
        $v = Validate-Pseudo $pRaw
        if (-not $v.valid) {
          Send-Json $res 200 @{ ok = $true; valid = $false; available = $false; reason = $v.reason }
          continue
        }
        $key = $v.clean.ToLowerInvariant()
        $avail = -not $db.ContainsKey($key)
        Send-Json $res 200 @{
          ok = $true
          valid = $true
          available = $avail
          reason = if ($avail) { "Pseudo disponible !" } else { "Ce pseudo est déjà pris !" }
        }
        continue
      }

      if ($path -eq "/api/register" -and $req.HttpMethod -eq "POST") {
        $body = Read-JsonBody $req
        $v = Validate-Pseudo $body.pseudo
        if (-not $v.valid) {
          Send-Json $res 400 @{ ok = $false; error = $v.reason }
          continue
        }
        $pw = [string]$body.password
        if ([string]::IsNullOrEmpty($pw) -or $pw.Length -lt 4) {
          Send-Json $res 400 @{ ok = $false; error = "Mot de passe : 4 caractères minimum." }
          continue
        }
        $key = $v.clean.ToLowerInvariant()
        if ($db.ContainsKey($key)) {
          Send-Json $res 409 @{ ok = $false; error = "Ce pseudo est déjà pris !" }
          continue
        }
        $salt = [Guid]::NewGuid().ToString("N")
        $hash = Get-Sha256Hex ($salt + ":" + $pw)
        $token = [Guid]::NewGuid().ToString("N")

        $prof = $body.profile
        if ($null -eq $prof) {
          $prof = @{
            pseudo = $v.clean
            credits = 350
            xp = 0
            level = 1
            wins = 0
            gamesPlayed = 0
            randomEachMatch = $false
            ownedSkins = @("surv_default", "crim_default", "pol_default", "ins_default", "raid_default")
            equipped = @{
              SURVIVOR = "surv_default"
              CRIMINAL = "crim_default"
              POLICE = "pol_default"
              INSURGENT = "ins_default"
              RAID = "raid_default"
            }
          }
        } else {
          $prof.pseudo = $v.clean
        }

        $db[$key] = @{
          pseudo = $v.clean
          salt = $salt
          hash = $hash
          token = $token
          createdAt = (Get-Date).ToString("o")
          profile = $prof
          friends = @()
          incomingRequests = @()
          outgoingRequests = @()
        }
        Save-Db $db
        Send-Json $res 200 @{ ok = $true; pseudo = $v.clean; token = $token; profile = $prof }
        continue
      }

      if ($path -eq "/api/login" -and $req.HttpMethod -eq "POST") {
        $body = Read-JsonBody $req
        $clean = ([string]$body.pseudo -replace '\s+', ' ').Trim()
        $key = $clean.ToLowerInvariant()
        $pw = [string]$body.password
        if (-not $db.ContainsKey($key)) {
          Send-Json $res 401 @{ ok = $false; error = "Pseudo ou mot de passe incorrect." }
          continue
        }
        $acc = $db[$key]
        $hash = Get-Sha256Hex ($acc.salt + ":" + $pw)
        if ($hash -ne $acc.hash) {
          Send-Json $res 401 @{ ok = $false; error = "Pseudo ou mot de passe incorrect." }
          continue
        }
        $token = [Guid]::NewGuid().ToString("N")
        $acc.token = $token
        $db[$key] = $acc
        Save-Db $db
        Send-Json $res 200 @{ ok = $true; pseudo = $acc.pseudo; token = $token; profile = $acc.profile }
        continue
      }

      if ($path -eq "/api/save" -and $req.HttpMethod -eq "POST") {
        $body = Read-JsonBody $req
        $clean = ([string]$body.pseudo -replace '\s+', ' ').Trim()
        $key = $clean.ToLowerInvariant()
        $token = [string]$body.token
        if (-not $db.ContainsKey($key) -or $db[$key].token -ne $token -or [string]::IsNullOrEmpty($token)) {
          Send-Json $res 401 @{ ok = $false; error = "Session invalide." }
          continue
        }
        $acc = $db[$key]
        $body.profile.pseudo = $acc.pseudo
        $acc.profile = $body.profile
        $db[$key] = $acc
        Save-Db $db
        Send-Json $res 200 @{ ok = $true }
        continue
      }

      if ($path -eq "/api/session" -and $req.HttpMethod -eq "GET") {
        $clean = ((Get-QueryParam $req "pseudo") -replace '\s+', ' ').Trim()
        $key = $clean.ToLowerInvariant()
        $token = Get-QueryParam $req "token"
        if (-not $db.ContainsKey($key) -or $db[$key].token -ne $token -or [string]::IsNullOrEmpty($token)) {
          Send-Json $res 401 @{ ok = $false; error = "Session expirée." }
          continue
        }
        $acc = $db[$key]
        Send-Json $res 200 @{ ok = $true; pseudo = $acc.pseudo; token = $token; profile = $acc.profile }
        continue
      }

      if ($path -eq "/api/friends" -and $req.HttpMethod -eq "GET") {
        $key = Get-AuthKey (Get-QueryParam $req "pseudo") (Get-QueryParam $req "token")
        if ($null -eq $key) {
          Send-Json $res 401 @{ ok = $false; error = "Session invalide." }
          continue
        }
        $acc = $db[$key]
        $fKeys = Get-ArrayProp $acc "friends"
        $inKeys = Get-ArrayProp $acc "incomingRequests"
        $outKeys = Get-ArrayProp $acc "outgoingRequests"

        $friends = @()
        foreach ($fk in $fKeys) { if ($db.ContainsKey($fk)) { $friends += (Build-UserSummary $db[$fk]) } }
        $incoming = @()
        foreach ($ik in $inKeys) { if ($db.ContainsKey($ik)) { $incoming += (Build-UserSummary $db[$ik]) } }
        $outgoing = @()
        foreach ($oq in $outKeys) { if ($db.ContainsKey($oq)) { $outgoing += (Build-UserSummary $db[$oq]) } }
        $directory = @()
        foreach ($dk in ($db.Keys | Sort-Object)) {
          if ($dk -eq $key -or $fKeys.Contains($dk) -or $inKeys.Contains($dk) -or $outKeys.Contains($dk)) { continue }
          $directory += (Build-UserSummary $db[$dk])
          if ($directory.Count -ge 12) { break }
        }
        Send-Json $res 200 @{
          ok = $true
          friends = @($friends)
          incoming = @($incoming)
          outgoing = @($outgoing)
          directory = @($directory)
        }
        continue
      }

      if ($path -eq "/api/friends/request" -and $req.HttpMethod -eq "POST") {
        $body = Read-JsonBody $req
        $key = Get-AuthKey $body.pseudo $body.token
        if ($null -eq $key) {
          Send-Json $res 401 @{ ok = $false; error = "Connectez-vous pour envoyer une demande d'ami." }
          continue
        }
        $targetClean = ([string]$body.targetPseudo -replace '\s+', ' ').Trim()
        if ([string]::IsNullOrEmpty($targetClean)) {
          Send-Json $res 400 @{ ok = $false; error = "Entrez un pseudo." }
          continue
        }
        $tKey = $targetClean.ToLowerInvariant()
        if ($tKey -eq $key) {
          Send-Json $res 400 @{ ok = $false; error = "Vous ne pouvez pas vous ajouter vous-même." }
          continue
        }
        if (-not $db.ContainsKey($tKey)) {
          Send-Json $res 404 @{ ok = $false; error = "Aucun compte trouvé avec ce pseudo." }
          continue
        }
        $acc = $db[$key]
        $target = $db[$tKey]
        $fKeys = Get-ArrayProp $acc "friends"
        $inKeys = Get-ArrayProp $acc "incomingRequests"
        $outKeys = Get-ArrayProp $acc "outgoingRequests"
        $tFriends = Get-ArrayProp $target "friends"
        $tIn = Get-ArrayProp $target "incomingRequests"
        $tOut = Get-ArrayProp $target "outgoingRequests"

        if ($fKeys.Contains($tKey)) {
          Send-Json $res 409 @{ ok = $false; error = "Vous êtes déjà amis !" }
          continue
        }
        if ($outKeys.Contains($tKey)) {
          Send-Json $res 409 @{ ok = $false; error = "Demande déjà envoyée." }
          continue
        }
        if ($inKeys.Contains($tKey)) {
          [void]$inKeys.Remove($tKey)
          [void]$tOut.Remove($key)
          if (-not $fKeys.Contains($tKey)) { $fKeys.Add($tKey) }
          if (-not $tFriends.Contains($key)) { $tFriends.Add($key) }
          Set-AccProp $acc "incomingRequests" ($inKeys.ToArray())
          Set-AccProp $acc "friends" ($fKeys.ToArray())
          Set-AccProp $target "outgoingRequests" ($tOut.ToArray())
          Set-AccProp $target "friends" ($tFriends.ToArray())
          Save-Db $db
          Send-Json $res 200 @{ ok = $true; autoAccepted = $true; message = "Demande mutuelle acceptée ! Vous êtes maintenant amis." }
          continue
        }
        $outKeys.Add($tKey)
        if (-not $tIn.Contains($key)) { $tIn.Add($key) }
        Set-AccProp $acc "outgoingRequests" ($outKeys.ToArray())
        Set-AccProp $target "incomingRequests" ($tIn.ToArray())
        Save-Db $db
        $tName = [string](Get-AccProp $target "pseudo")
        Send-Json $res 200 @{ ok = $true; autoAccepted = $false; message = "Demande d'ami envoyée à $tName !" }
        continue
      }

      if ($path -eq "/api/friends/respond" -and $req.HttpMethod -eq "POST") {
        $body = Read-JsonBody $req
        $key = Get-AuthKey $body.pseudo $body.token
        if ($null -eq $key) {
          Send-Json $res 401 @{ ok = $false; error = "Session invalide." }
          continue
        }
        $fromClean = ([string]$body.fromPseudo -replace '\s+', ' ').Trim()
        $fKey = $fromClean.ToLowerInvariant()
        $acc = $db[$key]
        $inKeys = Get-ArrayProp $acc "incomingRequests"
        $fKeys = Get-ArrayProp $acc "friends"
        [void]$inKeys.Remove($fKey)
        Set-AccProp $acc "incomingRequests" ($inKeys.ToArray())
        if ($db.ContainsKey($fKey)) {
          $fromAcc = $db[$fKey]
          $fromOut = Get-ArrayProp $fromAcc "outgoingRequests"
          $fromFriends = Get-ArrayProp $fromAcc "friends"
          [void]$fromOut.Remove($key)
          Set-AccProp $fromAcc "outgoingRequests" ($fromOut.ToArray())
          if ($body.accept) {
            if (-not $fKeys.Contains($fKey)) { $fKeys.Add($fKey) }
            if (-not $fromFriends.Contains($key)) { $fromFriends.Add($key) }
            Set-AccProp $acc "friends" ($fKeys.ToArray())
            Set-AccProp $fromAcc "friends" ($fromFriends.ToArray())
          }
        }
        Save-Db $db
        $msg = if ($body.accept) { "Ami ajouté !" } else { "Demande refusée." }
        Send-Json $res 200 @{ ok = $true; message = $msg }
        continue
      }

      if ($path -eq "/api/friends/cancel" -and $req.HttpMethod -eq "POST") {
        $body = Read-JsonBody $req
        $key = Get-AuthKey $body.pseudo $body.token
        if ($null -eq $key) {
          Send-Json $res 401 @{ ok = $false; error = "Session invalide." }
          continue
        }
        $tKey = ([string]$body.targetPseudo -replace '\s+', ' ').Trim().ToLowerInvariant()
        $acc = $db[$key]
        $outKeys = Get-ArrayProp $acc "outgoingRequests"
        [void]$outKeys.Remove($tKey)
        Set-AccProp $acc "outgoingRequests" ($outKeys.ToArray())
        if ($db.ContainsKey($tKey)) {
          $target = $db[$tKey]
          $tIn = Get-ArrayProp $target "incomingRequests"
          [void]$tIn.Remove($key)
          Set-AccProp $target "incomingRequests" ($tIn.ToArray())
        }
        Save-Db $db
        Send-Json $res 200 @{ ok = $true; message = "Demande annulée." }
        continue
      }

      if ($path -eq "/api/friends/remove" -and $req.HttpMethod -eq "POST") {
        $body = Read-JsonBody $req
        $key = Get-AuthKey $body.pseudo $body.token
        if ($null -eq $key) {
          Send-Json $res 401 @{ ok = $false; error = "Session invalide." }
          continue
        }
        $tKey = ([string]$body.targetPseudo -replace '\s+', ' ').Trim().ToLowerInvariant()
        $acc = $db[$key]
        $fKeys = Get-ArrayProp $acc "friends"
        [void]$fKeys.Remove($tKey)
        Set-AccProp $acc "friends" ($fKeys.ToArray())
        if ($db.ContainsKey($tKey)) {
          $target = $db[$tKey]
          $tFriends = Get-ArrayProp $target "friends"
          [void]$tFriends.Remove($key)
          Set-AccProp $target "friends" ($tFriends.ToArray())
        }
        Save-Db $db
        Send-Json $res 200 @{ ok = $true; message = "Ami retiré de votre liste." }
        continue
      }

      # === ROUTES MULTIJOUEUR (/api/mp/*) ===
      if ($path.StartsWith("/api/mp/")) {
        Cleanup-MpRooms
        $nowMs = Get-NowMs

        if ($path -eq "/api/mp/rooms" -and $req.HttpMethod -eq "GET") {
          $list = New-Object System.Collections.ArrayList
          foreach ($rk in ($mpRooms.Keys | Sort-Object)) {
            $rm = $mpRooms[$rk]
            $hp = if ($rm.players.ContainsKey($rm.hostId)) { [string]$rm.players[$rm.hostId].pseudo } else { "Hôte" }
            [void]$list.Add(@{
              code = [string]$rm.code
              hostPseudo = $hp
              playerCount = [int]$rm.playerOrder.Count
              maxPlayers = [int]$rm.maxPlayers
              pacing = [string]$rm.pacing
              fillBots = [bool]$rm.fillBots
              status = [string]$rm.status
            })
          }
          Send-Json $res 200 @{ ok = $true; rooms = $list.ToArray() }
          continue
        }

        if ($path -eq "/api/mp/create" -and $req.HttpMethod -eq "POST") {
          $body = Read-JsonBody $req
          $code = New-RoomCode
          $cid = [Guid]::NewGuid().ToString("N").Substring(0, 12)
          $pseudo = Sanitize-MpPseudo $body.pseudo
          $pacing = if ($null -ne $body.pacing -and @("rapide","standard","longue") -contains ([string]$body.pacing)) { [string]$body.pacing } else { "standard" }
          $fillBots = if ($null -ne $body.fillBots) { [bool]$body.fillBots } else { $true }
          $order = New-Object 'System.Collections.Generic.List[string]'
          $order.Add($cid)
          $players = @{}
          $players[$cid] = @{
            id = $cid
            pseudo = $pseudo
            isHost = $true
            lastSeen = $nowMs
            skins = $body.skins
          }
          $room = @{
            code = $code
            hostId = $cid
            status = "WAITING"
            pacing = $pacing
            fillBots = $fillBots
            maxPlayers = 8
            startSeed = $mpRng.Next(1, 999999)
            roleAssignments = @{}
            players = $players
            playerOrder = $order
            clientInputs = @{}
            eventQueue = New-Object System.Collections.ArrayList
            snapshotJson = $null
            lastActivity = $nowMs
          }
          $mpRooms[$code] = $room
          Send-Json $res 200 @{ ok = $true; code = $code; clientId = $cid; isHost = $true; room = (Build-RoomPayload $room) }
          continue
        }

        if ($path -eq "/api/mp/join" -and $req.HttpMethod -eq "POST") {
          $body = Read-JsonBody $req
          $code = ([string]$body.code).Trim().ToUpperInvariant()
          if ([string]::IsNullOrEmpty($code) -or -not $mpRooms.ContainsKey($code)) {
            Send-Json $res 404 @{ ok = $false; error = "Salon introuvable ($code)." }
            continue
          }
          $room = $mpRooms[$code]
          if ($room.status -ne "WAITING") {
            Send-Json $res 409 @{ ok = $false; error = "La partie est déjà en cours dans ce salon." }
            continue
          }
          if ($room.playerOrder.Count -ge $room.maxPlayers) {
            Send-Json $res 409 @{ ok = $false; error = "Ce salon est complet ($($room.maxPlayers)/$($room.maxPlayers))." }
            continue
          }
          $cid = [Guid]::NewGuid().ToString("N").Substring(0, 12)
          $pseudo = Sanitize-MpPseudo $body.pseudo
          $room.playerOrder.Add($cid)
          $room.players[$cid] = @{
            id = $cid
            pseudo = $pseudo
            isHost = $false
            lastSeen = $nowMs
            skins = $body.skins
          }
          $room.lastActivity = $nowMs
          Send-Json $res 200 @{ ok = $true; code = $code; clientId = $cid; isHost = $false; room = (Build-RoomPayload $room) }
          continue
        }

        if ($path -eq "/api/mp/leave" -and $req.HttpMethod -eq "POST") {
          $body = Read-JsonBody $req
          $code = ([string]$body.code).Trim().ToUpperInvariant()
          $cid = [string]$body.clientId
          if ($mpRooms.ContainsKey($code)) {
            $room = $mpRooms[$code]
            if ($room.players.ContainsKey($cid)) { [void]$room.players.Remove($cid) }
            [void]$room.playerOrder.Remove($cid)
            if ($room.clientInputs.ContainsKey($cid)) { [void]$room.clientInputs.Remove($cid) }
            if ($room.playerOrder.Count -eq 0) {
              [void]$mpRooms.Remove($code)
            } elseif ($room.hostId -eq $cid) {
              $room.hostId = $room.playerOrder[0]
              $room.players[$room.hostId].isHost = $true
              $room.status = "WAITING"
              $room.snapshotJson = $null
            }
          }
          Send-Json $res 200 @{ ok = $true }
          continue
        }

        if ($path -eq "/api/mp/room" -and $req.HttpMethod -eq "GET") {
          $code = (Get-QueryParam $req "code").Trim().ToUpperInvariant()
          $cid = Get-QueryParam $req "cid"
          if ([string]::IsNullOrEmpty($code) -or -not $mpRooms.ContainsKey($code)) {
            Send-Json $res 404 @{ ok = $false; error = "Salon fermé ou introuvable." }
            continue
          }
          $room = $mpRooms[$code]
          if (-not [string]::IsNullOrEmpty($cid) -and $room.players.ContainsKey($cid)) {
            $room.players[$cid].lastSeen = $nowMs
            $room.lastActivity = $nowMs
          }
          Send-Json $res 200 @{ ok = $true; room = (Build-RoomPayload $room) }
          continue
        }

        if ($path -eq "/api/mp/config" -and $req.HttpMethod -eq "POST") {
          $body = Read-JsonBody $req
          $code = ([string]$body.code).Trim().ToUpperInvariant()
          $cid = [string]$body.clientId
          if (-not $mpRooms.ContainsKey($code)) {
            Send-Json $res 404 @{ ok = $false; error = "Salon introuvable." }
            continue
          }
          $room = $mpRooms[$code]
          if ($room.hostId -ne $cid) {
            Send-Json $res 403 @{ ok = $false; error = "Seul l'hôte peut modifier les réglages." }
            continue
          }
          if ($null -ne $body.pacing -and @("rapide","standard","longue") -contains ([string]$body.pacing)) {
            $room.pacing = [string]$body.pacing
          }
          if ($null -ne $body.fillBots) {
            $room.fillBots = [bool]$body.fillBots
          }
          $room.players[$cid].lastSeen = $nowMs
          $room.lastActivity = $nowMs
          Send-Json $res 200 @{ ok = $true; room = (Build-RoomPayload $room) }
          continue
        }

        if ($path -eq "/api/mp/start" -and $req.HttpMethod -eq "POST") {
          $body = Read-JsonBody $req
          $code = ([string]$body.code).Trim().ToUpperInvariant()
          $cid = [string]$body.clientId
          if (-not $mpRooms.ContainsKey($code)) {
            Send-Json $res 404 @{ ok = $false; error = "Salon introuvable." }
            continue
          }
          $room = $mpRooms[$code]
          if ($room.hostId -ne $cid) {
            Send-Json $res 403 @{ ok = $false; error = "Seul l'hôte peut lancer la partie." }
            continue
          }
          if ($null -ne $body.pacing -and @("rapide","standard","longue") -contains ([string]$body.pacing)) {
            $room.pacing = [string]$body.pacing
          }
          if ($null -ne $body.fillBots) {
            $room.fillBots = [bool]$body.fillBots
          }
          if (-not $room.fillBots -and $room.playerOrder.Count -lt 2) {
            Send-Json $res 400 @{ ok = $false; error = "Il faut au moins 2 joueurs sans bots IA." }
            continue
          }
          $room.status = "PLAYING"
          $room.startSeed = $mpRng.Next(1, 999999)
          $room.roleAssignments = $body.roleAssignments
          $room.snapshotJson = $null
          $room.clientInputs = @{}
          $room.eventQueue.Clear()
          $room.players[$cid].lastSeen = $nowMs
          $room.lastActivity = $nowMs
          Send-Json $res 200 @{ ok = $true; room = (Build-RoomPayload $room) }
          continue
        }

        if ($path -eq "/api/mp/end" -and $req.HttpMethod -eq "POST") {
          $body = Read-JsonBody $req
          $code = ([string]$body.code).Trim().ToUpperInvariant()
          $cid = [string]$body.clientId
          if ($mpRooms.ContainsKey($code)) {
            $room = $mpRooms[$code]
            if ($room.hostId -eq $cid) {
              $room.status = "WAITING"
              $room.clientInputs = @{}
              $room.eventQueue.Clear()
              $room.lastActivity = $nowMs
              $room.players[$cid].lastSeen = $nowMs
            }
          }
          Send-Json $res 200 @{ ok = $true }
          continue
        }

        if ($path -eq "/api/mp/host-sync" -and $req.HttpMethod -eq "POST") {
          $code = (Get-QueryParam $req "code").Trim().ToUpperInvariant()
          $cid = Get-QueryParam $req "cid"
          if (-not $mpRooms.ContainsKey($code)) {
            Send-RawJson $res 404 '{"ok":false,"error":"Salon introuvable."}'
            continue
          }
          $room = $mpRooms[$code]
          if ($room.hostId -ne $cid) {
            Send-RawJson $res 403 '{"ok":false,"error":"Non autorisé."}'
            continue
          }
          $rawSnap = Read-RawBody $req
          if (-not [string]::IsNullOrWhiteSpace($rawSnap)) {
            $room.snapshotJson = $rawSnap
          }
          $room.players[$cid].lastSeen = $nowMs
          $room.lastActivity = $nowMs

          $inParts = New-Object System.Collections.ArrayList
          foreach ($k in @($room.clientInputs.Keys)) {
            if ($room.players.ContainsKey($k)) {
              [void]$inParts.Add('"' + $k + '":' + $room.clientInputs[$k])
            }
          }
          $inputsJson = '{' + ($inParts -join ',') + '}'

          $eventsJson = '[' + ($room.eventQueue.ToArray() -join ',') + ']'
          $room.eventQueue.Clear()

          $playersJson = (Build-RoomPlayersArray $room) | ConvertTo-Json -Depth 6 -Compress
          if ($room.playerOrder.Count -eq 1 -and $playersJson -notmatch '^\[') {
            $playersJson = '[' + $playersJson + ']'
          } elseif ([string]::IsNullOrEmpty($playersJson)) {
            $playersJson = '[]'
          }

          $respJson = '{"ok":true,"players":' + $playersJson + ',"inputs":' + $inputsJson + ',"events":' + $eventsJson + '}'
          Send-RawJson $res 200 $respJson
          continue
        }

        if ($path -eq "/api/mp/client-sync" -and $req.HttpMethod -eq "POST") {
          $code = (Get-QueryParam $req "code").Trim().ToUpperInvariant()
          $cid = Get-QueryParam $req "cid"
          if (-not $mpRooms.ContainsKey($code)) {
            Send-RawJson $res 404 '{"ok":false,"error":"Salon introuvable."}'
            continue
          }
          $room = $mpRooms[$code]
          if (-not $room.players.ContainsKey($cid)) {
            Send-RawJson $res 401 '{"ok":false,"error":"Déconnecté du salon."}'
            continue
          }
          $room.players[$cid].lastSeen = $nowMs
          $room.lastActivity = $nowMs

          $rawBody = Read-RawBody $req
          if (-not [string]::IsNullOrWhiteSpace($rawBody)) {
            try {
              $parsed = $rawBody | ConvertFrom-Json
              if ($null -ne $parsed.input) {
                $room.clientInputs[$cid] = ($parsed.input | ConvertTo-Json -Depth 4 -Compress)
              }
              if ($null -ne $parsed.events) {
                foreach ($ev in $parsed.events) {
                  if ($room.eventQueue.Count -lt 40) {
                    $evObj = @{ cid = $cid; ev = $ev }
                    [void]$room.eventQueue.Add(($evObj | ConvertTo-Json -Depth 5 -Compress))
                  }
                }
              }
            } catch {}
          }

          $playersJson = (Build-RoomPlayersArray $room) | ConvertTo-Json -Depth 6 -Compress
          if ($room.playerOrder.Count -eq 1 -and $playersJson -notmatch '^\[') {
            $playersJson = '[' + $playersJson + ']'
          } elseif ([string]::IsNullOrEmpty($playersJson)) {
            $playersJson = '[]'
          }
          $snapPart = if ([string]::IsNullOrEmpty($room.snapshotJson)) { 'null' } else { $room.snapshotJson }
          $respJson = '{"ok":true,"status":"' + $room.status + '","players":' + $playersJson + ',"snapshot":' + $snapPart + '}'
          Send-RawJson $res 200 $respJson
          continue
        }

        Send-Json $res 404 @{ ok = $false; error = "Route multijoueur inconnue." }
        continue
      }

      # Fichiers statiques
      $reqPath = $path.TrimStart('/')
      if ([string]::IsNullOrEmpty($reqPath)) { $reqPath = "index.html" }
      # Protège data/accounts.json contre le téléchargement direct
      if ($reqPath.ToLowerInvariant().StartsWith("data/")) {
        $res.StatusCode = 403
        $res.OutputStream.Close()
        continue
      }
      $filePath = Join-Path $root ($reqPath -replace '/', '\')
      if (Test-Path $filePath -PathType Leaf) {
        $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
        $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
        $bytes = [System.IO.File]::ReadAllBytes($filePath)
        $res.ContentLength64 = $bytes.Length
        $res.StatusCode = 200
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
      } else {
        $res.StatusCode = 404
        $msg = [System.Text.Encoding]::UTF8.GetBytes("Not found")
        $res.OutputStream.Write($msg, 0, $msg.Length)
      }
      $res.OutputStream.Close()
    } catch {
      try {
        Send-Json $res 500 @{ ok = $false; error = "Erreur serveur interne." }
      } catch {}
    }
  }
} finally {
  $listener.Stop()
}
