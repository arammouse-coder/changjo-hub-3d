param([string[]]$Ids)
$g="$env:USERPROFILE\.claude\tools\openrouter-gen.ps1"; $out='G:\창조산업허브\3d-space\generated\gourmet1217'; $w='G:\창조산업허브\3d-space\work\gourmet1217'
$src=@{c4='c4g';c3='c3-fin'}
$p=@"
Photo retouch. Image 1 is the finished photograph. Image 2 is a plain 3D view from the same camera that shows only the new arrangement inside the niches.
Change ONLY what stands inside the softly lit capsule-shaped wall niches with burnt-orange rims. These niches are a curated recommendation display, like a gallery: every niche has two thin steel shelves, and EACH SHELF HOLDS EXACTLY ONE SINGLE ITEM, centred, with generous empty space around it: one face-out art book leaning slightly back, its full front cover visible, each cover a different, simple, beautiful contemporary art-book design (abstract shapes, one photograph, plain typography in Latin letters). No rows of books, no spines, no stacks, no vases, no second item. The cream back of the niche glows evenly and stays clearly visible around each book. Soft contact shadow under each book.
Everything else in image 1 stays pixel-identical: camera, framing, steel wall, rims, shelves' positions, ledge with its leaning books, seats, island, rug, ceiling, light, colours, sharpness.
"@
$jobs=foreach($id in $Ids){ Start-Job -ArgumentList $g,$p,@("$out\$($src[$id]).png","$w\base14\$id.png"),"$out\$id-niche.png" -ScriptBlock { param($g,$p,$r,$o) & $g -Kind image -Model google/gemini-nano-banana-3 -AspectRatio 16:9 -Resolution 2K -Images $r -Prompt $p -Out $o } }
$jobs | Wait-Job | % { Receive-Job $_ -ErrorAction Continue; Remove-Job $_ }
