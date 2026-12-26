"""Original cover compositions from real captured game frames, not a mockup.
Poki: textless square. CrazyGames: exact published cover ratios plus original logo.
"""
from PIL import Image, ImageOps, ImageEnhance, ImageDraw, ImageFilter
from pathlib import Path
R=Path(__file__).resolve().parents[1]; M=R/'marketing'; S=M/'screenshots'
logo=Image.open(M/'Roofstep-Logo.png').convert('RGBA'); logo=logo.crop(logo.getbbox())

def crop_game(f):
 im=Image.open(f).convert('RGB'); w,h=im.size
 # UI is cropped off to present the game's actual world, not a fake screen.
 # Exclude the HUD footer AND in-game tutorial label; there must be no words on the Poki square.
 return im.crop((0, min(68, int(h*.13)), w, h-(int(h*.18) if w<h else int(h*.165))))

def make(src, size, file, logo_on=True, center=(.5,.5), markscale=.68):
 bg=ImageOps.fit(crop_game(src),size,method=Image.Resampling.LANCZOS,centering=center)
 bg=ImageEnhance.Contrast(bg).enhance(1.09);bg=ImageEnhance.Color(bg).enhance(1.12)
 W,H=size
 if logo_on:
  # Restrained upper vignette makes logo readable and preserves the visible gameplay.
  overlay=Image.new('RGBA',size);draw=ImageDraw.Draw(overlay)
  for y in range(int(H*.34)):
   a=int(175*(1-y/(H*.34))**1.5);draw.line((0,y,W,y),fill=(7,20,27,a))
  bg=Image.alpha_composite(bg.convert('RGBA'),overlay)
  l=logo.copy(); l.thumbnail((int(W*markscale),int(H*.23)),Image.Resampling.LANCZOS)
  x=int(W*.03) if W/H>1.3 else (W-l.width)//2
  y=int(H*.035);bg.alpha_composite(l,(x,y));bg=bg.convert('RGB')
 bg.save(M/file,quality=95,subsampling=0,optimize=True)

first=S/'02-first-light.png'
portrait=S/'11-first-light-mobile.png'
if not portrait.exists():portrait=R/'tests/screenshots/source-touch-03-first-light.png'
# Use recognisable single bridge and one reachable roof. Never show a feature not in the game.
make(first,(1920,1080),'CrazyGames-Cover-Landscape.jpg',True,(.5,.48),.43)
make(portrait,(800,1200),'CrazyGames-Cover-Portrait.jpg',True,(.5,.47),.86)
make(first,(800,800),'CrazyGames-Cover-Square.jpg',True,(.5,.51),.83)
# Textless and full bleed, no artificial frame or rounded corners.
make(first,(800,800),'Poki-Thumbnail.jpg',False,(.5,.52))

# Optional alternative: full-bleed title-scene art, text-free.
hero=Image.open(S/"01-depot.png").convert("RGB")
hero=ImageOps.fit(hero.crop((650,90,1200,595)),(800,800),method=Image.Resampling.LANCZOS,centering=(.46,.56))
ImageEnhance.Contrast(ImageEnhance.Color(hero).enhance(1.13)).enhance(1.1).save(M/"Poki-Thumbnail-Alternate.jpg",quality=95,subsampling=0,optimize=True)
